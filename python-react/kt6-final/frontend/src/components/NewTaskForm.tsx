import { useState } from 'react'
import { createTask, errorText } from '../api'
import { useRealtime } from '../realtime/RealtimeProvider'

function NewTaskForm() {
  const { online, saveTask } = useRealtime()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [assignee, setAssignee] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSending(true)
    setError('')
    try {
      const task = await createTask(title, description, assignee.trim() || null)
      saveTask(task)
      setTitle('')
      setDescription('')
      setAssignee('')
    } catch (err) {
      setError(errorText(err))
    }
    setSending(false)
  }

  return (
    <>
      <form className="new-task" onSubmit={handleSubmit}>
        <input className="title" value={title} placeholder="новая задача" onChange={(e) => setTitle(e.target.value)} />
        <input value={description} placeholder="описание" onChange={(e) => setDescription(e.target.value)} />
        {/* подсказки - кто сейчас онлайн */}
        <input
          value={assignee}
          placeholder="исполнитель"
          list="online-users"
          onChange={(e) => setAssignee(e.target.value)}
        />
        <datalist id="online-users">
          {online.map((u) => (
            <option key={u} value={u} />
          ))}
        </datalist>
        <button type="submit" disabled={sending}>
          добавить
        </button>
      </form>
      {error && <p className="error">{error}</p>}
    </>
  )
}

export default NewTaskForm
