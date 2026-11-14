import { useMutation, useQuery } from '@apollo/client/react'
import { ALL_TASKS } from '../graphql/queries'
import { COMPLETE_TASK, DELETE_TASK } from '../graphql/mutations'
import type { Task } from '../types'

function TaskList() {
  const { data, loading, error, refetch } = useQuery<{ allTasks: Task[] }>(ALL_TASKS)
  const [completeTask] = useMutation(COMPLETE_TASK)
  const [deleteTask] = useMutation(DELETE_TASK, { refetchQueries: [{ query: ALL_TASKS }] })

  if (loading) {
    return <p className="muted">Загрузка...</p>
  }

  // TODO: Сделай нормальный текст, если сервер выключен (сейчас пишет Failed to fetch)
  if (error) {
    let text = error.message
    if (text === 'Failed to fetch') {
      text = 'сервер не отвечает, проверь что он запущен'
    }
    return (
      <p className="error">
        Не удалось загрузить задачи: {text} <button onClick={() => refetch()}>повторить</button>
      </p>
    )
  }

  const tasks = data ? data.allTasks : []
  if (tasks.length === 0) {
    return <p className="muted">Задач нет</p>
  }

  return (
    <ul className="list">
      {tasks.map((task) => (
        <li key={task.id}>
          <div className="info">
            <div className={task.isCompleted ? 'done' : ''}>{task.title}</div>
            <div className="muted">
              {task.category.name}
              {task.description && ' - ' + task.description}
            </div>
          </div>
          <button onClick={() => completeTask({ variables: { id: task.id } })}>
            {task.isCompleted ? 'вернуть' : 'готово'}
          </button>
          <button onClick={() => deleteTask({ variables: { id: task.id } })}>x</button>
        </li>
      ))}
    </ul>
  )
}

export default TaskList
