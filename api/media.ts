import { r2Link } from './_lib/r2.js'
import { isSignedIn } from './_lib/session.js'

const LINK_SECONDS = 60 * 60

export function GET(request: Request) {
  if (!isSignedIn(request)) return new Response('Sign in first', { status: 401 })

  const file = new URL(request.url, 'http://localhost').searchParams.get('file')
  if (!file || file.includes('/')) return new Response('Not found', { status: 404 })
  return new Response(null, {
    status: 302,
    headers: {
      Location: r2Link(`media/${file}`, LINK_SECONDS),
      // Reuse the link while it is comfortably valid, so scrolling back does not reload media.
      'Cache-Control': `private, max-age=${LINK_SECONDS / 2}`,
    },
  })
}
