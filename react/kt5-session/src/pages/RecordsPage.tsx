import { useEffect, useState, type CSSProperties } from 'react'
import { getErrorMessage } from '../api/client'
import { getMyRecords } from '../api/endpoints'
import type { RecordItem } from '../api/types'
import Alert from '../components/Alert'
import { colors } from '../theme'

function RecordsPage() {
  const [records, setRecords] = useState<RecordItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const mutedStyle:CSSProperties = {
    color: colors.MainText,
  }

  async function load() {
    setLoading(true)
    setError('')
    try {
      setRecords(await getMyRecords())
    } catch (err) {
      setError(getErrorMessage(err))
    }
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <>
      <h2>Мои заявки</h2>
      <button onClick={load} disabled={loading}>
        обновить
      </button>

      {loading && <p style={mutedStyle}>Загрузка...</p>}
      {error && <Alert>{error}</Alert>}
      {!loading && !error && records.length === 0 && <p style={mutedStyle}>Заявок нет</p>}

      <ul>
        {records.map((r) => (
          <li key={r.id}>
            {r.course.title} <span style={mutedStyle}>{new Date(r.created_at).toLocaleDateString('ru-RU')}</span>
          </li>
        ))}
      </ul>
    </>
  )
}

export default RecordsPage
