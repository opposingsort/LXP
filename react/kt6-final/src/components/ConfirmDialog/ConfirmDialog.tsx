import Button from '../Button/Button'
import styles from './ConfirmDialog.module.css'

interface Props {
  title: string
  text: string
  confirmText: string
  pending: boolean
  error: string
  onConfirm: () => void
  onCancel: () => void
}

function ConfirmDialog({ title, text, confirmText, pending, error, onConfirm, onCancel }: Props) {
  return (
    <div className={styles.overlay}>
      <div className={styles.dialog}>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.text}>{text}</p>
        {error && <p className={styles.error}>{error}</p>}
        <div className={styles.actions}>
          <Button variant="secondary" onClick={onCancel} disabled={pending}>
            Нет
          </Button>
          <Button variant="danger" onClick={onConfirm} disabled={pending}>
            {confirmText}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmDialog
