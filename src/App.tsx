import { useEffect, useState } from 'react'
import ChatView from './ChatView'
import type { Chat } from './content/chat'
import Login from './Login'
import { loadChat } from './source'

type State = Chat | 'loading' | 'signed-out' | Error

export default function App() {
  const [state, setState] = useState<State>('loading')

  useEffect(() => {
    loadChat().then(setState, setState)
  }, [])

  if (state === 'loading') return <main className="login"><p role="status">Loading chat…</p></main>
  if (state === 'signed-out') return <Login />
  if (state instanceof Error) {
    return (
      <main className="login">
        <p role="alert">The chat could not be loaded.</p>
        <p>{state.message}</p>
        <button type="button" onClick={() => location.reload()}>Try again</button>
      </main>
    )
  }
  return <ChatView chat={state} />
}
