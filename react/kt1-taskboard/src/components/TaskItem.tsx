import type { CSSProperties } from 'react'
import type { Task } from '../types'

type Props = {
  task: Task
  onToggle: (id: number) => void
}

function TaskItem({ task, onToggle }: Props) {

  const itemStyle:CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "8px 10px",
    borderBottom: "1px solid #333",
  }

  const itemSpanStyle:CSSProperties = {
    flex: 1,
    cursor: "pointer",
  }

  const buttonStyle:CSSProperties = {
    borderRadius:"10x",
  }

  return (
    <li style={itemStyle}>
      <span style={itemSpanStyle} className={task.isCompleted ? 'done' : ''} onClick={() => onToggle(task.id)}>
        {task.title}
      </span>
      <button style={buttonStyle} onClick={() => onToggle(task.id)}>{task.isCompleted ? 'вернуть' : 'готово'}</button>
    </li>
  )
}

export default TaskItem
