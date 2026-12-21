import Icon from './Icon'
import type { Skin } from './ChatView'

/** The message box, for looks only: this is a read-only archive. */
export default function Composer({ skin }: { skin: Skin }) {
  return (
    <div className="composer" aria-hidden="true">
      {skin === 'ios' ? (
        <>
          <span className="composer-round glass"><Icon name="plus" /></span>
          <span className="composer-field glass"><span /><Icon name="sticker" size={22} /></span>
          <span className="composer-round glass"><Icon name="camera" /></span>
          <span className="composer-round glass"><Icon name="mic" /></span>
        </>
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
