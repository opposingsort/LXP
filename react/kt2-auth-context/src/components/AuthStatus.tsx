import { useAuth } from '../auth/AuthContext'

function AuthStatus() {
  const { user } = useAuth()

  if (user) {
    return <span>вы вошли как {user.name}</span>
  }
  return <span>вы не вошли</span>
}

export default AuthStatus
