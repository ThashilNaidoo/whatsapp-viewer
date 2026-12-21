import { clearedSessionCookie } from '../_lib/session.js'

export function POST() {
  return new Response(null, {
    status: 303,
    headers: { Location: '/', 'Set-Cookie': clearedSessionCookie() },
  })
}
