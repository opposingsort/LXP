import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { errorText } from '../../api/client'
import type { RecordItem } from '../../api/types'
import Alert from '../../components/Alert/Alert'
import Button from '../../components/Button/Button'
import ConfirmDialog from '../../components/ConfirmDialog/ConfirmDialog'
import Spinner from '../../components/Spinner/Spinner'
import { useRecordsStore } from '../../store/recordsStore'
import type { RequestState } from '../../types/request'
import styles from './MyRecordsPage.module.css'

function MyRecordsPage() {
  const { records, loadRecords, cancelRecord } = useRecordsStore()

  // какую заявку удаляем
  const [deleteItem, setDeleteItem] = useState<RecordItem | null>(null)
  const [deleting, setDeleting] = useState<RequestState<null>>({ status: 'idle' })

  useEffect(() => {
    if (records.status === 'idle') {
      loadRecords()
    }
  }, [])

  function closeDialog() {
    setDeleteItem(null)
    setDeleting({ status: 'idle' })
  }

  async function handleDelete() {
    if (!deleteItem) return
    setDeleting({ status: 'loading' })
    try {
      await cancelRecord(deleteItem.id)
      closeDialog()
    } catch (err) {
      setDeleting({ status: 'error', error: errorText(err) })
    }
  }

  return (
    <>
      <div className={styles.heading}>
        <h2>Мои заявки</h2>
        <Button variant="secondary" onClick={loadRecords} disabled={records.status === 'loading'}>
          Обновить
        </Button>
      </div>

      {records.status === 'loading' && <Spinner />}

      {records.status === 'error' && <Alert>Ошибка: {records.error}</Alert>}

      {records.status === 'success' && records.data.length === 0 && (
        <div className={styles.empty}>
          <p>Заявок нет</p>
          <Link to="/">К курсам</Link>
        </div>
      )}

      {records.status === 'success' && records.data.length > 0 && (
        <ul className={styles.list}>
          {records.data.map((r) => (
            <li key={r.id} className={styles.item}>
              <div className={styles.info}>
                <Link to={'/courses/' + r.course.id} className={styles.course}>
                  {r.course.title}
                </Link>
                <span className={styles.meta}>
                  {new Date(r.created_at).toLocaleDateString('ru-RU')}
                </span>
              </div>
              <Button variant="danger" onClick={() => setDeleteItem(r)}>
                Отменить
              </Button>
            </li>
          ))}
        </ul>
      )}

      {deleteItem && (
        <ConfirmDialog
          title="Отменить заявку?"
          text={deleteItem.course.title}
          confirmText="Да"
          pending={deleting.status === 'loading'}
          error={deleting.status === 'error' ? deleting.error : ''}
          onConfirm={handleDelete}
          onCancel={closeDialog}
        />
      )}
    </>
  )
}

export default MyRecordsPage
