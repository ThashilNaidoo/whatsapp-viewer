import { useState } from 'react'
import type { Person } from './content/chat'
import Icon from './Icon'
import { fileUrl } from './source'

/** "Sam 🌻" looks for _dp-sam.jpg, stored beside the export because photos need the login too. */
const photoFile = (name: string) =>
  `_dp-${name.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase()}.jpg`

export default function Avatar({ person }: { person: Person }) {
  const [missing, setMissing] = useState(false)

  return (
    <span className="avatar" style={{ color: person.avatarColor }}>
      {missing ? (
        <Icon name="person" />
      ) : (
        <img src={fileUrl(photoFile(person.exportName))} alt="" onError={() => setMissing(true)} />
      )}
    </span>
  )
}
