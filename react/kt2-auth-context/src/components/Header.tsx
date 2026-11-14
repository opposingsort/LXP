import type { CSSProperties } from 'react'
import { colors } from '../theme'
import UserMenu from './UserMenu'

function Header() {
  const headerStyle:CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "10px 20px",
    background: colors.Panel,
    borderBottom: "1px solid " + colors.Border,
  }

  return (
    <header style={headerStyle}>
      <b>Личный кабинет</b>
      <UserMenu />
    </header>
  )
}

export default Header
