import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { errorText } from '../../api/client'
import { getCourse } from '../../api/endpoints'
import type { CourseStats } from '../../api/types'
import Alert from '../../components/Alert/Alert'
import Button from '../../components/Button/Button'
import Spinner from '../../components/Spinner/Spinner'
import { useAuthStore } from '../../store/authStore'
import { useRecordsStore } from '../../store/recordsStore'
import styles from './CoursePage.module.css'
import type { RequestState } from '../../types/request'

type CourseParams = {
  courseId: string
}

function CoursePage() {
  const { courseId = '' } = useParams<CourseParams>()
  const location = useLocation()

  const user = useAuthStore((state) => state.user)
  const { records, loadRecords, joinCourse } = useRecordsStore()

  const [course, setCourse] = useState<RequestState<CourseStats>>({ status: 'idle' })
  const [joining, setJoining] = useState<RequestState<null>>({ status: 'idle' })

  // false - без спиннера, чтобы не мигало
  async function loadCourse(showSpinner = true) {
    if (showSpinner) {
      setCourse({ status: 'loading' })
    }
    try {
      const data = await getCourse(courseId)
      setCourse({ status: 'success', data: data })
    } catch (err) {
      setCourse({ status: 'error', error: errorText(err) })
    }
  }

  useEffect(() => {
    loadCourse()
  }, [courseId])

  useEffect(() => {
    if (user && records.status === 'idle') {
      loadRecords()
    }
  }, [user])

  async function handleJoin() {
    setJoining({ status: 'loading' })
    try {
      await joinCourse(courseId)
      setJoining({ status: 'success', data: null })
      // обновить счетчик
      loadCourse(false)
    } catch (err) {
      setJoining({ status: 'error', error: errorText(err) })
    }
  }

  const backLink = (
    <Link to="/" className={styles.back}>
      Назад
    </Link>
  )

  if (course.status === 'error') {
    return (
      <>
        {backLink}
        <Alert>
          Ошибка: {course.error}{' '}
          <Button variant="secondary" onClick={() => loadCourse()}>
            Повторить
          </Button>
        </Alert>
      </>
    )
  }

  if (course.status !== 'success') {
    return <Spinner />
  }

  let myZapis = undefined
  if (records.status === 'success') {
    myZapis = records.data.find((r) => r.course.id === courseId)
  }

  return (
    <>
      {backLink}
      <h2>{course.data.title}</h2>
      <p>{course.data.description}</p>
      <p className={styles.muted}>Заявок: {course.data.records_count}</p>

      <div className={styles.joinBlock}>
        {!user && (
          <p>
            Чтобы записаться, надо{' '}
            <Link to="/login" state={{ from: location.pathname }}>
              войти
            </Link>
          </p>
        )}

        {user && records.status === 'loading' && <Spinner />}

        {user && records.status === 'error' && <Alert>{records.error}</Alert>}

        {user && myZapis && (
          <p>
            Вы уже записаны.{' '}
            <Link to="/my">Мои заявки</Link>
          </p>
        )}

        {user && records.status === 'success' && !myZapis && (
          <>
            {joining.status === 'error' && <Alert>{joining.error}</Alert>}
            <Button onClick={handleJoin} disabled={joining.status === 'loading'}>
              Записаться
            </Button>
          </>
        )}
      </div>
    </>
  )
}

export default CoursePage
