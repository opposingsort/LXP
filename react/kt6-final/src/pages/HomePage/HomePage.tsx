import { useEffect, useState } from 'react'
import type { CourseStats } from '../../api/types'
import Alert from '../../components/Alert/Alert'
import Button from '../../components/Button/Button'
import CourseCard from '../../components/CourseCard/CourseCard'
import Spinner from '../../components/Spinner/Spinner'
import { useAuthStore } from '../../store/authStore'
import { useCoursesStore } from '../../store/coursesStore'
import { useRecordsStore } from '../../store/recordsStore'
import styles from './HomePage.module.css'

function HomePage() {
  const { courses, loadCourses } = useCoursesStore()
  const user = useAuthStore((state) => state.user)
  const records = useRecordsStore((state) => state.records)
  const loadRecords = useRecordsStore((state) => state.loadRecords)
  const [searchText, setSearchText] = useState('')

  useEffect(() => {
    loadCourses()
  }, [])

  // чтобы было видно куда записан
  useEffect(() => {
    if (user && records.status === 'idle') {
      loadRecords()
    }
  }, [user])

  const search = searchText.trim().toLowerCase()
  let foundCourses: CourseStats[] = []
  if (courses.status === 'success') {
    foundCourses = courses.data.filter(
      (c) => c.title.toLowerCase().includes(search) || c.description.toLowerCase().includes(search),
    )
  }

  function alreadyJoined(courseId: string) {
    if (records.status !== 'success') return false
    return records.data.some((r) => r.course.id === courseId)
  }

  return (
    <>
      <h2>Курсы</h2>
      <input
        type="search"
        className={styles.search}
        placeholder="Поиск"
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
      />

      {(courses.status === 'idle' || courses.status === 'loading') && <Spinner />}

      {courses.status === 'error' && (
        <Alert>
          Ошибка: {courses.error}{' '}
          <Button variant="secondary" onClick={loadCourses}>
            Повторить
          </Button>
        </Alert>
      )}

      {courses.status === 'success' && foundCourses.length === 0 && <p className={styles.empty}>Ничего нет</p>}

      {courses.status === 'success' && (
        <div className={styles.grid}>
          {foundCourses.map((c) => (
            <CourseCard key={c.id} course={c} joined={alreadyJoined(c.id)} />
          ))}
        </div>
      )}
    </>
  )
}

export default HomePage
