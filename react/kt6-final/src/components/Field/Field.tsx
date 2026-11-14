import styles from './Field.module.css'

interface Props {
  label: string
  value: string
  onChange: (value: string) => void
  type?: string
  error?: string
}

function Field({ label, value, onChange, type = 'text', error }: Props) {
  return (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      <input
        type={type}
        value={value}
        className={error ? styles.invalid : undefined}
        onChange={(e) => onChange(e.target.value)}
      />
      {error && <span className={styles.error}>{error}</span>}
    </label>
  )
}

export default Field
