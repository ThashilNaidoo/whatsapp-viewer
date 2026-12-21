const paths = {
  backIos: <path d="M15 4.5 7.5 12l7.5 7.5" />,
  backAndroid: <path d="M20 12H4.5M11 5l-7 7 7 7" />,
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></>,
  moreIos: <g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="1.9" /><circle cx="12" cy="12" r="1.9" /><circle cx="19" cy="12" r="1.9" /></g>,
  moreAndroid: <g fill="currentColor" stroke="none"><circle cx="12" cy="5" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="12" cy="19" r="2" /></g>,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  up: <path d="m5 15 7-7 7 7" />,
  down: <path d="m5 9 7 7 7-7" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  plus: <path d="M12 4.5v15M4.5 12h15" />,
  camera: <><path d="M3.5 8.5a2 2 0 0 1 2-2h2.2L9.2 4.5h5.6l1.5 2h2.2a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" /><circle cx="12" cy="12.7" r="3.6" /></>,
  mic: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" /></>,
  micFilled: <><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" /><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" /></>,
  emoji: <><circle cx="12" cy="12" r="8.8" /><path d="M8 14.2c1.7 2.7 6.3 2.7 8 0M9 9.2v.6M15 9.2v.6" /></>,
  clip: <path d="m19.5 11.5-7.6 7.6a4.6 4.6 0 0 1-6.5-6.5l8.2-8.2a3.1 3.1 0 0 1 4.4 4.4l-8.1 8.1a1.5 1.5 0 0 1-2.2-2.2l7.3-7.3" />,
  sticker: <><path d="M20 12V7a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h5z" /><path d="M20 12h-5a3 3 0 0 0-3 3v5" /></>,
  play: <path d="M7 4.5v15l12.5-7.5z" fill="currentColor" />,
  pause: <path d="M8 5v14M16 5v14" strokeWidth="4" />,
  phone: <path d="M6.5 3.5h2.8l1.6 4.3-2.1 1.7a12 12 0 0 0 5.7 5.7l1.7-2.1 4.3 1.6v2.8a2.5 2.5 0 0 1-2.7 2.5A16 16 0 0 1 4 6.200a2.5 2.5 0 0 1 2.5-2.700z" />,
  video: <><rect x="2.5" y="6" width="13" height="12" rx="3" /><path d="m15.5 11 6-3.500v9l-6-3.5" /></>,
  file: <><path d="M6 3h8l5 5v13H6z" /><path d="M14 3v5h5M9 13h7M9 17h5" /></>,
  person: <g fill="currentColor" stroke="none"><circle cx="12" cy="7.8" r="4" /><path d="M4.5 17.8c0-3 3.4-4.8 7.5-4.8s7.5 1.8 7.5 4.8v.7a1.3 1.3 0 0 1-1.3 1.3H5.8a1.3 1.3 0 0 1-1.3-1.3z" /></g>,
  blocked: <><circle cx="12" cy="12" r="8.5" /><path d="m6 6 12 12" /></>,
  lock: <><rect x="5" y="11" width="14" height="9" rx="2" fill="currentColor" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
}

export type IconName = keyof typeof paths

export default function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  return (
    <svg
      className="icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  )
}
