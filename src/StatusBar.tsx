/** Stand-in for the phone's own status bar, shown only in the desktop phone frame. */
export default function StatusBar() {
  return (
    <div className="status-bar" aria-hidden="true">
      <span>9:41</span>
      <span className="status-camera" />
      <svg width="66" height="14" viewBox="0 0 66 14" fill="currentColor">
        <rect x="0" y="9" width="3" height="4" rx="1" />
        <rect x="5" y="6.5" width="3" height="6.5" rx="1" />
        <rect x="10" y="4" width="3" height="9" rx="1" />
        <rect x="15" y="1" width="3" height="12" rx="1" />
        <path d="M24 5a9 9 0 0 1 13 0M26.5 8a5.5 5.5 0 0 1 8 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="30.5" cy="11.5" r="1.5" />
        <rect x="42.5" y="1.5" width="20" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".5" />
        <rect x="44" y="3" width="17" height="8" rx="2.2" />
        <rect x="64" y="5" width="1.5" height="4" rx=".7" opacity=".5" />
      </svg>
    </div>
  )
}
