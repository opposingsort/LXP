import axios from 'axios'
import type { TaskStatus } from './types'

export const API_URL = 'http://localhost:8000'
export const WS_URL = 'ws://localhost:8000'

const client = axios.create({ baseURL: API_URL })

// имя в заголовке, сервер по нему понимает кто делает действие
export function setUserHeader(username: string) {
  client.defaults.headers.common['X-Username'] = encodeURIComponent(username)
}

export function errorText(err: any) {
  if (!err.response) {
    return 'Сервер недоступен'
  }
  const detail = err.response.data ? err.response.data.detail : null
  if (typeof detail === 'string') {
    return detail
  }
  // ошибка валидации fastapi приходит списком
  if (Array.isArray(detail)) {
    return detail.map((d: any) => d.msg.replace('Value error, ', '')).join(', ')
  }
  return 'Ошибка ' + err.response.status
}

export async function getTasks() {
  const res = await client.get('/tasks')
  return res.data
}

export async function createTask(title: string, description: string, assignee: string | null) {
  const res = await client.post('/tasks', { title, description, assignee })
  return res.data
}

export async function updateTask(id: number, data: { status?: TaskStatus; assignee?: string | null }) {
  const res = await client.patch('/tasks/' + id, data)
  return res.data
}

export async function deleteTask(id: number) {
  await client.delete('/tasks/' + id)
}

export async function getComments(taskId: number) {
  const res = await client.get('/tasks/' + taskId + '/comments')
  return res.data
}

export async function addComment(taskId: number, text: string) {
  const res = await client.post('/tasks/' + taskId + '/comments', { text })
  return res.data
}

export async function getActivity() {
  const res = await client.get('/activity')
  return res.data
}
