# BRIEF

## Project
Private web viewer for one exported WhatsApp chat, so my friend can read our entire conversation, media included. Looks like the mobile app, read-only.

## Vision
- **v1 (now):** the chat screen on mock data: iPhone and Android looks, reading as either person, search, photos/videos/voice notes/documents.
- **Next:** import the real export (text and all media), then host it for free behind a login that only my friend and I can pass.

## Stack
- Vite + React + TypeScript, plain CSS (no Tailwind), oxlint.
- Hosting and login (proposed, not confirmed): Cloudflare Workers static assets with Cloudflare Access in front, allowing two email addresses with one-time PIN login. Nothing is served to anyone not logged in, and there is no auth code to write.
  - Free limits (checked 2026-12-20): Access 50 users; 20,000 files per deploy, 25 MiB per file. Media over those limits would go to R2 (10 GB free), served through the same login.
  - The portfolio is on Vercel, but its domain's DNS is on Cloudflare, so this site could use a subdomain of it.

## Conventions
- Content lives in typed data files under `src/content/`, kept separate from presentation: `chat.ts` (the shapes) and `mockChat.ts` (stand-in data, media in `public/mock/`). The real import must produce the same `Chat` shape.
- Model only what a WhatsApp export contains. Exports drop reactions, quoted replies and read receipts, so they are not shown; sent messages always get blue ticks.
- Messages store who sent them (`a` or `b`), never "me" or "them". The perspective is a view setting.
- `sentAt` is wall-clock time with no time zone, as exported. Read the time from the string; never convert it to the browser's time zone.
- Styling: CSS custom properties in `src/index.css`. Both skins share one markup; `data-skin="ios|android"` on `.phone` sets the tokens and the few structural differences. Light mode only.
- Design: WhatsApp's 2026 look: round bubbles with no tails, photos and videos without a frame unless captioned. iPhone: floating glass header and message box. Android: solid white header, green mic button. The wallpaper is my own drawing, not WhatsApp's file. Fonts: the system font on Apple devices, else Inter (iPhone skin); Roboto (Android skin).
- On wide screens the chat sits in a phone frame; on phones it fills the screen.
- The back arrow and message box are there for looks only. Call buttons are replaced by search and the view menu (perspective and phone style, both remembered in `localStorage`).
- Motion: restrained; all motion respects `prefers-reduced-motion`.

## Commands
- `npm run dev`: dev server
- `npm run build`: type check (`tsc -b`) + production build
- `npm run lint`: oxlint

## My rules
- Don't write or suggest tests until I start a test pass.
- Never commit the real chat or its media. The export goes in `chat-export/`, which is gitignored.

## Status
- Groundwork and chat UI built on mock data, awaiting my review.
- Not started: export import, hosting, login.
- Every message is rendered at once. Fine for mock data; check speed with the real chat and render only what is on screen if needed.

## Open questions
- Exact size of the export: number of messages, total media, largest file. It covers 10 years, so expect R2 for media, and rendering only the messages on screen.
- Does the export reach back to the first message? WhatsApp may cap how many messages one export includes.
- Confirm Cloudflare for hosting and login.

## Decisions log
- 2026-12-20: Vite + React + TS with plain CSS and oxlint, the same setup as my portfolio.
- 2026-12-20: Match WhatsApp's current (2026) design rather than the older bubbles with tails.
- 2026-12-20: One markup with two CSS skins rather than two sets of components, so features only get built once.
- 2026-12-20: The chat was exported from an iPhone, so the importer only handles the iPhone text format.
