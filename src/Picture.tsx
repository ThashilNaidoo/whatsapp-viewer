import { type SyntheticEvent, useState } from 'react'
import { flushSync } from 'react-dom'
import { holdPlace } from './holdPlace'
import Icon from './Icon'
import { fileUrl } from './source'
import { formatSeconds } from './text'

type Size = { width: number; height: number; seconds: number }

// Exports do not say how big a photo is. Remember each one once seen, so that scrolling back
// draws it at the right height straight away.
const sizes = new Map<string, Size>()

/** A photo or the first frame of a video, as shown in the chat. */
export default function Picture({ kind, file }: { kind: 'image' | 'video'; file: string }) {
  const [size, setSize] = useState(sizes.get(file))
  const [failed, setFailed] = useState(false)

  function redraw(event: SyntheticEvent, update: () => void) {
    const box = event.currentTarget.closest<HTMLElement>('.chat')
    const restore = box && holdPlace(box)
    flushSync(update)
    restore?.()
  }

  function measured(event: SyntheticEvent, next: Size) {
    if (size) return
    sizes.set(file, next)
    redraw(event, () => setSize(next))
  }

  if (failed) return <span className="media-failed"><Icon name="blocked" /> Could not load</span>

  const { width = 1, height = 1 } = size ?? {}
  const shared = {
    width,
    height,
    onError: (event: SyntheticEvent) => redraw(event, () => setFailed(true)),
  }
  if (kind === 'image') {
    return (
      <img
        {...shared}
        src={fileUrl(file)}
        alt=""
        onLoad={(event) => {
          const { naturalWidth, naturalHeight } = event.currentTarget
          measured(event, { width: naturalWidth, height: naturalHeight, seconds: 0 })
        }}
      />
    )
  }
  return (
    <>
      <video
        {...shared}
        // Safari only draws the first frame when asked for a moment in the video.
        src={`${fileUrl(file)}#t=0.1`}
        preload="metadata"
        muted
        playsInline
        onLoadedMetadata={(event) => {
          const { videoWidth, videoHeight, duration } = event.currentTarget
          measured(event, { width: videoWidth, height: videoHeight, seconds: duration })
        }}
      />
      <span className="media-play"><Icon name="play" size={28} /></span>
      <span className="media-length"><Icon name="video" size={16} /> {size && formatSeconds(size.seconds)}</span>
    </>
  )
}
