export type TaskStatus = 'todo' | 'in_progress' | 'done'

export type Task = {
  id: number
  title: string
  description: string
  status: TaskStatus
  author: string
  assignee: string | null
  created_at: string
}

export type Comment = {
  id: number
  task_id: number
  author: string
  text: string
  created_at: string
}

export type Activity = {
  id: number
  text: string
  created_at: string
}

export const STATUSES: TaskStatus[] = ['todo', 'in_progress', 'done']

export const STATUS_NAMES = {
  todo: 'К выполнению',
  in_progress: 'В работе',
  done: 'Готово',
}
