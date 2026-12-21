import { createHmac, timingSafeEqual } from 'node:crypto'
import { env } from './env.js'

// __Host- makes browsers insist on HTTPS and refuse copies set by sibling subdomains.
const SESSION = '__Host-session'
const SESSION_SECONDS = 30 * 24 * 60 * 60

export function cookie(name: string, value: string, maxAge: number) {
  return `${name}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`
}

export function readCookie(request: Request, name: string): string | undefined {
  return request.headers
    .get('cookie')
    ?.split('; ')
    .find((part) => part.startsWith(`${name}=`))
    ?.slice(name.length + 1)
}

export function isAllowed(email: string) {
  return env('ALLOWED_EMAILS')
    .split(',')
    .some((allowed) => allowed.trim().toLowerCase() === email.toLowerCase())
}

function sign(payload: string) {
  const secret = env('SESSION_SECRET')
  if (secret.length < 32) throw new Error('SESSION_SECRET must be at least 32 characters')
  return createHmac('sha256', secret).update(payload).digest('base64url')
}

export function sessionCookie(email: string) {
  const expires = Date.now() + SESSION_SECONDS * 1000
  const payload = Buffer.from(JSON.stringify({ email, expires })).toString('base64url')
  return cookie(SESSION, `${payload}.${sign(payload)}`, SESSION_SECONDS)
}

export const clearedSessionCookie = () => cookie(SESSION, '', 0)

export function isSignedIn(request: Request): boolean {
  const [payload, signature] = readCookie(request, SESSION)?.split('.') ?? []
  if (!payload || !signature) return false

  const expected = Buffer.from(sign(payload))
  const actual = Buffer.from(signature)
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return false

  const { email, expires } = JSON.parse(Buffer.from(payload, 'base64url').toString())
  // Checked on every request, so removing an address locks that person out at once.
  return Date.now() < expires && isAllowed(email)
}
