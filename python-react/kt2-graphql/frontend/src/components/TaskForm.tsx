import { useState } from 'react'
import { useMutation, useQuery } from '@apollo/client/react'
import { CREATE_TASK } from '../graphql/mutations'
import { ALL_TASKS, CATEGORIES } from '../graphql/queries'
import type { Category } from '../types'

function TaskForm() {
  const [title, setTitle] = useState('')
  const [categoryId, setCategoryId] = useState(1)
  const [error, setError] = useState('')

  const { data } = useQuery<{ categories: Category[] }>(CATEGORIES)
  // после создания заново запрашиваем список, чтобы новая задача появилась
  const [createTask, { loading }] = useMutation(CREATE_TASK, {
    refetchQueries: [{ query: ALL_TASKS }],
  })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    try {
      await createTask({ variables: { title: title, categoryId: categoryId } })
      setTitle('')
      setError('')
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <>
      <form className="form" onSubmit={handleSubmit}>
        <input value={title} placeholder="название задачи" onChange={(e) => setTitle(e.target.value)} />
        <select value={categoryId} onChange={(e) => setCategoryId(Number(e.target.value))}>
          {data?.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button type="submit" disabled={loading}>
          добавить
        </button>
      </form>
      {error && <p className="error">{error}</p>}
    </>
  )
}

export default TaskForm
