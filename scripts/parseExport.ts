import type { Chat, PersonId } from '../src/content/chat.ts'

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

export type Content =
  | { kind: 'system'; text: string }
  | { kind: 'text'; text: string }
  | { kind: 'attachment'; file: string; caption: string }
  | { kind: 'missing'; what: string; caption: string }
  | { kind: 'call'; media: 'voice' | 'video'; duration?: string }
  | { kind: 'deleted' }

export type Entry = { sentAt: string; from: PersonId; edited: boolean; content: Content }

type Raw = { sentAt: string; sender: string | undefined; text: string }

function readContent(raw: string): { edited: boolean; content: Content } {
  const all = raw.replaceAll(MARK, '').trim()
  const edited = EDITED.test(all)
  const text = all.replace(EDITED, '')
  const done = (content: Content) => ({ edited, content })

  const attached = ATTACHED.exec(text)
  if (attached) {
    return done({ kind: 'attachment', file: attached[1], caption: text.slice(0, attached.index).trim() })
  }
  if (DELETED.test(text)) return done({ kind: 'deleted' })

  const call = CALL.exec(text)
  if (call) {
    const media = call[1].toLowerCase() as 'voice' | 'video'
    return done({ kind: 'call', media, duration: /\d/.test(call[2] ?? '') ? call[2] : undefined })
  }

  const omitted = raw.includes(MARK) && OMITTED.exec(text)
  if (omitted) {
    return done({ kind: 'missing', what: omitted[1], caption: text.slice(0, omitted.index).trim() })
  }
  if (raw.startsWith(MARK) && !TYPED_BY_WHATSAPP.test(text)) return done({ kind: 'system', text })
  return done({ kind: 'text', text })
}

export function parseExport(file: string) {
  const raws: Raw[] = []
  let strayLines = 0
  for (const line of file.replace(/^\ufeff/, '').split(/\r?\n/)) {
    const header = HEADER.exec(line)
    if (header) {
      const [, year, month, day, time, sender, text] = header
      raws.push({ sentAt: `${year}-${month}-${day}T${time}`, sender, text })
    } else if (raws.length) {
      // No header: the message above carries on over several lines.
      raws.at(-1)!.text += `\n${line}`
    } else if (line.trim()) {
      strayLines++
    }
  }

  const counts = new Map<string, number>()
  for (const { sender } of raws) if (sender) counts.set(sender, (counts.get(sender) ?? 0) + 1)
  const names = [...counts].sort((x, y) => y[1] - x[1]).map(([name]) => name).slice(0, 2)
  // Whoever wrote first is person a.
  if (raws.find(({ sender }) => sender && names.includes(sender))?.sender === names[1]) names.reverse()

  const entries = raws.map(({ sentAt, sender, text }): Entry => {
    if (sender !== undefined && names.includes(sender)) {
      return { sentAt, from: sender === names[0] ? 'a' : 'b', ...readContent(text) }
    }
    // Neither person: a notice without a sender, whose text may hold a colon.
    const whole = (sender ? `${sender}: ${text}` : text).replaceAll(MARK, '').trim()
    return { sentAt, from: 'a', edited: false, content: { kind: 'system', text: whole } }
  })

  const people: Chat['people'] = {
    a: { id: 'a', name: names[0], avatarColor: '#0b7d6c' },
    b: { id: 'b', name: names[1], avatarColor: '#6047de' },
  }
  return { people, entries, senders: names.length, strayLines }
}
