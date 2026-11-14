import { NavLink, Outlet } from 'react-router'
import { useRealtime } from '../realtime/RealtimeProvider'

function Layout() {
  const { username, logout, connection, online, notifications, hideNotification } = useRealtime()

  return (
    <>
      <header className="header">
        <NavLink to="/" end>
          Доска
        </NavLink>
        <NavLink to="/activity">Лента ({online.length} онлайн)</NavLink>
        <div className="header-right">
          <span className="status">{connection}</span>
          <span>{username}</span>
          <button onClick={logout}>выйти</button>
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <div className="notifications">
        {notifications.map((n) => (
          <div key={n.id} className="notification" onClick={() => hideNotification(n.id)}>
            {n.text}
          </div>
        ))}
      </div>
    </>
  )
}

export default Layout
