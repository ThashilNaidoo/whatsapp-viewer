import type { Chat } from './content/chat'
import { parseChat } from './parseChat'

// The export lives in Cloudflare R2, reached through our own API so that it needs a login.
// The dev server reads a made-up export in public/mock instead.
const mock = import.meta.env.DEV

export const fileUrl = (file: string) =>
  mock ? `/mock/${encodeURIComponent(file)}` : `/api/media?file=${encodeURIComponent(file)}`

export async function loadChat(): Promise<Chat | 'signed-out'> {
  const response = await fetch(mock ? '/mock/_chat.txt' : '/api/chat')
  if (response.status === 401) return 'signed-out'
  if (!response.ok) throw new Error(`Chat request failed: ${response.status}`)
  return parseChat(await response.text())
}
