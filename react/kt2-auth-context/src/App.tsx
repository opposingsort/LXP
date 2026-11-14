import type { CSSProperties } from 'react'
import { useAuth } from './auth/AuthContext'
import Dashboard from './components/Dashboard'
import Footer from './components/Footer'
import Header from './components/Header'
import LoginForm from './components/LoginForm'

function App() {
  const { user } = useAuth()

  const mainStyle:CSSProperties = {
    maxWidth: "600px",
    margin: "0 auto",
    padding: "20px",
  }

  return (
    <>
      <Header />
      <main style={mainStyle}>{user ? <Dashboard /> : <LoginForm />}</main>
      <Footer />
    </>
  )
}

export default App
