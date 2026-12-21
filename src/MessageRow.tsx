import { memo } from 'react'
import type { Message, Person, SentMessage } from './content/chat'
import Icon from './Icon'
import RichText, { Highlight } from './RichText'
import { formatSeconds } from './text'
import VoiceNote from './VoiceNote'

export type Media = Extract<SentMessage, { kind: 'image' | 'video' }>

const EMOJI_ONLY = /^(?:\p{Extended_Pictographic}[\p{Emoji_Modifier}\u{FE0F}\u{200D}]*){1,3}$/u

function Meta({ message, mine }: { message: SentMessage; mine: boolean }) {
  return (
    <span className="meta">
      {message.edited && 'Edited '}
      {message.sentAt.slice(11, 16)}
      {mine && message.kind !== 'deleted' && message.kind !== 'call' && (
        // Exports do not say what was read, so sent messages always show read ticks.
        <svg className="ticks" width="17" height="11" viewBox="0 0 17 11" aria-hidden="true">
          <path d="m1 6 3.2 3.5L11 1.5M7.5 8.8l.8.7L15.5 1.5" />
        </svg>
      )}
    </span>
  )
}

/** Text whose last line leaves room for the time in the bubble's corner. */
function TextWithMeta({ message, mine, children }: { message: SentMessage; mine: boolean; children: React.ReactNode }) {
  return (
    <div className="text">
      {children}
      <span className="meta-space" aria-hidden="true">
        <Meta message={message} mine={mine} />
      </span>
      <Meta message={message} mine={mine} />
    </div>
  )
}

function Body({ message, mine, sender, query, onOpenMedia }: Omit<RowProps, 'message' | 'first' | 'last' | 'active'> & { message: SentMessage }) {
  const meta = <Meta message={message} mine={mine} />

  switch (message.kind) {
    case 'text':
      return (
        <TextWithMeta message={message} mine={mine}>
          <RichText text={message.text} query={query} />
        </TextWithMeta>
      )
    case 'image':
    case 'video':
      return (
        <>
          <button
            type="button"
            className="media"
            aria-label={message.kind === 'image' ? 'Open photo' : 'Play video'}
            onClick={() => onOpenMedia(message)}
          >
            <img
              src={message.kind === 'image' ? message.src : message.poster}
              width={message.width}
              height={message.height}
              alt=""
              loading="lazy"
            />
            {message.kind === 'video' && (
              <>
                <span className="media-play"><Icon name="play" size={28} /></span>
                <span className="media-length"><Icon name="video" size={16} /> {formatSeconds(message.seconds)}</span>
              </>
            )}
            {!message.caption && meta}
          </button>
          {message.caption && (
            <TextWithMeta message={message} mine={mine}>
              <RichText text={message.caption} query={query} />
            </TextWithMeta>
          )}
        </>
      )
    case 'sticker':
      return <><img className="sticker" src={message.src} width={160} height={160} alt="Sticker" loading="lazy" />{meta}</>
    case 'voice':
      return <><VoiceNote id={message.id} src={message.src} seconds={message.seconds} sender={sender} />{meta}</>
    case 'document':
      return (
        <>
          <a className="document" href={message.src} target="_blank" rel="noreferrer">
            <Icon name="file" size={30} />
            <span>
              <span className="document-name"><Highlight text={message.fileName} query={query} /></span>
              <span className="document-detail">{message.detail}</span>
            </span>
          </a>
          {message.caption ? (
            <TextWithMeta message={message} mine={mine}>
              <RichText text={message.caption} query={query} />
            </TextWithMeta>
          ) : (
            meta
          )}
        </>
      )
    case 'call': {
      const missed = message.duration === undefined
      const label = message.media === 'voice' ? 'voice call' : 'video call'
      return (
        <div className={missed && !mine ? 'call missed' : 'call'}>
          <span className="call-icon"><Icon name={message.media === 'voice' ? 'phone' : 'video'} size={22} /></span>
          <span>
            <span className="call-label">{missed && !mine ? `Missed ${label}` : label[0].toUpperCase() + label.slice(1)}</span>
            <span className="call-detail">{missed ? 'No answer' : message.duration}</span>
          </span>
          {meta}
        </div>
      )
    }
    case 'missing':
      return (
        <TextWithMeta message={message} mine={mine}>
          <span className="deleted">
            <Icon name="blocked" size={16} /> {message.what[0].toUpperCase() + message.what.slice(1)} not in the export
          </span>
          {message.caption && <>{'\n'}<RichText text={message.caption} query={query} /></>}
        </TextWithMeta>
      )
    case 'deleted':
      return (
        <TextWithMeta message={message} mine={mine}>
          <span className="deleted">
            <Icon name="blocked" size={16} /> {mine ? 'You deleted this message' : 'This message was deleted'}
          </span>
        </TextWithMeta>
      )
  }
}

type RowProps = {
  message: Message
  mine: boolean
  /** First of a run of messages from the same person. */
  first: boolean
  /** Last of that run; carries the bubble tail on iPhone. */
  last: boolean
  sender: Person
  query: string
  /** The search result currently jumped to. */
  active: boolean
  onOpenMedia: (media: Media) => void
}

function MessageRow({ message, first, last, active, ...rest }: RowProps) {
  if (message.kind === 'system') {
    return (
      <p className="system" id={`m-${message.id}`}>
        {message.text.includes('end-to-end encrypted') && <Icon name="lock" size={12} />} {message.text}
      </p>
    )
  }
  const { mine } = rest
  const frameless =
    message.kind === 'sticker' ||
    ((message.kind === 'image' || message.kind === 'video') && !message.caption)
  const className = [
    'row',
    mine ? 'mine' : 'theirs',
    first && 'first',
    last && 'last',
    active && 'active',
  ].filter(Boolean).join(' ')

  return (
    <div className={className} id={`m-${message.id}`}>
      <div
        className={frameless ? 'bubble frameless' : 'bubble'}
        data-kind={message.kind}
        data-big-emoji={(message.kind === 'text' && EMOJI_ONLY.test(message.text)) || undefined}
      >
        <span className="sr-only">{rest.sender.name}: </span>
        <Body message={message} {...rest} />
      </div>
    </div>
  )
}

export default memo(MessageRow)
