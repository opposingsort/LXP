import { useState, type CSSProperties } from 'react'
import type { Task } from './types'
import { colors } from './theme'
import TaskBoard from './components/TaskBoard'

const startTasks: Task[] = [
  { id: 1, title: 'Сделать дз по React', isCompleted: true },
  { id: 2, title: 'Прочитать про useEffect', isCompleted: false },
  { id: 3, title: 'Купить молоко', isCompleted: false },
]

function App() {
  const appStyle:CSSProperties = {
    maxWidth: "500px",
    margin:" 0 auto",
    padding: "20px", 
  }

  const footerStyle:CSSProperties = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "12px",
    color: colors.MainText,
  }

  const formStyle:CSSProperties = {
    display: "flex",
    gap: "6px",
    marginBottom: "12px",
  }

  const formInputStyle:CSSProperties = {
    flex: 1,
    background: "#2a2a2a",
  }

  const [tasks, setTasks] = useState<Task[]>(startTasks)
  const [title, setTitle] = useState('')

  function toggleTask(id: number) {
    setTasks(
      tasks.map((t) => {
        if (t.id === id) {
          return { ...t, isCompleted: !t.isCompleted }
        }
        return t
      }),
    )
  }

  function addTask(e: React.FormEvent) {
    e.preventDefault()
    if (title.trim() === '') return
    setTasks([...tasks, { id: Date.now(), title: title.trim(), isCompleted: false }])
    setTitle('')
  }

  const doneCount = tasks.filter((t) => t.isCompleted).length

  return (
    <div style={appStyle}>
      <h2>Задачи</h2>

      <form style={formStyle} onSubmit={addTask}>
        <input style={formInputStyle} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="новая задача" />
        <button type="submit">добавить</button>
      </form>

      <TaskBoard tasks={tasks} onToggle={toggleTask} />

      <div style={footerStyle}>
        <span>
          выполнено {doneCount} из {tasks.length}
        </span>
        <button onClick={() => setTasks([])}>очистить</button>
      </div>
    </div>
  )
}

export default App
