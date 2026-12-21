import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import type { Chat, Message, PersonId } from './content/chat'
import Composer from './Composer'
import Header from './Header'
import Icon from './Icon'
import Lightbox from './Lightbox'
import MessageRow, { type Media } from './MessageRow'
import SearchBar from './SearchBar'
import StatusBar from './StatusBar'
import { searchPattern } from './text'
import ViewMenu from './ViewMenu'

export type Skin = 'ios' | 'android'

function groupByDay(messages: Message[]) {
  const days: [day: string, messages: Message[]][] = []
  for (const message of messages) {
    const day = message.sentAt.slice(0, 10)
    if (days.at(-1)?.[0] !== day) days.push([day, []])
    days.at(-1)![1].push(message)
  }
  return days
}

const dayFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' })
const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' })
const month = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' })

/** iPhone: "Fri, 04 Sep", with the year added for past years. Android: "4 September 2026". */
function formatDay(day: string, skin: Skin) {
  const date = new Date(day)
  if (skin === 'android') return dayFormat.format(date)
  const year = day.slice(0, 4)
  const short = `${weekday.format(date)}, ${day.slice(8)} ${month.format(date)}`
  return year === String(new Date().getFullYear()) ? short : `${short} ${year}`
}

function searchableText(message: Message) {
  switch (message.kind) {
    case 'text':
      return message.text
    case 'image':
    case 'video':
    case 'missing':
      return message.caption ?? ''
    case 'document':
      return `${message.fileName}\n${message.caption ?? ''}`
    default:
      return ''
  }
}

const sameSender = (message: Message, other: Message | undefined) =>
  other !== undefined &&
  message.kind !== 'system' &&
  other.kind !== 'system' &&
  message.from === other.from

export default function ChatView({ chat: { people, messages } }: { chat: Chat }) {
  const days = useMemo(() => groupByDay(messages), [messages])
  const [skin, setSkin] = useState<Skin>(() =>
    localStorage.getItem('skin') === 'android' ? 'android' : 'ios',
  )
  const [viewer, setViewer] = useState<PersonId>(() =>
    localStorage.getItem('viewer') === 'b' ? 'b' : 'a',
  )
  const [menuOpen, setMenuOpen] = useState(false)
  const [searching, setSearching] = useState(false)
  const [query, setQuery] = useState('')
  const [resultIndex, setResultIndex] = useState(0)
  const [media, setMedia] = useState<Media | null>(null)
  const [atBottom, setAtBottom] = useState(true)
  const scroller = useRef<HTMLElement>(null)

  const term = query.trim()
  // Newest first, like WhatsApp: searching starts at the latest match and walks back.
  const results = useMemo(() => {
    if (!term) return []
    const pattern = searchPattern(term, 'i')
    return messages.filter((message) => pattern.test(searchableText(message))).reverse()
  }, [term, messages])
  const activeId = results[resultIndex]?.id

  useLayoutEffect(() => {
    scroller.current!.scrollTop = scroller.current!.scrollHeight
  }, [])

  useEffect(() => {
    if (activeId !== undefined) {
      document.getElementById(`m-${activeId}`)?.scrollIntoView({ block: 'center' })
    }
  }, [activeId])

  useEffect(() => localStorage.setItem('skin', skin), [skin])
  useEffect(() => localStorage.setItem('viewer', viewer), [viewer])

  const closeMenu = useCallback(() => setMenuOpen(false), [])

  /** Restyling changes message heights, so hold on to the message being read. */
  function keepPlace(update: () => void) {
    const box = scroller.current!
    if (atBottom) {
      flushSync(update)
      box.scrollTop = box.scrollHeight
      return
    }
    const middle = box.getBoundingClientRect().top + box.clientHeight / 2
    const anchor = [...box.querySelectorAll('[id^="m-"]')].find(
      (row) => row.getBoundingClientRect().bottom > middle,
    )
    const before = anchor?.getBoundingClientRect().top ?? 0
    flushSync(update)
    box.scrollTop += (anchor?.getBoundingClientRect().top ?? 0) - before
  }

  function closeSearch() {
    setSearching(false)
    setQuery('')
    setResultIndex(0)
  }

  return (
    <div className="phone" data-skin={skin}>
      <StatusBar />
      <div className="screen">
        {searching ? (
          <SearchBar
            query={query}
            position={resultIndex + 1}
            total={results.length}
            onQuery={(next) => {
              setQuery(next)
              setResultIndex(0)
            }}
            onOlder={() => setResultIndex((index) => Math.min(index + 1, Math.max(results.length - 1, 0)))}
            onNewer={() => setResultIndex((index) => Math.max(index - 1, 0))}
            onClose={closeSearch}
          />
        ) : (
          <Header
            skin={skin}
            person={people[viewer === 'a' ? 'b' : 'a']}
            menuOpen={menuOpen}
            onSearch={() => setSearching(true)}
            onMenu={() => setMenuOpen((open) => !open)}
          />
        )}

        <main
          className="chat"
          ref={scroller}
          onScroll={({ currentTarget: box }) =>
            setAtBottom(box.scrollHeight - box.scrollTop - box.clientHeight < 80)
          }
        >
          {days.map(([day, dayMessages]) => (
            <section key={day}>
              <h2 className="day"><span>{formatDay(day, skin)}</span></h2>
              {dayMessages.map((message, i) => (
                <MessageRow
                  key={message.id}
                  message={message}
                  mine={message.kind !== 'system' && message.from === viewer}
                  first={!sameSender(message, dayMessages[i - 1])}
                  last={!sameSender(message, dayMessages[i + 1])}
                  sender={people[message.kind === 'system' ? viewer : message.from]}
                  query={term}
                  active={message.id === activeId}
                  onOpenMedia={setMedia}
                />
              ))}
            </section>
          ))}
        </main>

        {!atBottom && (
          <button
            type="button"
            className="to-bottom glass"
            aria-label="Go to latest message"
            onClick={() => scroller.current?.scrollTo({ top: scroller.current.scrollHeight })}
          >
            <Icon name="down" size={22} />
          </button>
        )}
        <Composer skin={skin} />

        {menuOpen && (
          <ViewMenu
            people={people}
            viewer={viewer}
            skin={skin}
            onViewer={(next) => keepPlace(() => setViewer(next))}
            onSkin={(next) => keepPlace(() => setSkin(next))}
            onSearch={() => {
              setMenuOpen(false)
              setSearching(true)
            }}
            onClose={closeMenu}
          />
        )}
      </div>
      {media && <Lightbox media={media} onClose={() => setMedia(null)} />}
    </div>
  )
}
