import { useState } from 'react'

type Props = {
  onJoin: (username: string) => void
}

function JoinForm({ onJoin }: Props) {
  const [name, setName] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (name.trim()) {
      onJoin(name.trim())
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input value={name} maxLength={30} placeholder="ваше имя" autoFocus onChange={(e) => setName(e.target.value)} />
      <button type="submit">войти в чат</button>
    </form>
  )
}

export default JoinForm
