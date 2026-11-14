import { create } from 'zustand'
import { setSessionCallbacks } from '../api/client'
import { getMe, login as loginRequest } from '../api/endpoints'
import type { User } from '../api/types'

type AuthStore = {
  user: User | null
  // идет проверка сессии
  checking: boolean
  // сколько раз обновлялся токен
  refreshCount: number
  message: string
  login: (username: string, password: string) => Promise<void>
  logout: (message?: string) => void
  restoreSession: () => Promise<void>
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  checking: localStorage.getItem('refresh_token') !== null,
  refreshCount: 0,
  message: '',

  login: async (username, password) => {
    const tokens = await loginRequest(username, password)
    localStorage.setItem('access_token', tokens.access_token)
    localStorage.setItem('refresh_token', tokens.refresh_token)
    const user = await getMe()
    set({ user: user, message: '', refreshCount: 0 })
  },

  logout: (message = '') => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    set({ user: null, message: message, refreshCount: 0 })
  },

  restoreSession: async () => {
    if (!localStorage.getItem('refresh_token')) {
      set({ checking: false })
      return
    }
    try {
      const user = await getMe()
      set({ user: user })
    } catch {
      get().logout('Сессия истекла, войдите снова')
    }
    set({ checking: false })
  },
}))

setSessionCallbacks(
  () => useAuthStore.setState((state) => ({ refreshCount: state.refreshCount + 1 })),
  () => useAuthStore.getState().logout('Сессия истекла, войдите снова'),
)
