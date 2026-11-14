import { create } from 'zustand'
import { errorText } from '../api/client'
import { createRecord, deleteRecord, getMyRecords } from '../api/endpoints'
import type { RecordItem } from '../api/types'
import type { RequestState } from '../types/request'
import { useAuthStore } from './authStore'

interface RecordsStore {
  records: RequestState<RecordItem[]>
  loadRecords: () => Promise<void>
  joinCourse: (courseId: string) => Promise<void>
  cancelRecord: (id: number) => Promise<void>
}

export const useRecordsStore = create<RecordsStore>((set, get) => ({
  records: { status: 'idle' },

  loadRecords: async () => {
    set({ records: { status: 'loading' } })
    try {
      const data = await getMyRecords()
      set({ records: { status: 'success', data: data } })
    } catch (err) {
      set({ records: { status: 'error', error: errorText(err) } })
    }
  },

  joinCourse: async (courseId) => {
    const record = await createRecord(courseId)
    const records = get().records
    if (records.status === 'success') {
      set({ records: { status: 'success', data: [...records.data, record] } })
    }
  },

  cancelRecord: async (id) => {
    await deleteRecord(id)
    const records = get().records
    if (records.status === 'success') {
      set({ records: { status: 'success', data: records.data.filter((r) => r.id !== id) } })
    }
  },
}))

useAuthStore.subscribe((state, prev) => {
  if (prev.user && !state.user) {
    useRecordsStore.setState({ records: { status: 'idle' } })
  }
})
