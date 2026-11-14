import axios from 'axios'
import { create } from 'zustand'
import { setLogoutCallback } from '../api/client'
import { getMe, login as loginRequest } from '../api/endpoints'
import type { User } from '../api/types'
import type { RequestState } from '../types/request'

interface AuthStore {
  user: User | null
  // проверка сохраненной сессии при запуске
  authCheck: RequestState<null>
  infoMessage: string
  login: (username: string, password: string) => Promise<void>
  logout: (infoMessage?: string) => void
  checkAuth: () => Promise<void>
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  authCheck: { status: 'idle' },
  infoMessage: '',

  login: async (username, password) => {
    const tokens = await loginRequest(username, password)
    localStorage.setItem('access_token', tokens.access_token)
    localStorage.setItem('refresh_token', tokens.refresh_token)
    const user = await getMe()
    set({ user: user, infoMessage: '' })
  },

  logout: (infoMessage = '') => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    set({ user: null, infoMessage: infoMessage })
  },

  checkAuth: async () => {
    if (!localStorage.getItem('refresh_token')) {
      set({ authCheck: { status: 'success', data: null } })
      return
    }
    set({ authCheck: { status: 'loading' } })
    try {
      const user = await getMe()
      set({ user: user, authCheck: { status: 'success', data: null } })
    } catch (err) {
      if (axios.isAxiosError(err) && !err.response) {
        set({ authCheck: { status: 'error', error: 'Сервер не отвечает' } })
      } else {
        get().logout('Войдите заново')
        set({ authCheck: { status: 'success', data: null } })
      }
    }
  },
}))

setLogoutCallback(() => useAuthStore.getState().logout('Войдите заново'))
