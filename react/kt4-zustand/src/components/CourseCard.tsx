import type { CSSProperties } from 'react'
import type { CourseStats } from '../api/types'
import { colors } from '../theme'

type Props = {
  course: CourseStats
  isSelected: boolean
  onSelect: (id: string) => void
}

function CourseCard({ course, isSelected, onSelect }: Props) {
  const itemStyle:CSSProperties = {
    display: "flex",
    justifyContent: "space-between",
    padding: "8px 10px",
    borderBottom: "1px solid " + colors.Border,
    cursor: "pointer",
    background: isSelected ? colors.Selected : "none",
  }

  const countStyle:CSSProperties = {
    color: colors.MainText,
  }

  return (
    <li style={itemStyle} onClick={() => onSelect(course.id)}>
      <span>{course.title}</span>
      <span style={countStyle}>заявок: {course.records_count}</span>
    </li>
  )
}

export default CourseCard
