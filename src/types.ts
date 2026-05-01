export type Todo = {
  id: string
  title: string
  completed: boolean
  createdAt: number
  /** 截止时间，UTC 毫秒时间戳；未设置时为 `null` */
  dueAt: number | null
}

export type TodoFilter = 'all' | 'active' | 'completed'
