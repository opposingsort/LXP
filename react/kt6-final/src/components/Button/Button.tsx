import styles from './Button.module.css'

interface Props {
  children: React.ReactNode
  onClick?: () => void
  type?: 'button' | 'submit'
  variant?: 'primary' | 'secondary' | 'danger'
  disabled?: boolean
}

function Button({ children, onClick, type = 'button', variant = 'primary', disabled = false }: Props) {
  let className = styles.button
  if (variant !== 'primary') {
    className += ' ' + styles[variant]
  }

  return (
    <button type={type} className={className} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  )
}

export default Button
