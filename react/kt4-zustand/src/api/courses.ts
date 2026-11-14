import { apiClient } from './client'
import type { CourseStats } from './types'

export async function fetchCoursesStats(): Promise<CourseStats[]> {
  const res = await apiClient.get<CourseStats[]>('/courses/stats')
  return res.data
}

export async function fetchCourse(id: string): Promise<CourseStats> {
  const res = await apiClient.get<CourseStats>('/courses/' + id)
  return res.data
}
