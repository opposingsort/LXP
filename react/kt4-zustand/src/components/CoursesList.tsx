import type { CSSProperties } from 'react'
import { useCoursesStore } from '../store/coursesStore'
import { colors } from '../theme'
import CourseCard from './CourseCard'
import ErrorBox from './ErrorBox'

function CoursesList() {
  const courses = useCoursesStore((state) => state.courses)
  const selectedId = useCoursesStore((state) => state.selectedId)
  const loadCourses = useCoursesStore((state) => state.loadCourses)
  const selectCourse = useCoursesStore((state) => state.selectCourse)

  const listStyle:CSSProperties = {
    margin: 0,
    padding: 0,
    listStyle: "none",
    border: "1px solid " + colors.Border,
  }

  if (courses.status === 'idle' || courses.status === 'loading') {
    return <p style={{ color: colors.MainText }}>Загрузка...</p>
  }

  if (courses.status === 'error') {
    return (
      <ErrorBox>
        Ошибка: {courses.error} <button onClick={loadCourses}>повторить</button>
      </ErrorBox>
    )
  }

  if (courses.data.length === 0) {
    return <p>Курсов нет</p>
  }

  return (
    <ul style={listStyle}>
      {courses.data.map((c) => (
        <CourseCard key={c.id} course={c} isSelected={c.id === selectedId} onSelect={selectCourse} />
      ))}
    </ul>
  )
}

export default CoursesList
