import { env } from './env.js'

export const STATE_COOKIE = '__Host-login-state'

const redirectUri = () => new URL('/api/auth/callback', env('APP_URL')).href

export function loginUrl(state: string) {
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth')
  url.search = new URLSearchParams({
    client_id: env('GOOGLE_CLIENT_ID'),
    redirect_uri: redirectUri(),
    response_type: 'code',
    scope: 'openid email',
    prompt: 'select_account',
    state,
  }).toString()
  return url.href
}

/** Swaps the one-time code for the person's verified email, or null if Google refuses. */
export async function emailFromCode(code: string): Promise<string | null> {
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({
      code,
      client_id: env('GOOGLE_CLIENT_ID'),
      client_secret: env('GOOGLE_CLIENT_SECRET'),
      redirect_uri: redirectUri(),
      grant_type: 'authorization_code',
    }),
  })
  if (!response.ok) return null

  // The token comes straight from Google over HTTPS, so its signature needs no separate check
  // (OpenID Connect Core 3.1.3.7).
  const { id_token } = (await response.json()) as { id_token: string }
  const claims = JSON.parse(Buffer.from(id_token.split('.')[1], 'base64url').toString())
  const valid =
    claims.aud === env('GOOGLE_CLIENT_ID') &&
    ['https://accounts.google.com', 'accounts.google.com'].includes(claims.iss) &&
    claims.exp * 1000 > Date.now() &&
    claims.email_verified === true
  return valid ? claims.email : null
}
