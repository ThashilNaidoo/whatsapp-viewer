import Icon from './Icon'

type Props = {
  query: string
  /** 1-based position of the current result, counted from the newest. */
  position: number
  total: number
  onQuery: (query: string) => void
  onOlder: () => void
  onNewer: () => void
  onClose: () => void
}

export default function SearchBar({ query, position, total, onQuery, onOlder, onNewer, onClose }: Props) {
  return (
    <form
      className="header search"
      role="search"
      onSubmit={(event) => {
        event.preventDefault()
        onOlder()
      }}
      onKeyDown={(event) => event.key === 'Escape' && onClose()}
    >
      <button type="button" className="search-close glass" aria-label="Close search" onClick={onClose}>
        <Icon name="close" size={22} />
      </button>
      <div className="search-field glass">
        <Icon name="search" size={18} />
        <input
          // Focus follows the tap that opened search.
          autoFocus
          type="text"
          enterKeyHint="search"
          autoComplete="off"
          placeholder="Search"
          aria-label="Search messages"
          value={query}
          onChange={(event) => onQuery(event.target.value)}
        />
        <span className="search-count" role="status">
          {query.trim() && (total ? `${position} of ${total}` : 'No results')}
        </span>
      </div>
      <div className="header-actions glass">
        <button type="button" aria-label="Older result" disabled={position >= total} onClick={onOlder}>
          <Icon name="up" size={22} />
        </button>
        <button type="button" aria-label="Newer result" disabled={position <= 1} onClick={onNewer}>
          <Icon name="down" size={22} />
        </button>
      </div>
    </form>
  )
}
