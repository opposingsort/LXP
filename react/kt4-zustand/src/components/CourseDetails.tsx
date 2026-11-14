import type { CSSProperties } from 'react'
import { useCoursesStore } from '../store/coursesStore'
import { colors } from '../theme'
import ErrorBox from './ErrorBox'

function CourseDetails() {
  const selectedId = useCoursesStore((state) => state.selectedId)
  const course = useCoursesStore((state) => state.selectedCourse)
  const selectCourse = useCoursesStore((state) => state.selectCourse)

  const panelStyle:CSSProperties = {
    padding: "12px",
    background: colors.Panel,
    border: "1px solid " + colors.Border,
  }

  const mutedStyle:CSSProperties = {
    color: colors.MainText,
  }

  return (
    <div style={panelStyle}>
      {!selectedId && <p style={mutedStyle}>Выберите курс из списка</p>}

      {course.status === 'loading' && <p style={mutedStyle}>Загрузка...</p>}

      {course.status === 'error' && (
        <ErrorBox>
          Ошибка: {course.error} {selectedId && <button onClick={() => selectCourse(selectedId)}>повторить</button>}
        </ErrorBox>
      )}

      {course.status === 'success' && (
        <>
          <h3 style={{ marginTop: 0 }}>{course.data.title}</h3>
          <p>{course.data.description}</p>
          <p style={mutedStyle}>
            id: {course.data.id}, заявок: {course.data.records_count}
          </p>
        </>
      )}
    </div>
  )
}

export default CourseDetails
