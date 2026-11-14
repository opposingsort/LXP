import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { errorText } from '../../api/client'
import Alert from '../../components/Alert/Alert'
import Button from '../../components/Button/Button'
import Field from '../../components/Field/Field'
import { useAuthStore } from '../../store/authStore'
import type { RequestState } from '../../types/request'
import styles from './AuthPage.module.css'

function LoginPage() {
  const login = useAuthStore((state) => state.login)
  const infoMessage = useAuthStore((state) => state.infoMessage)
  const location = useLocation()
  // имя после регистрации
  const newUsername = location.state?.newUsername

  const [username, setUsername] = useState(newUsername || '')
  const [password, setPassword] = useState('')
  const [usernameError, setUsernameError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [status, setStatus] = useState<RequestState<null>>({ status: 'idle' })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus({ status: 'idle' })

    let ok = true
    if (username.trim().length < 2) {
      setUsernameError('Короткий логин')
      ok = false
    }
    if (password.length < 6) {
      setPasswordError('Пароль от 6 символов')
      ok = false
    }
    if (!ok) return

    setStatus({ status: 'loading' })
    try {
      await login(username.trim(), password)
    } catch (err) {
      setStatus({ status: 'error', error: errorText(err) })
    }
  }

  return (
    <div className={styles.card}>
      <h2 className={styles.title}>Вход</h2>

      {newUsername && <Alert kind="info">Аккаунт создан, теперь войдите</Alert>}
      {infoMessage && <Alert kind="info">{infoMessage}</Alert>}
      {status.status === 'error' && <Alert>{status.error}</Alert>}

      <form className={styles.form} onSubmit={handleSubmit}>
        <Field
          label="Логин"
          value={username}
          error={usernameError}
          onChange={(v) => {
            setUsername(v)
            setUsernameError('')
          }}
        />
        <Field
          label="Пароль"
          type="password"
          value={password}
          error={passwordError}
          onChange={(v) => {
            setPassword(v)
            setPasswordError('')
          }}
        />
        <Button type="submit" disabled={status.status === 'loading'}>
          Войти
        </Button>
      </form>

      <p className={styles.footer}>
        Нет аккаунта? <Link to="/register">Зарегистрироваться</Link>
      </p>
    </div>
  )
}

export default LoginPage
