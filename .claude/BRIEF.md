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
- Chat text and media: a private Cloudflare R2 bucket (10 GB free) holding `chat.json` and `media/<file>`. `/api/chat` streams the text; `/api/media?file=<file>` redirects to a signed link that lasts an hour. Both need a session.
  - Why not Vercel for media: Hobby allows 1 GB of Blob storage (going over blocks access for 30 days) and 100 MB of static uploads per deploy (checked 2026-12-20).

## Conventions
- Content lives in typed data files under `src/content/`, kept separate from presentation: `chat.ts` (the shapes) and `mockChat.ts` (stand-in data, media in `public/mock/`). The real import must produce the same `Chat` shape.
- Model only what a WhatsApp export contains. Exports drop reactions, quoted replies and read receipts, so they are not shown; sent messages always get blue ticks.
- The page itself is public and holds nothing private: all chat content comes from `/api/`. `npm run dev` shows the mock chat with no login; the mock chat text is left out of production builds.
- Export format (iPhone): `[2017/06/21, 06:17:16] Name: text`. A caption comes before its `<attached: file>` tag on the same message. WhatsApp puts an invisible left-to-right mark (U+200E) before text it wrote itself. Parsing is in `scripts/parseExport.ts`.
- Person `a` is whoever sent the first message.
- In `chat.json`, media `src` values are `/api/media?file=<file>`.
- Every setting is an environment variable listed in `.env.example`. A missing one must block everyone, never let anyone in.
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
- `npm run dev`: dev server
- `npm run build`: type check (`tsc -b`) + production build
- `npm run lint`: oxlint
- `node scripts/import-chat.ts <export> <output>`: turn an iPhone export into `chat.json` and `media/` (only I run this on the real chat; needs ffmpeg)

## My rules
- Don't write or suggest tests until I start a test pass.
- AI must never access the real chat: not the export, `chat.json`, the media, the R2 bucket, or the signed-in site. The export stays outside this project. Use mock data only.
- Tools that touch the real chat are scripts I run myself. Their output and errors must be safe to paste to an AI: counts, sizes and line numbers, never message text, names or file names.
- Never commit the real chat or its media.

## Status
- Chat UI built on mock data, awaiting my review.
- Google login and the protected chat/media endpoints built and checked locally against stand-ins for Google and R2. Not yet run on Vercel with real accounts; setup steps are in `README.md`.
- Import script built and checked on a made-up export. Not yet run on the real one.
- Next: render only the messages on screen. The real chat will not open smoothly until then.
- Not started: first deploy.

## Open questions
- Size of the export (messages, total media, largest file). The import script reports this. Over 10 GB means compressing media or paying a little for R2.

## Decisions log
- 2026-12-20: Vite + React + TS with plain CSS and oxlint, the same setup as my portfolio.
- 2026-12-20: Match WhatsApp's current (2026) design. The iPhone skin has tails after all: a real screenshot showed them.
- 2026-12-20: One markup with two CSS skins rather than two sets of components, so features only get built once.
- 2026-12-20: The chat was exported from an iPhone, so the importer only handles the iPhone text format.
- 2026-12-20: Host on Vercel rather than Cloudflare, to keep all my apps in one place.
- 2026-12-20: Google sign-in with an email allowlist, rather than Vercel's own protection, so my friend doesn't need a Vercel account.
- 2026-12-20: Media and chat text live in Cloudflare R2.
