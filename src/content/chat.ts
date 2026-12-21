// Shapes for a WhatsApp chat, limited to what a WhatsApp export contains.
// Exports drop reactions, quoted replies and read receipts, so they are not modelled.

export type PersonId = 'a' | 'b'

export type Person = {
  id: PersonId
  name: string
  avatarColor: string
}

type Base = {
  id: number
  /** Wall-clock time as exported, e.g. "2024-03-02T09:14:00". Exports carry no time zone. */
  sentAt: string
}

type Sent = Base & { from: PersonId; edited?: boolean }

type File = { src: string }
type Visual = File & { width: number; height: number; caption?: string }

export type SystemMessage = Base & { kind: 'system'; text: string }

export type SentMessage = Sent &
  (
    | { kind: 'text'; text: string }
    | ({ kind: 'image' } & Visual)
    | ({ kind: 'video'; poster: string; seconds: number } & Visual)
    | ({ kind: 'sticker' } & File)
    | ({ kind: 'voice'; seconds: number } & File)
    | ({ kind: 'document'; fileName: string; detail: string; caption?: string } & File)
    // `duration` is as exported ("12 min") and missing when the call was not answered.
    | { kind: 'call'; media: 'voice' | 'video'; duration?: string }
    // Media WhatsApp left out of the export, e.g. `what: 'image'`.
    | { kind: 'missing'; what: string; caption?: string }
    | { kind: 'deleted' }
  )

export type Message = SystemMessage | SentMessage

export type Chat = {
  people: Record<PersonId, Person>
  /** Oldest first. */
  messages: Message[]
}
