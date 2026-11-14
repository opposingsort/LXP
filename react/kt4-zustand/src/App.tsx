import { useEffect, type CSSProperties } from 'react'
import CourseDetails from './components/CourseDetails'
import CoursesList from './components/CoursesList'
import { useCoursesStore } from './store/coursesStore'

function App() {
  const loadCourses = useCoursesStore((state) => state.loadCourses)
  const selectCourse = useCoursesStore((state) => state.selectCourse)
  const loading = useCoursesStore((state) => state.courses.status === 'loading')

  useEffect(() => {
    loadCourses()
  }, [])

  const appStyle:CSSProperties = {
    maxWidth: "800px",
    margin: "0 auto",
    padding: "20px",
  }

  const toolbarStyle:CSSProperties = {
    display: "flex",
    gap: "8px",
    marginBottom: "12px",
  }

  const columnsStyle:CSSProperties = {
    display: "flex",
    flexWrap: "wrap",
    gap: "16px",
    alignItems: "flex-start",
  }

  const columnStyle:CSSProperties = {
    flex: "1 1 300px",
  }

  return (
    <div style={appStyle}>
      <h2>Курсы</h2>
      <div style={toolbarStyle}>
        <button onClick={loadCourses} disabled={loading}>
          обновить
        </button>
        {/* проверка ошибки с сервера */}
        <button onClick={() => selectCourse('unknown-course')}>тест 404</button>
      </div>

      <div style={columnsStyle}>
        <div style={columnStyle}>
          <CoursesList />
        </div>
        <div style={columnStyle}>
          <CourseDetails />
        </div>
      </div>
    </div>
  )
}

export default App
