import { useEffect, useState } from 'react'
import ChatView from './ChatView'
import type { Chat } from './content/chat'
import Login from './Login'

type State = Chat | 'loading' | 'signed-out' | 'failed'

async function loadChat(): Promise<State> {
  if (import.meta.env.DEV) return (await import('./content/mockChat')).mockChat
  const response = await fetch('/api/chat')
  if (response.status === 401) return 'signed-out'
  if (!response.ok) return 'failed'
  return response.json()
}

export default function App() {
  const [state, setState] = useState<State>('loading')

  useEffect(() => {
    loadChat().then(setState, () => setState('failed'))
  }, [])

  if (state === 'loading') return <main className="login"><p role="status">Loading chat…</p></main>
  if (state === 'signed-out') return <Login />
  if (state === 'failed') {
    return (
      <main className="login">
        <p role="alert">The chat could not be loaded.</p>
        <button type="button" onClick={() => location.reload()}>Try again</button>
      </main>
    )
  }
  return <ChatView chat={state} />
}
