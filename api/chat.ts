import { r2Link } from './_lib/r2.js'
import { isSignedIn } from './_lib/session.js'

export async function GET(request: Request) {
  if (!isSignedIn(request)) return new Response('Sign in first', { status: 401 })

  const stored = await fetch(r2Link('_chat.txt', 60))
  if (!stored.ok) {
    // R2's error code (NoSuchKey, AccessDenied...) says what to fix and holds nothing private.
    const code = /<Code>(\w+)<\/Code>/.exec(await stored.text())?.[1] ?? 'no code'
    return new Response(`Cloudflare refused the chat file: ${stored.status} ${code}`, { status: 502 })
  }
  // Streamed, because Vercel caps responses that are not at 4.5 MB.
  return new Response(stored.body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'private, no-store' },
  })
}
