import { useEffect } from 'react'
import type { Person, PersonId } from './content/chat'
import Icon from './Icon'
import type { Skin } from './ChatView'

type Props = {
  people: Record<PersonId, Person>
  viewer: PersonId
  skin: Skin
  onViewer: (viewer: PersonId) => void
  onSkin: (skin: Skin) => void
  onSearch: () => void
  onClose: () => void
}

function Choice({ label, checked, onChoose }: { label: string; checked: boolean; onChoose: () => void }) {
  return (
    <button type="button" aria-pressed={checked} onClick={onChoose}>
      {label}
      {checked && <Icon name="check" size={20} />}
    </button>
  )
}

export default function ViewMenu({ people, viewer, skin, onViewer, onSkin, onSearch, onClose }: Props) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <>
      <div className="menu-backdrop" onClick={onClose} />
      <div className="menu glass">
        {/* The iPhone header has no search button of its own. */}
        {skin === 'ios' && (
          <div role="group">
            <button type="button" onClick={onSearch}>
              Search <Icon name="search" size={20} />
            </button>
          </div>
        )}
        <div role="group" aria-labelledby="menu-viewer">
          <p id="menu-viewer">Read as</p>
          <Choice label={people.a.name} checked={viewer === 'a'} onChoose={() => onViewer('a')} />
          <Choice label={people.b.name} checked={viewer === 'b'} onChoose={() => onViewer('b')} />
        </div>
        <div role="group" aria-labelledby="menu-skin">
          <p id="menu-skin">Phone style</p>
          <Choice label="iPhone" checked={skin === 'ios'} onChoose={() => onSkin('ios')} />
          <Choice label="Android" checked={skin === 'android'} onChoose={() => onSkin('android')} />
        </div>
        {/* The dev server shows mock data without a login. */}
        {import.meta.env.PROD && (
          <form role="group" method="post" action="/api/auth/logout">
            <button type="submit">Sign out</button>
          </form>
        )}
      </div>
    </>
  )
}
