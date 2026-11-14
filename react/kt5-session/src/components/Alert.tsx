import type { CSSProperties } from 'react'
import { colors } from '../theme'

type Props = {
  children: React.ReactNode
  info?: boolean
}

function Alert({ children, info = false }: Props) {
  const alertStyle:CSSProperties = {
    margin: "0 0 12px",
    padding: "8px",
    border: "1px solid " + (info ? colors.Border : colors.ErrorBorder),
    background: colors.AlertBackground,
    color: info ? colors.InfoText : colors.ErrorText,
  }

  return <p style={alertStyle}>{children}</p>
}

export default Alert
