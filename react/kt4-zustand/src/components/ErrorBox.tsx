import type { CSSProperties } from 'react'
import { colors } from '../theme'

function ErrorBox({ children }: { children: React.ReactNode }) {
  const errorStyle:CSSProperties = {
    padding: "10px",
    border: "1px solid " + colors.ErrorBorder,
    background: colors.ErrorBackground,
    color: colors.ErrorText,
  }

  return <div style={errorStyle}>{children}</div>
}

export default ErrorBox
