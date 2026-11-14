import { NavLink, Outlet } from 'react-router'
import { useAuthStore } from '../../store/authStore'
import Button from '../Button/Button'
import styles from './Layout.module.css'

function getLinkClass({ isActive }: { isActive: boolean }) {
  return isActive ? styles.link + ' ' + styles.active : styles.link
}

function Layout() {
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)

  return (
    <>
      <header className={styles.header}>
        <NavLink to="/" end className={getLinkClass}>
          Курсы
        </NavLink>
        {user && (
          <NavLink to="/my" className={getLinkClass}>
            Мои заявки
          </NavLink>
        )}

        <div className={styles.account}>
          {user ? (
            <>
              <span>{user.username}</span>
              <Button onClick={() => logout()}>Выйти</Button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={getLinkClass}>
                Вход
              </NavLink>
              <NavLink to="/register" className={getLinkClass}>
                Регистрация
              </NavLink>
            </>
          )}
        </div>
      </header>

      <main className={styles.main}>
        <Outlet />
      </main>
    </>
  )
}

export default Layout
