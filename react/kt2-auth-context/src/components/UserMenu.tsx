import type { CSSProperties } from 'react'
import { useAuth } from '../auth/AuthContext'
import { colors } from '../theme'

function UserMenu() {
  const { user, logout } = useAuth()

  const guestStyle:CSSProperties = {
    color: colors.MainText,
  }

  if (!user) {
    return <span style={guestStyle}>гость</span>
  }

  return (
    <div>
      <span>{user.name}</span> <button onClick={logout}>выйти</button>
    </div>
  )
}

export default UserMenu
