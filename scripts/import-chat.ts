// Turns an unzipped iPhone WhatsApp export into the files the site serves.
//
//   node scripts/import-chat.ts <export folder> <output folder>
//
// Everything printed is safe to share: counts, sizes and dates, never messages, names or
// file names. Keep it that way.
import { execFile } from 'node:child_process'
import { copyFile, link, mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises'
import { availableParallelism } from 'node:os'
import { extname, join, resolve, sep } from 'node:path'
import { promisify } from 'node:util'
import type { Chat, Message, SentMessage } from '../src/content/chat.ts'
import { type Entry, parseExport } from './parseExport.ts'

const run = promisify(execFile)

class Problem extends Error {}

const IMAGE = ['.jpg', '.jpeg', '.png', '.gif', '.heic']
const VIDEO = ['.mp4', '.mov', '.m4v', '.3gp', '.webm']
const AUDIO = ['.opus', '.ogg', '.m4a', '.aac', '.mp3', '.wav', '.amr']

const mediaUrl = (name: string) => `/api/media?file=${encodeURIComponent(name)}`

const formatSize = (bytes: number) => {
  const [size, unit] =
    bytes >= 1e9 ? [bytes / 1e9, 'GB'] : bytes >= 1e6 ? [bytes / 1e6, 'MB'] : [bytes / 1e3, 'KB']
  return `${size < 10 && unit !== 'KB' ? size.toFixed(1) : Math.ceil(size)} ${unit}`
}

type Probe = {
  streams?: { width?: number; height?: number; side_data_list?: { rotation?: number }[] }[]
  format?: { duration?: string }
}

async function probe(path: string) {
  const { stdout } = await run('ffprobe', [
    '-v', 'error', '-show_streams', '-show_format', '-of', 'json', path,
  ])
  const { streams = [], format } = JSON.parse(stdout) as Probe
  const picture = streams.find((stream) => stream.width && stream.height)
  const sideways = picture?.side_data_list?.some(({ rotation = 0 }) => Math.abs(rotation) % 180 === 90)
  const [width, height] = sideways
    ? [picture?.height, picture?.width]
    : [picture?.width, picture?.height]
  return { width, height, seconds: Math.max(1, Math.round(Number(format?.duration) || 0)) }
}

/** Puts a file in the output without using the space twice, where the disk allows it. */
async function place(from: string, to: string) {
  try {
    await link(from, to)
  } catch (error) {
    const { code } = error as NodeJS.ErrnoException
    if (code === 'EEXIST') return
    await copyFile(from, to)
  }
}

async function main() {
  const [source, output] = process.argv.slice(2).map((path) => resolve(path))
  if (!source || !output) throw new Problem('Usage: node scripts/import-chat.ts <export folder> <output folder>')

  const project = resolve(import.meta.dirname, '..')
  if ([source, output].some((path) => (path + sep).startsWith(project + sep))) {
    throw new Problem('Keep the export and the output outside this project.')
  }
  if ((output + sep).startsWith(source + sep)) throw new Problem('Put the output outside the export folder.')

  await Promise.all([run('ffprobe', ['-version']), run('ffmpeg', ['-version'])]).catch(() => {
    throw new Problem('ffmpeg is needed first. On Ubuntu: sudo apt install ffmpeg')
  })
  const text = await readFile(join(source, '_chat.txt'), 'utf8').catch(() => {
    throw new Problem('There is no readable _chat.txt in the export folder.')
  })

  const { people, entries, senders, strayLines } = parseExport(text)
  if (!entries.length) throw new Problem('No messages found. Lines should start like [2020/01/31, 09:15:00].')
  if (senders !== 2) throw new Problem(`Expected messages from 2 people, found ${senders}.`)

  await mkdir(join(output, 'media'), { recursive: true })
  // Macs may store accented file names in a different form from the one in the text.
  const files = new Map((await readdir(source)).map((name) => [name.normalize('NFC'), name]))
  files.delete('_chat.txt')

  const used = new Set<string>()
  const missingTypes = new Map<string, number>()
  let missingFiles = 0
  let unreadable = 0
  let totalBytes = 0
  let largest = 0

  async function readAttachment(
    base: Pick<SentMessage, 'id' | 'sentAt' | 'from' | 'edited'>,
    rawName: string,
    text: string,
  ): Promise<Message> {
    const name = rawName.normalize('NFC')
    const caption = text || undefined
    const onDisk = files.get(name)
    if (!onDisk) {
      missingFiles++
      return { ...base, kind: 'missing', what: 'attachment', caption }
    }

    const path = join(source, onDisk)
    const { size } = await stat(path)
    if (!used.has(name)) {
      used.add(name)
      totalBytes += size
      largest = Math.max(largest, size)
      await place(path, join(output, 'media', name))
    }
    const src = mediaUrl(name)
    const type = extname(name).toLowerCase()

    try {
      if (type === '.webp') return { ...base, kind: 'sticker', src }
      if (AUDIO.includes(type)) {
        return { ...base, kind: 'voice', src, seconds: (await probe(path)).seconds }
      }
      if (IMAGE.includes(type) || VIDEO.includes(type)) {
        const { width, height, seconds } = await probe(path)
        if (!width || !height) throw new Error('No picture')
        if (IMAGE.includes(type)) return { ...base, kind: 'image', src, width, height, caption }

        const poster = `${name}.poster.jpg`
        const posterPath = join(output, 'media', poster)
        await stat(posterPath).catch(() =>
          run('ffmpeg', [
            '-v', 'error', '-i', path, '-frames:v', '1',
            '-vf', "scale='min(720,iw)':-2", '-q:v', '4', posterPath,
          ]),
        )
        return { ...base, kind: 'video', src, poster: mediaUrl(poster), width, height, seconds, caption }
      }
    } catch {
      // Damaged media is still offered as a file to download.
      unreadable++
    }

    // Documents read "<name> • 3 pages", then any caption.
    const fileName = name.replace(/^\d{8}-/, '')
    let rest = text.startsWith(fileName) ? text.slice(fileName.length) : text
    const pages = /^\s*•\s*(\d+ pages?)/.exec(rest)
    if (pages) rest = rest.slice(pages[0].length)
    const detail = [pages?.[1], formatSize(size), type.slice(1).toUpperCase()].filter(Boolean).join(' · ')
    return { ...base, kind: 'document', src, fileName, detail, caption: rest.trim() || undefined }
  }

  async function toMessage({ sentAt, from, edited, content }: Entry, id: number): Promise<Message> {
    if (content.kind === 'system') return { id, sentAt, ...content }
    const base = { id, sentAt, from, edited: edited || undefined }
    if (content.kind === 'attachment') return readAttachment(base, content.file, content.caption)
    if (content.kind === 'missing') {
      missingTypes.set(content.what, (missingTypes.get(content.what) ?? 0) + 1)
      return { ...base, ...content, caption: content.caption || undefined }
    }
    return { ...base, ...content }
  }

  const messages: Message[] = Array.from({ length: entries.length })
  let next = 0
  async function work() {
    while (next < entries.length) {
      const id = next++
      messages[id] = await toMessage(entries[id], id)
      if (process.stderr.isTTY && id % 200 === 0) process.stderr.write(`\r${id} of ${entries.length}`)
    }
  }
  await Promise.all(Array.from({ length: Math.min(8, availableParallelism()) }, work))
  if (process.stderr.isTTY) process.stderr.write('\r\x1b[K')

  const json = JSON.stringify({ people, messages } satisfies Chat)
  await writeFile(join(output, 'chat.json'), json)

  const kinds = new Map<string, number>()
  for (const { kind } of messages) kinds.set(kind, (kinds.get(kind) ?? 0) + 1)
  const list = (map: Map<string, number>) =>
    [...map].sort((x, y) => y[1] - x[1]).map(([name, count]) => `${name} ${count}`).join(', ')

  const report: [string, string | number][] = [
    ['Messages', messages.length],
    ['By type', list(kinds)],
    ['First and last day', `${messages[0].sentAt.slice(0, 10)} to ${messages.at(-1)!.sentAt.slice(0, 10)}`],
    ['Chat text', formatSize(Buffer.byteLength(json))],
    ['Media files', `${used.size}, ${formatSize(totalBytes)} in total, largest ${formatSize(largest)}`],
    ['Left out by WhatsApp', list(missingTypes) || 'none'],
    ['Mentioned but not in the folder', missingFiles],
    ['Media that could not be read', unreadable],
    ['Files no message mentions', files.size - used.size],
    ['Lines before the first message', strayLines],
  ]
  for (const [label, value] of report) console.log(`${label}: ${value}`)
}

main().catch((error: NodeJS.ErrnoException) => {
  if (error instanceof Problem) console.error(error.message)
  else {
    // Error messages can contain file names, so show only the kind and where in this script.
    console.error(`Stopped by an unexpected error: ${error.code ?? error.name}`)
    console.error(error.stack?.split('\n').filter((line) => /^\s+at .*(import-chat|parseExport)\.ts/.test(line)).join('\n'))
  }
  process.exitCode = 1
})
