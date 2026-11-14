import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import type { UserToken } from './types'

const baseURL = 'http://127.0.0.1:8000'

export const apiClient = axios.create({ baseURL: baseURL, timeout: 10000 })

// колбэки из store
let onRefresh = () => {}
let onExpired = () => {}

export function setSessionCallbacks(refreshed: () => void, expired: () => void) {
  onRefresh = refreshed
  onExpired = expired
}

// токен в каждый запрос
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) {
    config.headers.Authorization = 'Bearer ' + token
  }
  return config
})

export async function refreshTokens() {
  const refreshToken = localStorage.getItem('refresh_token')
  if (!refreshToken) {
    throw new Error('Нет refresh токена')
  }
  // без интерцептора
  const res = await axios.post<UserToken>(baseURL + '/auth/refresh', { refresh_token: refreshToken })
  localStorage.setItem('access_token', res.data.access_token)
  localStorage.setItem('refresh_token', res.data.refresh_token)
  onRefresh()
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    // retried - пометка, что запрос уже повторяли
    const request = error.config as (InternalAxiosRequestConfig & { retried?: boolean }) | undefined

    // повтор только один раз
    if (error.response?.status !== 401 || !request || request.retried || request.url === '/auth/login') {
      throw error
    }
    request.retried = true

    try {
      await refreshTokens()
    } catch (refreshError) {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      onExpired()
      throw refreshError
    }

    request.headers.Authorization = 'Bearer ' + localStorage.getItem('access_token')
    return apiClient(request)
  },
)

export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError<{ detail?: string | { msg: string }[] }>(err)) {
    if (!err.response) {
      return 'Сервер недоступен. Проверьте, что FastAPI запущен'
    }
    const detail = err.response.data?.detail
    if (typeof detail === 'string') {
      return detail
    }
    // ошибки валидации приходят списком
    if (Array.isArray(detail)) {
      return detail.map((d) => d.msg).join('; ')
    }
    return 'Ошибка сервера (' + err.response.status + ')'
  }
  if (err instanceof Error) {
    return err.message
  }
  return 'Неизвестная ошибка'
}
