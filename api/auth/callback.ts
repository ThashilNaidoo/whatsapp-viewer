import { emailFromCode, STATE_COOKIE } from '../_lib/google.js'
import { cookie, isAllowed, readCookie, sessionCookie } from '../_lib/session.js'

function finish(location: string, session?: string) {
  const headers = new Headers({ Location: location, 'Cache-Control': 'no-store' })
  headers.append('Set-Cookie', cookie(STATE_COOKIE, '', 0))
  if (session) headers.append('Set-Cookie', session)
  return new Response(null, { status: 302, headers })
}

export async function GET(request: Request) {
  const params = new URL(request.url, 'http://localhost').searchParams
  const code = params.get('code')
  const state = params.get('state')
  // The state must match the cookie, proving this browser started the login.
  if (!code || !state || state !== readCookie(request, STATE_COOKIE)) return finish('/?login=failed')

  const email = await emailFromCode(code)
  if (!email) return finish('/?login=failed')
  if (!isAllowed(email)) return finish('/?login=denied')
  return finish('/', sessionCookie(email))
}
