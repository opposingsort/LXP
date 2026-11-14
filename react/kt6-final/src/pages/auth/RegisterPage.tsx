import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { errorText } from '../../api/client'
import { register } from '../../api/endpoints'
import Alert from '../../components/Alert/Alert'
import Button from '../../components/Button/Button'
import Field from '../../components/Field/Field'
import type { RequestState } from '../../types/request'
import styles from './AuthPage.module.css'

function RegisterPage() {
  const navigate = useNavigate()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [password2, setPassword2] = useState('')
  const [usernameError, setUsernameError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [password2Error, setPassword2Error] = useState('')
  const [status, setStatus] = useState<RequestState<null>>({ status: 'idle' })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus({ status: 'idle' })

    let ok = true
    if (username.trim().length < 2) {
      setUsernameError('Короткий логин')
      ok = false
    } else if (username.trim().includes(' ')) {
      setUsernameError('Без пробелов')
      ok = false
    }
    if (password.length < 6) {
      setPasswordError('Пароль от 6 символов')
      ok = false
    }
    if (password !== password2) {
      setPassword2Error('Пароли не совпадают')
      ok = false
    }
    if (!ok) return

    setStatus({ status: 'loading' })
    try {
      await register(username.trim(), password)
      navigate('/login', { state: { newUsername: username.trim() } })
    } catch (err) {
      setStatus({ status: 'error', error: errorText(err) })
    }
  }

  return (
    <div className={styles.card}>
      <h2 className={styles.title}>Регистрация</h2>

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
        <Field
          label="Пароль еще раз"
          type="password"
          value={password2}
          error={password2Error}
          onChange={(v) => {
            setPassword2(v)
            setPassword2Error('')
          }}
        />
        <Button type="submit" disabled={status.status === 'loading'}>
          Зарегистрироваться
        </Button>
      </form>

      <p className={styles.footer}>
        Уже есть аккаунт? <Link to="/login">Войти</Link>
      </p>
    </div>
  )
}

export default RegisterPage
