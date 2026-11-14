import axios from 'axios'

export type UploadedImage = {
  id: string
  filename: string
  width: number
  height: number
  original_url: string
  thumbnail_url: string
}

export const api = axios.create({
  baseURL: 'http://localhost:8000',
})

export function uploadImage(file: File, onProgress: (percent: number) => void) {
  const formData = new FormData()
  formData.append('file', file)

  return api.post<UploadedImage>('/images/upload', formData, {
    onUploadProgress: (e) => {
      if (e.total) {
        onProgress(Math.round((e.loaded / e.total) * 100))
      }
    },
  })
}

// достаем нормальный текст ошибки из ответа fastapi ({ detail: '...' })
export function errorText(err: any) {
  if (!err.response) {
    return 'Сервер недоступен'
  }
  if (err.response.data && err.response.data.detail) {
    return err.response.data.detail
  }
  return 'Ошибка ' + err.response.status
}
