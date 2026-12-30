// Shapes for a WhatsApp chat, limited to what a WhatsApp export contains.
// Exports drop reactions, quoted replies and read receipts, so they are not modelled.

export type PersonId = 'a' | 'b'

export type Person = {
  id: PersonId
  name: string
  /** The name in the export, which the profile photo is filed under. */
  exportName: string
  avatarColor: string
}

type Base = {
  /** Position in the chat, from 0. */
  id: number
  /** Wall-clock time as exported, e.g. "2024-03-02T09:14:00". Exports carry no time zone. */
  sentAt: string
}

type Sent = Base & { from: PersonId; edited: boolean }

/** `file` is the attachment's name in the export. */
type Attached = { file: string; caption: string }

export type SystemMessage = Base & { kind: 'system'; text: string }

export type SentMessage = Sent &
  (
    | { kind: 'text'; text: string }
    | ({ kind: 'image' | 'video' | 'sticker' | 'voice' } & Attached)
    | ({ kind: 'document'; fileName: string; detail: string } & Attached)
    // `duration` is as exported ("12 min") and missing when the call was not answered.
    | { kind: 'call'; media: 'voice' | 'video'; duration?: string }
    // Media WhatsApp left out of the export, e.g. `what: 'image'`.
    | { kind: 'missing'; what: string; caption: string }
    | { kind: 'deleted' }
  )

export type Message = SystemMessage | SentMessage

export type Chat = {
  people: Record<PersonId, Person>
  /** Who exported the chat. */
  exporter: PersonId
  /** Oldest first. */
  messages: Message[]
}
