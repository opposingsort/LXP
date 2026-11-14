import { create } from 'zustand'
import { getErrorMessage } from '../api/client'
import { fetchCourse, fetchCoursesStats } from '../api/courses'
import type { CourseStats } from '../api/types'
import type { RequestState } from '../types/request'

interface CoursesStore {
  courses: RequestState<CourseStats[]>
  selectedId: string | null
  selectedCourse: RequestState<CourseStats>
  loadCourses: () => Promise<void>
  selectCourse: (id: string) => Promise<void>
}

export const useCoursesStore = create<CoursesStore>((set, get) => ({
  courses: { status: 'idle' },
  selectedId: null,
  selectedCourse: { status: 'idle' },

  loadCourses: async () => {
    set({ courses: { status: 'loading' } })
    try {
      const data = await fetchCoursesStats()
      set({ courses: { status: 'success', data: data } })
    } catch (err) {
      set({ courses: { status: 'error', error: getErrorMessage(err) } })
    }
  },

  selectCourse: async (id) => {
    set({ selectedId: id, selectedCourse: { status: 'loading' } })
    try {
      const data = await fetchCourse(id)
      if (get().selectedId === id) {
        set({ selectedCourse: { status: 'success', data: data } })
      }
    } catch (err) {
      if (get().selectedId === id) {
        set({ selectedCourse: { status: 'error', error: getErrorMessage(err) } })
      }
    }
  },
}))
