import { useRef, useState } from 'react'
import type { Person } from './content/chat'
import Avatar from './Avatar'
import Icon from './Icon'
import { formatSeconds } from './text'

const BARS = 34

// Exports carry no waveform, so draw a stable made-up one from the message id.
const barHeights = (seed: number) =>
  Array.from({ length: BARS }, (_, i) => {
    const wave = Math.sin((i + seed) * 1.7) * Math.sin((i + seed) * 0.6 + seed)
    return 20 + Math.abs(wave) * 80
  })

type Props = { id: number; src: string; sender: Person }

export default function VoiceNote({ id, src, sender }: Props) {
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [seconds, setSeconds] = useState(0)

  return (
    <div className="voice">
      <span className="voice-avatar">
        <Avatar person={sender} />
        <Icon name="micFilled" size={18} />
      </span>
      <button
        type="button"
        className="voice-toggle"
        aria-label={playing ? 'Pause voice message' : 'Play voice message'}
        onClick={() => (playing ? audio.current?.pause() : audio.current?.play())}
      >
        <Icon name={playing ? 'pause' : 'play'} size={26} />
      </button>
      <div className="voice-track">
        <div className="waveform" aria-hidden="true">
          {barHeights(id).map((height, i) => (
            <i
              key={i}
              className={i / BARS < time / seconds ? 'played' : undefined}
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
        <input
          type="range"
          aria-label="Voice message position"
          min={0}
          max={seconds}
          step={0.1}
          value={time}
          onChange={(event) => {
            const next = Number(event.target.value)
            setTime(next)
            if (audio.current) audio.current.currentTime = next
          }}
        />
        <span className="voice-time">{formatSeconds(time || seconds)}</span>
      </div>
      <audio
        ref={audio}
        src={src}
        preload="metadata"
        onLoadedMetadata={(event) => setSeconds(event.currentTarget.duration)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        onEnded={() => setTime(0)}
      />
    </div>
  )
}
