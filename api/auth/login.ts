import { randomBytes } from 'node:crypto'
import { loginUrl, STATE_COOKIE } from '../_lib/google.js'
import { cookie } from '../_lib/session.js'

export function GET() {
  const state = randomBytes(24).toString('base64url')
  return new Response(null, {
    status: 302,
    headers: {
      Location: loginUrl(state),
      'Set-Cookie': cookie(STATE_COOKIE, state, 600),
      'Cache-Control': 'no-store',
    },
  })
}
