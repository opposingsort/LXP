import type { CSSProperties } from 'react'
import { colors } from '../theme'
import SessionInfo from './SessionInfo'

function SessionPanel() {
  const panelStyle:CSSProperties = {
    padding: "12px",
    background: colors.Panel,
    border: "1px solid " + colors.Border,
  }

  return (
    <section style={panelStyle}>
      <h3>Данные пользователя</h3>
      <SessionInfo />
    </section>
  )
}

export default SessionPanel
