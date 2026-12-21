import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import type { Chat, Message, PersonId } from './content/chat'
import Composer from './Composer'
import Header from './Header'
import { holdPlace } from './holdPlace'
import Icon from './Icon'
import Lightbox from './Lightbox'
import MessageRow, { type Media } from './MessageRow'
import SearchBar from './SearchBar'
import StatusBar from './StatusBar'
import { searchPattern } from './text'
import { useVisibleRange } from './useVisibleRange'
import ViewMenu from './ViewMenu'

export type Skin = 'ios' | 'android'

const dayOf = (message: Message) => message.sentAt.slice(0, 10)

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
  if (message.kind === 'text') return message.text
  if (message.kind === 'document') return `${message.fileName}\n${message.caption}`
  return 'caption' in message ? message.caption : ''
}

const sameSender = (message: Message, other: Message | undefined) =>
  other !== undefined &&
  message.kind !== 'system' &&
  other.kind !== 'system' &&
  message.from === other.from &&
  dayOf(message) === dayOf(other)

export default function ChatView({ chat: { people, exporter, messages } }: { chat: Chat }) {
  const [skin, setSkin] = useState<Skin>(() =>
    localStorage.getItem('skin') === 'android' ? 'android' : 'ios',
  )
  // The site is for the friend, so it opens from their side until someone chooses otherwise.
  const [viewer, setViewer] = useState<PersonId>(() => {
    const chosen = localStorage.getItem('readAs')
    if (chosen === 'a' || chosen === 'b') return chosen
    return exporter === 'a' ? 'b' : 'a'
  })
  const [menuOpen, setMenuOpen] = useState(false)
  const [searching, setSearching] = useState(false)
  const [query, setQuery] = useState('')
  // Newest first, like WhatsApp: searching starts at the latest match and walks back.
  const [results, setResults] = useState<Message[]>([])
  const [resultIndex, setResultIndex] = useState(0)
  const [media, setMedia] = useState<Media | null>(null)
  const [atBottom, setAtBottom] = useState(true)
  const scroller = useRef<HTMLElement>(null)
  const { from, to, adjust, drawAround } = useVisibleRange(messages.length, scroller)
  const latest = to === messages.length

  // Where each message's day begins. A day can come up twice if a phone's clock changed, so
  // the first message identifies it, not the date.
  const dayStarts = useMemo(() => {
    let start = 0
    return messages.map((message, i) => {
      if (dayOf(message) !== dayOf(messages[start])) start = i
      return start
    })
  }, [messages])

  const days: { start: number; messages: Message[] }[] = []
  for (const message of messages.slice(from, to)) {
    const start = dayStarts[message.id]
    if (days.at(-1)?.start !== start) days.push({ start, messages: [] })
    days.at(-1)!.messages.push(message)
  }

  const term = query.trim()
  const activeId = results[resultIndex]?.id

  const showLatest = useCallback(() => {
    drawAround(messages.length)
    scroller.current!.scrollTop = scroller.current!.scrollHeight
  }, [drawAround, messages])

  useLayoutEffect(() => {
    const box = scroller.current!
    box.scrollTop = box.scrollHeight
    // The web fonts arrive after the first draw and change heights a little.
    void document.fonts.ready.then(() => {
      if (box.dataset.latest && box.scrollHeight - box.scrollTop - box.clientHeight < 200) {
        box.scrollTop = box.scrollHeight
      }
    })
  }, [])

  function showResult(found: Message[], index: number) {
    setResults(found)
    setResultIndex(index)
    if (!found.length) return
    drawAround(found[index].id)
    document.getElementById(`m-${found[index].id}`)?.scrollIntoView({ block: 'center' })
  }

  function search(next: string) {
    setQuery(next)
    const wanted = next.trim()
    const pattern = searchPattern(wanted, 'i')
    showResult(
      wanted ? messages.filter((message) => pattern.test(searchableText(message))).reverse() : [],
      0,
    )
  }

  useEffect(() => localStorage.setItem('skin', skin), [skin])

  const closeMenu = useCallback(() => setMenuOpen(false), [])

  /** Restyling changes message heights, so hold on to the message being read. */
  function restyle(update: () => void) {
    const restore = holdPlace(scroller.current!)
    flushSync(update)
    restore()
  }

  function closeSearch() {
    setSearching(false)
    setQuery('')
    setResults([])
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
            onQuery={search}
            onOlder={() => resultIndex < results.length - 1 && showResult(results, resultIndex + 1)}
            onNewer={() => resultIndex > 0 && showResult(results, resultIndex - 1)}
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
          data-latest={latest || undefined}
          onScroll={({ currentTarget: box }) => {
            setAtBottom(box.scrollHeight - box.scrollTop - box.clientHeight < 80)
            adjust()
          }}
        >
          {days.map(({ start, messages: dayMessages }) => (
            <section key={start}>
              <h2 className="day"><span>{formatDay(dayOf(messages[start]), skin)}</span></h2>
              {dayMessages.map((message) => (
                <MessageRow
                  key={message.id}
                  message={message}
                  mine={message.kind !== 'system' && message.from === viewer}
                  first={!sameSender(message, messages[message.id - 1])}
                  last={!sameSender(message, messages[message.id + 1])}
                  sender={people[message.kind === 'system' ? viewer : message.from]}
                  query={term}
                  active={message.id === activeId}
                  onOpenMedia={setMedia}
                />
              ))}
            </section>
          ))}
        </main>

        {!(atBottom && latest) && (
          <button
            type="button"
            className="to-bottom glass"
            aria-label="Go to latest message"
            onClick={showLatest}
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
            onViewer={(next) => {
              localStorage.setItem('readAs', next)
              restyle(() => setViewer(next))
            }}
            onSkin={(next) => restyle(() => setSkin(next))}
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
