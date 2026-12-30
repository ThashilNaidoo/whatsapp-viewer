# BRIEF

## Project
Private web viewer for one exported WhatsApp chat, so my friend can read our entire conversation, media included. Looks like the mobile app, read-only.

## Vision
- **v1 (now):** the chat screen on mock data: iPhone and Android looks, reading as either person, search, photos/videos/voice notes/documents.
- **Next:** import the real export (text and all media), then host it for free behind a login that only my friend and I can pass.

## Stack
- Vite + React + TypeScript, plain CSS (no Tailwind), oxlint.
- Hosting: Vercel (free Hobby plan), alongside my other apps.
- Login: Google sign-in, limited to the addresses in `ALLOWED_EMAILS`. Our own small Vercel functions in `api/`, no auth library. The session is a signed, HttpOnly cookie lasting 30 days; the address list is rechecked on every request.
- Data: a private Cloudflare R2 bucket (10 GB free) holding the unzipped export exactly as WhatsApp made it, `_chat.txt` and media side by side. It stays there permanently. No database, no processing step.
  - On startup the app fetches `_chat.txt` through `/api/chat`, reads it in the browser and keeps every message in memory. `/api/media?file=<file>` redirects to a signed link that lasts an hour. Both need a session.
  - Why not Vercel for media: Hobby allows 1 GB of Blob storage (going over blocks access for 30 days) and 100 MB of static uploads per deploy (checked 2026-12-20).

## Conventions
- `src/content/chat.ts` holds the message shapes, `src/parseChat.ts` turns `_chat.txt` into them, and `src/source.ts` is the only place that fetches. `npm run dev` runs the same code on a made-up export in `public/mock/`, with no login.
- Model only what a WhatsApp export contains. Exports drop reactions, quoted replies and read receipts, so they are not shown; sent messages always get blue ticks.
- The page itself is public and holds nothing private: all chat content comes from `/api/`.
- Every setting is an environment variable listed in `.env.example`. A missing one must block everyone, never let anyone in.
- All messages are loaded, but only those near the screen are drawn (`src/useVisibleRange.ts`); 200,000 at once would freeze a phone. Anything that changes message heights must go through `holdPlace`, since Safari does not keep the scroll position itself.
- Profile photos are private too: they live in the bucket as `_dp-<name>.jpg`, never in the project, whose files are public. Naming rule in `README.md`.
- Photo sizes and media lengths are not in the export, so they are read as each file loads.
- The chat opens from my friend's side by default: whoever did not export it, worked out from "You deleted this message". A choice in the menu is remembered in that browser.
- The exporter is shown as "GOD EMPEROR TASH♥️", the heart matching my friend's; profile photos still go by the name in the export. Real names never go in the code, apart from that nickname.
- Messages store who sent them (`a` or `b`), never "me" or "them". The perspective is a view setting.
- `sentAt` is wall-clock time with no time zone, as exported. Read the time from the string; never convert it to the browser's time zone.
- Styling: CSS custom properties in `src/index.css`. Both skins share one markup; `data-skin="ios|android"` on `.phone` sets the tokens and the few structural differences. Light mode only.
- Design: WhatsApp's 2026 look; photos and videos have no frame unless captioned. The wallpaper is my own drawing, not WhatsApp's file. Fonts: the system font on Apple devices, else Inter (iPhone skin); Roboto (Android skin).
  - iPhone: measured from a real screenshot of my phone (2026-12-20), at 402pt wide. Tail on the last bubble of a run, floating glass header (back, name, call buttons), one glass message bar with the green mic inside, "Fri, 04 Sep" dates.
  - Android: solid white header, no bubble tails. Based on articles, not yet checked against a real phone.
- On wide screens the chat sits in a phone frame; on phones it fills the screen.
- The back arrow, iPhone call buttons and message box are there for looks only.
- The view menu holds perspective and phone style, both remembered in `localStorage`. iPhone: tap the name to open it; search is inside. Android: the three dots; search has its own button.
- Motion: restrained; all motion respects `prefers-reduced-motion`.

## Commands
- `npm run dev`: dev server with the mock chat
- `npm run dev:real`: the real chat from R2 on http://localhost:5174, no login. Only I run or open this. Its keys are in `~/.config/whatsapp-viewer.env`
- `npm run build`: type check (`tsc -b`) + production build
- `npm run lint`: oxlint

## My rules
- Don't write or suggest tests until I start a test pass.
- AI must never access the real chat: not the export, `_chat.txt`, the media, the R2 bucket or its keys (`~/.config/whatsapp-viewer.env`), `npm run dev:real`, or the signed-in site. The export stays outside this project. Use mock data only.
- Tools that touch the real chat are scripts I run myself. Their output and errors must be safe to paste to an AI: counts, sizes and line numbers, never message text, names or file names.
- Never commit the real chat or its media.

## Status
- Chat UI built on mock data, awaiting my review.
- Google login and the protected chat/media endpoints built and checked locally against stand-ins for Google and R2. Not yet run on Vercel with real accounts; setup steps are in `README.md`.
- Loading, reading and scrolling the raw export built; checked on a made-up 200,000-message chat, not yet on the real one.
- To check on an iPhone: voice notes are Opus, which older Safari versions may not play.
- The real export is uploaded to R2 (2026-12-20).
- Not started: first deploy.

## Open questions
- Total media size. Over 10 GB means compressing some of it or paying a little for R2.

## Decisions log
- 2026-12-20: Vite + React + TS with plain CSS and oxlint, the same setup as my portfolio.
- 2026-12-20: Match WhatsApp's current (2026) design. The iPhone skin has tails after all: a real screenshot showed them.
- 2026-12-20: One markup with two CSS skins rather than two sets of components, so features only get built once.
- 2026-12-20: The chat was exported from an iPhone, so the importer only handles the iPhone text format.
- 2026-12-20: Host on Vercel rather than Cloudflare, to keep all my apps in one place.
- 2026-12-20: Google sign-in with an email allowlist, rather than Vercel's own protection, so my friend doesn't need a Vercel account.
- 2026-12-20: Media and chat text live in Cloudflare R2.
- 2026-12-20: No database and no import step. The raw export is the data: the app requests the text file on startup and loads all messages. (Replaces a short-lived import script.)
