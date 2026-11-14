import { useState, type CSSProperties } from 'react'
import { useAuth } from '../auth/AuthContext'
import { colors } from '../theme'

function LoginForm() {
  const { login } = useAuth()
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  const formStyle:CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    maxWidth: "300px",
  }

  const errorStyle:CSSProperties = {
    color: colors.ErrorText,
    fontSize: "14px",
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (name.trim().length < 2) {
      setError('Имя должно быть не короче 2 символов')
      return
    }
    login(name)
  }

  return (
    <>
      <h2>Вход</h2>
      <form style={formStyle} onSubmit={handleSubmit}>
        <input
          value={name}
          placeholder="имя"
          autoFocus
          onChange={(e) => {
            setName(e.target.value)
            setError('')
          }}
        />
        {error && <span style={errorStyle}>{error}</span>}
        <button type="submit">войти</button>
      </form>
    </>
  )
}

export default LoginForm
