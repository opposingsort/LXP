import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { addComment, deleteTask, getComments, errorText, updateTask } from '../api'
import { useRealtime } from '../realtime/RealtimeProvider'
import { STATUSES, STATUS_NAMES, type Comment, type TaskStatus } from '../types'

function TaskPage() {
  const params = useParams()
  const id = Number(params.taskId)
  const navigate = useNavigate()
  const { tasks, online, saveTask, removeTask, lastEvent } = useRealtime()

  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [commentText, setCommentText] = useState('')
  const [assignee, setAssignee] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    getComments(id)
      .then((data) => setComments(data))
      .catch(() => setComments([]))
      .finally(() => setLoading(false))
  }, [id])

  // TODO: Сделай новые комментарии из событий websocket
  useEffect(() => {
    if (lastEvent && lastEvent.type === 'comment_added' && lastEvent.comment.task_id === id) {
      pushComment(lastEvent.comment)
    }
  }, [lastEvent])

  // свой комментарий приходит и в ответе, и по сокету - не добавляем дважды
  function pushComment(comment: Comment) {
    setComments((old) => (old.some((c) => c.id === comment.id) ? old : [...old, comment]))
  }

  if (!tasks) {
    return <p className="muted">Загрузка...</p>
  }

  const task = tasks.find((t) => t.id === id)
  if (!task) {
    return (
      <>
        <p>Задача не найдена или была удалена.</p>
        <Link to="/">к доске</Link>
      </>
    )
  }

  async function changeStatus(status: TaskStatus) {
    setError('')
    try {
      saveTask(await updateTask(id, { status: status }))
    } catch (err) {
      setError(errorText(err))
    }
  }

  async function changeAssignee() {
    setError('')
    try {
      saveTask(await updateTask(id, { assignee: assignee.trim() || null }))
      setAssignee('')
    } catch (err) {
      setError(errorText(err))
    }
  }

  async function handleDelete() {
    if (!confirm('Удалить задачу?')) return
    setError('')
    try {
      await deleteTask(id)
      removeTask(id)
      navigate('/')
    } catch (err) {
      setError(errorText(err))
    }
  }

  async function sendComment(e: React.FormEvent) {
    e.preventDefault()
    if (!commentText.trim()) return
    setError('')
    try {
      const comment = await addComment(id, commentText)
      pushComment(comment)
      setCommentText('')
    } catch (err) {
      setError(errorText(err))
    }
  }

  return (
    <>
      <Link to="/">Назад к доске</Link>
      <h2>{task.title}</h2>
      {task.description && <p>{task.description}</p>}
      <p className="muted">
        автор: {task.author}, создана {new Date(task.created_at).toLocaleString('ru-RU')}
      </p>

      <div className="row">
        <span>статус:</span>
        <select value={task.status} onChange={(e) => changeStatus(e.target.value as TaskStatus)}>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_NAMES[s]}
            </option>
          ))}
        </select>
      </div>

      <div className="row">
        <span>исполнитель: {task.assignee || 'нет'}</span>
        <input
          value={assignee}
          placeholder="новый исполнитель"
          list="task-online-users"
          onChange={(e) => setAssignee(e.target.value)}
        />
        <datalist id="task-online-users">
          {online.map((u) => (
            <option key={u} value={u} />
          ))}
        </datalist>
        <button onClick={changeAssignee}>назначить</button>
        <button className="danger" onClick={handleDelete}>
          удалить задачу
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      <h3>Комментарии</h3>
      <div className="comments">
        {loading && <p className="muted">Загрузка...</p>}
        {!loading && comments.length === 0 && <p className="muted">Пока нет комментариев</p>}
        {comments.map((c) => (
          <p key={c.id}>
            <b>{c.author}:</b> {c.text} <span className="muted">{new Date(c.created_at).toLocaleTimeString('ru-RU')}</span>
          </p>
        ))}
        <form className="row" onSubmit={sendComment}>
          <input value={commentText} placeholder="комментарий" onChange={(e) => setCommentText(e.target.value)} />
          <button type="submit">отправить</button>
        </form>
      </div>
    </>
  )
}

export default TaskPage
