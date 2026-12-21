import { createHash, createHmac } from 'node:crypto'
import { env } from './env.js'

const encode = (value: string) =>
  encodeURIComponent(value).replace(
    /[!'()*]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`,
  )

type PresignOptions = {
  host: string
  path: string
  region: string
  accessKeyId: string
  secretAccessKey: string
  seconds: number
  now: Date
}

/** A GET link that works without credentials until it expires (AWS Signature Version 4). */
export function presign(options: PresignOptions) {
  const { host, region, accessKeyId, secretAccessKey, seconds, now } = options
  const path = options.path.split('/').map(encode).join('/')
  const time = now.toISOString().replace(/[-:]|\.\d{3}/g, '')
  const scope = `${time.slice(0, 8)}/${region}/s3/aws4_request`
  // Already in the alphabetical order the signature requires.
  const query = [
    ['X-Amz-Algorithm', 'AWS4-HMAC-SHA256'],
    ['X-Amz-Credential', `${accessKeyId}/${scope}`],
    ['X-Amz-Date', time],
    ['X-Amz-Expires', String(seconds)],
    ['X-Amz-SignedHeaders', 'host'],
  ]
    .map(([key, value]) => `${key}=${encode(value)}`)
    .join('&')

  const request = ['GET', path, query, `host:${host}`, '', 'host', 'UNSIGNED-PAYLOAD'].join('\n')
  const hash = createHash('sha256').update(request).digest('hex')
  const hmac = (key: string | Buffer, value: string) =>
    createHmac('sha256', key).update(value).digest()
  const key = scope.split('/').reduce<string | Buffer>(hmac, `AWS4${secretAccessKey}`)
  const signature = hmac(key, ['AWS4-HMAC-SHA256', time, scope, hash].join('\n')).toString('hex')

  return `https://${host}${path}?${query}&X-Amz-Signature=${signature}`
}

export function r2Link(objectKey: string, seconds: number) {
  return presign({
    host: `${env('R2_ACCOUNT_ID')}.r2.cloudflarestorage.com`,
    path: `/${env('R2_BUCKET')}/${objectKey}`,
    region: 'auto',
    accessKeyId: env('R2_ACCESS_KEY_ID'),
    secretAccessKey: env('R2_SECRET_ACCESS_KEY'),
    seconds,
    now: new Date(),
  })
}
