import { useState } from 'react'
import { useRealtime } from '../realtime/RealtimeProvider'

function LoginPage() {
  const { login } = useRealtime()
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (name.trim().length < 2) {
      setError('Имя должно быть не короче 2 символов')
      return
    }
    login(name.trim())
  }

  return (
    <div className="login">
      <h2>Доска задач</h2>
      <form onSubmit={handleSubmit}>
        <input
          value={name}
          maxLength={30}
          placeholder="ваше имя"
          autoFocus
          onChange={(e) => {
            setName(e.target.value)
            setError('')
          }}
        />
        {error && <span className="error">{error}</span>}
        <button type="submit">войти</button>
      </form>
      <p className="muted">Можно открыть несколько вкладок под разными именами.</p>
    </div>
  )
}

export default LoginPage
