import axios from 'axios'

export const apiClient = axios.create({
  baseURL: 'http://127.0.0.1:8000',
  timeout: 10000,
})

export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError<{ detail?: string }>(err)) {
    if (!err.response) {
      return 'Сервер недоступен. Проверьте, что FastAPI запущен'
    }
    const detail = err.response.data?.detail
    if (typeof detail === 'string') {
      return detail
    }
    return 'Ошибка сервера (' + err.response.status + ')'
  }
  return 'Неизвестная ошибка'
}
