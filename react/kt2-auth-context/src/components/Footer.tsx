import type { CSSProperties } from 'react'
import { colors } from '../theme'
import AuthStatus from './AuthStatus'

function Footer() {
  const footerStyle:CSSProperties = {
    padding: "10px 20px",
    borderTop: "1px solid " + colors.Border,
    color: colors.MainText,
    fontSize: "14px",
  }

  return (
    <footer style={footerStyle}>
      <AuthStatus />
    </footer>
  )
}

export default Footer
