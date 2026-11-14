import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import type { UserToken } from './types'

const baseURL = 'http://127.0.0.1:8000'

export const api = axios.create({ baseURL: baseURL, timeout: 10000 })

// что делать, когда сессия кончилась
let logoutCallback = () => {}

export function setLogoutCallback(fn: () => void) {
  logoutCallback = fn
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) {
    config.headers.Authorization = 'Bearer ' + token
  }
  return config
})

async function updateTokens() {
  const refreshToken = localStorage.getItem('refresh_token')
  if (!refreshToken) {
    throw new Error('нет токена')
  }
  const res = await axios.post<UserToken>(baseURL + '/auth/refresh', { refresh_token: refreshToken })
  localStorage.setItem('access_token', res.data.access_token)
  localStorage.setItem('refresh_token', res.data.refresh_token)
}

// на 401 обновляем токены и повторяем запрос
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    // retried чтобы не повторять по кругу
    const request = error.config as (InternalAxiosRequestConfig & { retried?: boolean }) | undefined
    if (error.response?.status !== 401 || !request || request.retried || request.url === '/auth/login') {
      throw error
    }
    request.retried = true

    try {
      await updateTokens()
    } catch (refreshError) {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      logoutCallback()
      throw refreshError
    }

    request.headers.Authorization = 'Bearer ' + localStorage.getItem('access_token')
    return api(request)
  },
)

export function errorText(err: unknown): string {
  if (axios.isAxiosError<{ detail?: string | { msg: string }[] }>(err)) {
    if (!err.response) {
      return 'Сервер не отвечает'
    }
    const detail = err.response.data?.detail
    if (typeof detail === 'string') {
      return detail
    }
    // ошибки валидации приходят списком
    if (Array.isArray(detail)) {
      return detail.map((d) => d.msg).join('; ')
    }
    return 'Ошибка ' + err.response.status
  }
  if (err instanceof Error) {
    return err.message
  }
  return 'Ошибка'
}
