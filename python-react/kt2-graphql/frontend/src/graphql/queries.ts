import { gql } from '@apollo/client'

export const ALL_TASKS = gql`
  query AllTasks {
    allTasks {
      id
      title
      description
      isCompleted
      category {
        id
        name
        color
      }
    }
  }
`

export const CATEGORIES = gql`
  query Categories {
    categories {
      id
      name
    }
  }
`
