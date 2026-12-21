import type { Person } from './content/chat'
import Icon from './Icon'

/** WhatsApp's stand-in picture; exports do not include profile photos. */
export default function Avatar({ person }: { person: Person }) {
  return (
    <span className="avatar" style={{ color: person.avatarColor }}>
      <Icon name="person" />
    </span>
  )
}
