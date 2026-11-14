import { apiClient } from './client'
import type { RecordItem, RecordsListResponse, User, UserToken } from './types'

export async function login(username: string, password: string): Promise<UserToken> {
  // OAuth2 ждет форму
  const res = await apiClient.post<UserToken>('/auth/login', new URLSearchParams({ username, password }))
  return res.data
}

export async function getMe(): Promise<User> {
  const res = await apiClient.get<User>('/auth/me')
  return res.data
}

export async function getMyRecords(): Promise<RecordItem[]> {
  const res = await apiClient.get<RecordsListResponse>('/records/')
  return res.data.records
}
