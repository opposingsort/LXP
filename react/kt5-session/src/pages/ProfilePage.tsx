import { useEffect, useState, type CSSProperties } from 'react'
import { getErrorMessage } from '../api/client'
import { getMe } from '../api/endpoints'
import { useAuthStore } from '../store/authStore'
import { colors } from '../theme'

// время истечения из jwt
function getExp(token: string | null) {
  if (!token) return null
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    return payload.exp * 1000
  } catch {
    return null
  }
}

function timeLeft(token: string | null, now: number) {
  const exp = getExp(token)
  if (exp === null) return '-'
  const seconds = Math.round((exp - now) / 1000)
  if (seconds <= 0) return 'истёк'
  return seconds + ' сек'
}

function ProfilePage() {
  const user = useAuthStore((state) => state.user)
  const refreshCount = useAuthStore((state) => state.refreshCount)
  const [now, setNow] = useState(Date.now())
  const [result, setResult] = useState('')

  const mutedStyle:CSSProperties = {
    color: colors.MainText,
  }

  const actionsStyle:CSSProperties = {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    marginTop: "12px",
  }

  // обратный отсчет
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  async function checkSession() {
    setResult('...')
    try {
      const me = await getMe()
      setResult('ok, /auth/me вернул ' + me.username)
    } catch (err) {
      setResult('ошибка: ' + getErrorMessage(err))
    }
  }

  // для проверки
  function breakToken(key: 'access_token' | 'refresh_token') {
    localStorage.setItem(key, localStorage.getItem(key) + 'broken')
    setResult(key + ' испорчен')
  }

  if (!user) return null

  return (
    <>
      <h2>Профиль</h2>
      <p>
        {user.username} <span style={mutedStyle}>({user.role})</span>
      </p>
      <p style={mutedStyle}>
        access истекает через: {timeLeft(localStorage.getItem('access_token'), now)}
        <br />
        refresh истекает через: {timeLeft(localStorage.getItem('refresh_token'), now)}
        <br />
        обновлений токена: {refreshCount}
      </p>

      <div style={actionsStyle}>
        <button onClick={checkSession}>запрос /auth/me</button>
        <button onClick={() => breakToken('access_token')}>сломать access</button>
        <button onClick={() => breakToken('refresh_token')}>сломать refresh</button>
      </div>

      {result && <p>{result}</p>}
    </>
  )
}

export default ProfilePage
