import { useEffect, useRef } from 'react'
import Icon from './Icon'
import type { Media } from './MessageRow'
import { fileUrl } from './source'

export default function Lightbox({ media, onClose }: { media: Media; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => dialog.current?.showModal(), [])

  return (
    <dialog ref={dialog} className="lightbox" aria-label="Media viewer" onClose={onClose}>
      <button type="button" aria-label="Close" onClick={() => dialog.current?.close()}>
        <Icon name="close" />
      </button>
      {media.kind === 'image' ? (
        <img src={fileUrl(media.file)} alt={media.caption || 'Photo'} />
      ) : (
        <video src={fileUrl(media.file)} controls autoPlay playsInline />
      )}
      {media.caption && <p>{media.caption}</p>}
    </dialog>
  )
}
