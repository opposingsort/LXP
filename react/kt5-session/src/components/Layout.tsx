import type { CSSProperties } from 'react'
import { NavLink, Outlet } from 'react-router'
import { useAuthStore } from '../store/authStore'
import { colors } from '../theme'

function Layout() {
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)

  const headerStyle:CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    padding: "10px 20px",
    background: colors.Panel,
    borderBottom: "1px solid " + colors.Border,
  }

  const rightStyle:CSSProperties = {
    marginLeft: "auto",
    display: "flex",
    alignItems: "center",
    gap: "10px",
  }

  const mainStyle:CSSProperties = {
    maxWidth: "700px",
    margin: "0 auto",
    padding: "20px",
  }

  function linkStyle({ isActive }: { isActive: boolean }): CSSProperties {
    return {
      color: isActive ? colors.ActiveText : colors.LinkText,
      textDecoration: isActive ? "underline" : "none",
    }
  }

  return (
    <>
      <header style={headerStyle}>
        {user ? (
          <>
            <NavLink to="/profile" style={linkStyle}>Профиль</NavLink>
            <NavLink to="/records" style={linkStyle}>Заявки</NavLink>
            <div style={rightStyle}>
              <span>{user.username}</span>
              <button onClick={() => logout()}>выйти</button>
            </div>
          </>
        ) : (
          <NavLink to="/login" style={linkStyle}>Вход</NavLink>
        )}
      </header>
      <main style={mainStyle}>
        <Outlet />
      </main>
    </>
  )
}

export default Layout
