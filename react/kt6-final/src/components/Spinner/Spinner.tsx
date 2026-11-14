import styles from './Spinner.module.css'

function Spinner({ text = 'Загрузка...' }: { text?: string }) {
  return <p className={styles.loading}>{text}</p>
}

export default Spinner
