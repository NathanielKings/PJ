export type Column = 'Now' | 'Soon' | 'Later'

export interface Task {
  id: string
  title: string
  column: Column
  createdAt: number
}

export const COLUMNS: Column[] = ['Now', 'Soon', 'Later']
