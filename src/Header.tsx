import type { Person } from './content/chat'
import Avatar from './Avatar'
import Icon from './Icon'
import type { Skin } from './ChatView'

type Props = {
  skin: Skin
  person: Person
  menuOpen: boolean
  onSearch: () => void
  onMenu: () => void
}

export default function Header({ skin, person, menuOpen, onSearch, onMenu }: Props) {
  // The back arrow and iPhone call buttons are part of the look and do nothing.
  if (skin === 'ios') {
    return (
      <header className="header">
        <span className="header-back glass"><Icon name="backIos" size={26} /></span>
        <button
          type="button"
          className="header-person glass"
          aria-label={`${person.name}, search and view options`}
          aria-expanded={menuOpen}
          onClick={onMenu}
        >
          <Avatar key={person.id} person={person} />
          <span>
            <h1>{person.name}</h1>
            <span className="header-hint">tap for contact info</span>
          </span>
        </button>
        <span className="header-actions header-calls glass">
          <Icon name="video" size={29} />
          <Icon name="phone" size={25} />
        </span>
      </header>
    )
  }

  return (
    <header className="header">
      <span className="header-back"><Icon name="backAndroid" /></span>
      <div className="header-person">
        <Avatar key={person.id} person={person} />
        <h1>{person.name}</h1>
      </div>
      <div className="header-actions">
        <button type="button" aria-label="Search" onClick={onSearch}>
          <Icon name="search" size={22} />
        </button>
        <button type="button" aria-label="View options" aria-expanded={menuOpen} onClick={onMenu}>
          <Icon name="moreAndroid" size={22} />
        </button>
      </div>
    </header>
  )
}
