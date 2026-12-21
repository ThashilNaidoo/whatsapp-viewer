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
  return (
    <header className="header">
      {/* There is no chat list to go back to; the arrow is part of the look. */}
      <span className="header-back glass">
        <Icon name={skin === 'ios' ? 'backIos' : 'backAndroid'} />
      </span>
      <div className="header-person glass">
        <Avatar person={person} />
        <h1>{person.name}</h1>
      </div>
      <div className="header-actions glass">
        <button type="button" aria-label="Search" onClick={onSearch}>
          <Icon name="search" size={22} />
        </button>
        <button type="button" aria-label="View options" aria-expanded={menuOpen} onClick={onMenu}>
          <Icon name={skin === 'ios' ? 'moreIos' : 'moreAndroid'} size={22} />
        </button>
      </div>
    </header>
  )
}
