import { useEffect, useRef, useState } from 'react'
import type { ChatMessage } from '../types'

type Props = {
  username: string
  onLeave: () => void
}

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
}

function Chat({ username, onLeave }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [users, setUsers] = useState<string[]>([])
  const [status, setStatus] = useState('подключение...')
  const [text, setText] = useState('')
  const wsRef = useRef<WebSocket | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:8000/ws/' + encodeURIComponent(username))
    wsRef.current = ws

    ws.onopen = () => setStatus('в сети')
    ws.onclose = () => setStatus('отключено')

    ws.onmessage = (e) => {
      const msg: ChatMessage = JSON.parse(e.data)
      setMessages((old) => [...old, msg])
      if (msg.users) {
        setUsers(msg.users)
      }
    }

    return () => ws.close()
  }, [username])

  // прокрутка вниз при новом сообщении
  useEffect(() => {
    bottomRef.current?.scrollIntoView()
  }, [messages])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const ws = wsRef.current
    if (!text.trim() || !ws || ws.readyState !== WebSocket.OPEN) return
    ws.send(JSON.stringify({ text: text }))
    setText('')
  }

  const online = status === 'в сети'

  return (
    <>
      <div className="top">
        <span>
          вы: {username} ({status})
        </span>
        <button onClick={onLeave}>выйти</button>
      </div>

      <div className="layout">
        <div className="messages">
          {messages.map((m, i) => {
            if (m.type === 'system') {
              return (
                <p key={i} className="system">
                  {m.text} <span className="time">{formatTime(m.timestamp)}</span>
                </p>
              )
            }
            if (m.type === 'error') {
              return (
                <p key={i} className="error">
                  {m.text}
                </p>
              )
            }
            return (
              <p key={i}>
                <b className={m.username === username ? 'own' : ''}>{m.username}:</b> {m.text}{' '}
                <span className="time">{formatTime(m.timestamp)}</span>
              </p>
            )
          })}
          <div ref={bottomRef} />
        </div>

        <div className="users">
          <b>в чате ({users.length})</b>
          {users.map((u) => (
            <div key={u}>{u}</div>
          ))}
        </div>
      </div>

      <form className="send" onSubmit={handleSubmit}>
        <input value={text} placeholder="сообщение" disabled={!online} onChange={(e) => setText(e.target.value)} />
        <button type="submit" disabled={!online}>
          отправить
        </button>
      </form>
    </>
  )
}

export default Chat
