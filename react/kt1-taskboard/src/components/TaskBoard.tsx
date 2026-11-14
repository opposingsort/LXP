import type { CSSProperties } from 'react'
import type { Task } from '../types'
import { colors } from '../theme'
import TaskItem from './TaskItem'

type Props = {
  tasks: Task[]
  onToggle: (id: number) => void
}

function TaskBoard({ tasks, onToggle }: Props) {
  const emptyStyle:CSSProperties = {
    color:colors.MainText
  }

  const listStyle:CSSProperties = {
    margin: 0,
    padding: 0,
    listStyle: "none",
    border: "1px solid #333",
  }

  if (tasks.length === 0) {
    return <p style={emptyStyle}>Задач нет</p>
  }

  return (
    <ul style={listStyle}>
      {tasks.map((task) => (
        <TaskItem key={task.id} task={task} onToggle={onToggle} />
      ))}
    </ul>
  )
}

export default TaskBoard
