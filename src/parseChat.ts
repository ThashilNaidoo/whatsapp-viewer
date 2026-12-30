import type { Chat, Message, PersonId, SentMessage } from './content/chat'

// Reads the _chat.txt of an iPhone export. WhatsApp puts an invisible left-to-right mark in
// front of text it wrote itself, which tells its own notices from what people typed.
const MARK = '\u200e'

const HEADER = /^\u200e?\[(\d{4})\/(\d{2})\/(\d{2}), (\d{2}:\d{2}:\d{2})\] (?:([^:]+): ?)?(.*)$/
const ATTACHED = /\s*<attached: ([^\n]+)>\s*$/
const EDITED = /\s*<This message was edited>\s*$/
const DELETED = /^(This message was deleted|You deleted this message)\.?$/
const CALL = /^(?:Missed )?(voice|video) call(?:, (.+))?$/i
const OMITTED = /(?:^|\s)(image|video|audio|sticker|GIF|document|Contact card) omitted$/
const TYPED_BY_WHATSAPP = /^(Location|POLL):/

const KINDS = [
  ['sticker', /\.webp$/i],
  ['image', /\.(jpe?g|png|gif|heic)$/i],
  ['video', /\.(mp4|mov|m4v|3gp|webm)$/i],
  ['voice', /\.(opus|ogg|m4a|aac|mp3|wav|amr)$/i],
] as const

type Content<M = SentMessage> = M extends SentMessage
  ? Omit<M, 'id' | 'sentAt' | 'from' | 'edited'>
  : never

function readAttachment(file: string, text: string): Content {
  const kind = KINDS.find(([, extension]) => extension.test(file))?.[0]
  if (kind) return { kind, file, caption: text }

  // Documents read "<name> • 3 pages", then any caption.
  const fileName = file.replace(/^\d{8}-/, '')
  let caption = text.startsWith(fileName) ? text.slice(fileName.length) : text
  const pages = /^\s*•\s*(\d+ pages?)/.exec(caption)
  if (pages) caption = caption.slice(pages[0].length)
  const type = /\.(\w+)$/.exec(file)?.[1].toUpperCase()
  const detail = [pages?.[1], type].filter(Boolean).join(' · ')
  return { kind: 'document', file, fileName, detail, caption: caption.trim() }
}

function readContent(raw: string, text: string): Content | { kind: 'system'; text: string } {
  const attached = ATTACHED.exec(text)
  if (attached) return readAttachment(attached[1], text.slice(0, attached.index).trim())
  if (DELETED.test(text)) return { kind: 'deleted' }

  const call = CALL.exec(text)
  if (call) {
    const media = call[1].toLowerCase() as 'voice' | 'video'
    return { kind: 'call', media, duration: /\d/.test(call[2] ?? '') ? call[2] : undefined }
  }

  const omitted = raw.includes(MARK) && OMITTED.exec(text)
  if (omitted) return { kind: 'missing', what: omitted[1], caption: text.slice(0, omitted.index).trim() }
  if (raw.startsWith(MARK) && !TYPED_BY_WHATSAPP.test(text)) return { kind: 'system', text }
  return { kind: 'text', text }
}

export function parseChat(file: string): Chat {
  const raws: { sentAt: string; sender: string | undefined; text: string }[] = []
  for (const line of file.replace(/^\ufeff/, '').split(/\r?\n/)) {
    const header = HEADER.exec(line)
    if (header) {
      const [, year, month, day, time, sender, text] = header
      raws.push({ sentAt: `${year}-${month}-${day}T${time}`, sender, text })
    } else if (raws.length) {
      // No header: the message above carries on over several lines.
      raws.at(-1)!.text += `\n${line}`
    }
  }

  const counts = new Map<string, number>()
  for (const { sender } of raws) if (sender) counts.set(sender, (counts.get(sender) ?? 0) + 1)
  const names = [...counts].sort((x, y) => y[1] - x[1]).map(([name]) => name).slice(0, 2)
  if (names.length < 2) throw new Error(`Read ${raws.length} messages from ${names.length} people; expected 2 people.`)
  // Whoever appears first is person a.
  if (raws.find(({ sender }) => sender && names.includes(sender))?.sender === names[1]) names.reverse()

  // WhatsApp says "You" only to the person exporting. Failing that, exports usually open with
  // a notice under the other person's name, which makes them person a.
  const own = raws.find(({ text }) => /^\u200e?You deleted this message/.test(text))
  const exporter: PersonId = own?.sender === names[0] ? 'a' : 'b'

  const exportName = (id: PersonId) => names[id === 'a' ? 0 : 1]
  const shownName = (id: PersonId) => (id === exporter ? 'GOD EMPEROR TASH♥️' : exportName(id))

  const messages = raws.map(({ sentAt, sender, text: raw }, id): Message => {
    if (!sender || !names.includes(sender)) {
      // A notice without a sender, whose text may hold a colon.
      const whole = sender ? `${sender}: ${raw}` : raw
      return { id, sentAt, kind: 'system', text: whole.replaceAll(MARK, '').trim() }
    }
    const text = raw.replaceAll(MARK, '').trim()
    const content = readContent(raw, text.replace(EDITED, ''))
    if (content.kind === 'system') return { id, sentAt, ...content }
    const from: PersonId = sender === names[0] ? 'a' : 'b'
    return { id, sentAt, from, edited: EDITED.test(text), ...content }
  })

  return {
    people: {
      a: { id: 'a', name: shownName('a'), exportName: exportName('a'), avatarColor: '#0b7d6c' },
      b: { id: 'b', name: shownName('b'), exportName: exportName('b'), avatarColor: '#6047de' },
    },
    exporter,
    messages,
  }
}
