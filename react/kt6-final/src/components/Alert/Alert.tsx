import styles from './Alert.module.css'

interface Props {
  kind?: 'error' | 'info'
  children: React.ReactNode
}

function Alert({ kind = 'error', children }: Props) {
  return <div className={styles.alert + ' ' + styles[kind]}>{children}</div>
}

export default Alert
