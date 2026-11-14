import { Link } from 'react-router'
import { errorText, updateTask } from '../api'
import { useRealtime } from '../realtime/RealtimeProvider'
import { STATUSES, type Task } from '../types'

type Props = {
  task: Task
}

function TaskCard({ task }: Props) {
  const { username, saveTask } = useRealtime()
  const index = STATUSES.indexOf(task.status)

  // сдвинуть в соседнюю колонку (step = -1 или 1)
  async function move(step: number) {
    try {
      const updated = await updateTask(task.id, { status: STATUSES[index + step] })
      saveTask(updated)
    } catch (err) {
      alert(errorText(err))
    }
  }

  return (
    <div className="card">
      <Link to={'/tasks/' + task.id}>{task.title}</Link>
      <div className="card-meta">
        {task.assignee ? (
          <span className={task.assignee === username ? 'mine' : ''}>исполнитель: {task.assignee}</span>
        ) : (
          'без исполнителя'
        )}
      </div>
      <div className="card-actions">
        {index > 0 && <button onClick={() => move(-1)}>&lt;</button>}
        {index < STATUSES.length - 1 && <button onClick={() => move(1)}>&gt;</button>}
      </div>
    </div>
  )
}

export default TaskCard
