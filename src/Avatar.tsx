import type { Person } from './content/chat'

export default function Avatar({ person }: { person: Person }) {
  return (
    <span className="avatar" style={{ background: person.avatarColor }} aria-hidden="true">
      {person.name[0]}
    </span>
  )
}
