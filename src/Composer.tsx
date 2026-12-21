import Icon from './Icon'
import type { Skin } from './ChatView'

/** The message box, for looks only: this is a read-only archive. */
export default function Composer({ skin }: { skin: Skin }) {
  return (
    <div className="composer" aria-hidden="true">
      {skin === 'ios' ? (
        <span className="composer-field glass">
          <Icon name="plus" size={26} />
          <span>Message</span>
          <Icon name="sticker" size={25} />
          <Icon name="camera" size={27} />
          <span className="composer-round"><Icon name="micFilled" size={22} /></span>
        </span>
      ) : (
        <>
          <span className="composer-field">
            <Icon name="emoji" />
            <span>Message</span>
            <Icon name="clip" />
            <Icon name="camera" />
          </span>
          <span className="composer-round"><Icon name="micFilled" /></span>
        </>
      )}
    </div>
  )
}
