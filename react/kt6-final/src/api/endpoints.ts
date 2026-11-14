import { api } from './client'
import type { CourseStats, RecordItem, RecordsListResponse, User, UserToken } from './types'

// авторизация

export async function login(username: string, password: string): Promise<UserToken> {
  const res = await api.post<UserToken>('/auth/login', new URLSearchParams({ username, password }))
  return res.data
}

export async function register(username: string, password: string) {
  await api.post('/auth/', { username, password })
}

export async function getMe(): Promise<User> {
  const res = await api.get<User>('/auth/me')
  return res.data
}

// курсы

export async function getCourses(): Promise<CourseStats[]> {
  const res = await api.get<CourseStats[]>('/courses/stats')
  return res.data
}

export async function getCourse(id: string): Promise<CourseStats> {
  const res = await api.get<CourseStats>('/courses/' + id)
  return res.data
}

// заявки

export async function getMyRecords(): Promise<RecordItem[]> {
  const res = await api.get<RecordsListResponse>('/records/')
  return res.data.records
}

export async function createRecord(courseId: string): Promise<RecordItem> {
  const res = await api.post<RecordItem>('/records/', { course_id: courseId })
  return res.data
}

export async function deleteRecord(id: number) {
  await api.delete('/records/' + id)
}
