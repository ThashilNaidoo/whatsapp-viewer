import { r2Link } from './_lib/r2.js'
import { isSignedIn } from './_lib/session.js'

export async function GET(request: Request) {
  if (!isSignedIn(request)) return new Response('Sign in first', { status: 401 })

  const stored = await fetch(r2Link('chat.json', 60))
  if (!stored.ok) return new Response('Chat unavailable', { status: 502 })
  // Streamed, because Vercel caps responses that are not at 4.5 MB.
  return new Response(stored.body, {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
  })
}
