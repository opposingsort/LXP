import { createContext, useContext, useEffect, useState } from 'react'

export interface User {
  id: string
  name: string
}

interface AuthContextType {
  user: User | null
  login: (name: string) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  // пока не прочитали localStorage
  const [loading, setLoading] = useState(true)

  // восстановление после перезагрузки
  useEffect(() => {
    const data = localStorage.getItem('auth__user')
    if (data) {
      try {
        setUser(JSON.parse(data))
      } catch {
        localStorage.removeItem('auth__user')
      }
    }
    setLoading(false)
  }, [])

  function login(name: string) {
    const newUser = { id: crypto.randomUUID(), name: name.trim() }
    localStorage.setItem('auth__user', JSON.stringify(newUser))
    setUser(newUser)
  }

  function logout() {
    localStorage.removeItem('auth__user')
    setUser(null)
  }

  if (loading) {
    return <p>Загрузка...</p>
  }

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth нужно использовать внутри AuthProvider')
  }
  return context
}
