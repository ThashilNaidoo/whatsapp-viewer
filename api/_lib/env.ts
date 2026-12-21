type Name =
  | 'APP_URL'
  | 'GOOGLE_CLIENT_ID'
  | 'GOOGLE_CLIENT_SECRET'
  | 'SESSION_SECRET'
  | 'ALLOWED_EMAILS'
  | 'R2_ACCOUNT_ID'
  | 'R2_BUCKET'
  | 'R2_ACCESS_KEY_ID'
  | 'R2_SECRET_ACCESS_KEY'

/** Throws when unset, so a missing setting blocks everyone instead of letting anyone in. */
export function env(name: Name): string {
  const value = process.env[name]?.trim()
  if (!value) throw new Error(`Missing environment variable ${name}`)
  return value
}
