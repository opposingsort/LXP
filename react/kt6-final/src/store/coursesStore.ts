import { create } from 'zustand'
import { errorText } from '../api/client'
import { getCourses } from '../api/endpoints'
import type { CourseStats } from '../api/types'
import type { RequestState } from '../types/request'

interface CoursesStore {
  courses: RequestState<CourseStats[]>
  loadCourses: () => Promise<void>
}

export const useCoursesStore = create<CoursesStore>((set) => ({
  courses: { status: 'idle' },

  loadCourses: async () => {
    set({ courses: { status: 'loading' } })
    try {
      const data = await getCourses()
      set({ courses: { status: 'success', data: data } })
    } catch (err) {
      set({ courses: { status: 'error', error: errorText(err) } })
    }
  },
}))
