import type { CSSProperties } from 'react'
import { useAuth } from '../auth/AuthContext'
import { colors } from '../theme'

function SessionInfo() {
  const { user } = useAuth()

  const labelStyle:CSSProperties = {
    color: colors.MainText,
  }

  if (!user) return null

  return (
    <>
      <p>
        <span style={labelStyle}>id:</span> {user.id}
      </p>
      <p>
        <span style={labelStyle}>имя:</span> {user.name}
      </p>
    </>
  )
}

export default SessionInfo
