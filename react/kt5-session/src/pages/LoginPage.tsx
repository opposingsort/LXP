import { useState, type CSSProperties } from 'react'
import { getErrorMessage } from '../api/client'
import Alert from '../components/Alert'
import { useAuthStore } from '../store/authStore'
import { colors } from '../theme'

function LoginPage() {
  const login = useAuthStore((state) => state.login)
  const message = useAuthStore((state) => state.message)

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [usernameError, setUsernameError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [serverError, setServerError] = useState('')
  const [pending, setPending] = useState(false)

  const formStyle:CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    maxWidth: "300px",
  }

  const fieldErrorStyle:CSSProperties = {
    color: colors.ErrorText,
    fontSize: "13px",
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setServerError('')

    let ok = true
    if (username.trim().length < 2) {
      setUsernameError('минимум 2 символа')
      ok = false
    }
    if (password.length < 6) {
      setPasswordError('минимум 6 символов')
      ok = false
    }
    if (!ok) return

    setPending(true)
    try {
      await login(username.trim(), password)
    } catch (err) {
      setServerError(getErrorMessage(err))
      setPending(false)
    }
  }

  return (
    <>
      <h2>Вход</h2>

      {message && <Alert info>{message}</Alert>}
      {serverError && <Alert>{serverError}</Alert>}

      <form style={formStyle} onSubmit={handleSubmit}>
        <input
          placeholder="логин"
          value={username}
          onChange={(e) => {
            setUsername(e.target.value)
            setUsernameError('')
          }}
        />
        {usernameError && <span style={fieldErrorStyle}>{usernameError}</span>}

        <input
          type="password"
          placeholder="пароль"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value)
            setPasswordError('')
          }}
        />
        {passwordError && <span style={fieldErrorStyle}>{passwordError}</span>}

        <button type="submit" disabled={pending}>
          {pending ? '...' : 'войти'}
        </button>
      </form>
    </>
  )
}

export default LoginPage
