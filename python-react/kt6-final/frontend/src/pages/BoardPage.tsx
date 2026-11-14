import NewTaskForm from '../components/NewTaskForm'
import TaskCard from '../components/TaskCard'
import { useRealtime } from '../realtime/RealtimeProvider'
import { STATUSES, STATUS_NAMES } from '../types'

function BoardPage() {
  const { tasks, tasksError } = useRealtime()

  return (
    <>
      <h2>Доска задач</h2>
      <NewTaskForm />

      {tasksError && <p className="error">Не удалось загрузить задачи: {tasksError}</p>}
      {!tasks && !tasksError && <p className="muted">Загрузка...</p>}

      {tasks && (
        <div className="columns">
          {STATUSES.map((status) => {
            const list = tasks.filter((t) => t.status === status)
            return (
              <section key={status} className="column">
                <h3>
                  {STATUS_NAMES[status]} ({list.length})
                </h3>
                {list.map((t) => (
                  <TaskCard key={t.id} task={t} />
                ))}
              </section>
            )
          })}
        </div>
      )}
    </>
  )
}

export default BoardPage
