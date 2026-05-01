import { useCallback, useEffect, useState } from 'react'
import type { Todo } from './types'

const STORAGE_KEY = 'todolist-web:v1'

function load(): Todo[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter(
        (t): t is Record<string, unknown> =>
          t !== null &&
          typeof t === 'object' &&
          typeof (t as Todo).id === 'string' &&
          typeof (t as Todo).title === 'string' &&
          typeof (t as Todo).completed === 'boolean' &&
          typeof (t as Todo).createdAt === 'number',
      )
      .map((t) => {
        const raw = t.dueAt
        const dueAt =
          typeof raw === 'number' && !Number.isNaN(raw) ? raw : null
        return {
          id: t.id as string,
          title: t.title as string,
          completed: t.completed as boolean,
          createdAt: t.createdAt as number,
          dueAt,
        } satisfies Todo
      })
  } catch {
    return []
  }
}

function save(todos: Todo[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
}

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>(load)

  useEffect(() => {
    save(todos)
  }, [todos])

  const add = useCallback((title: string, dueAt: number | null) => {
    const trimmed = title.trim()
    if (!trimmed) return
    setTodos((prev) => [
      {
        id: crypto.randomUUID(),
        title: trimmed,
        completed: false,
        createdAt: Date.now(),
        dueAt,
      },
      ...prev,
    ])
  }, [])

  const toggle = useCallback((id: string) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    )
  }, [])

  const remove = useCallback((id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const updateTitle = useCallback((id: string, title: string) => {
    const trimmed = title.trim()
    if (!trimmed) {
      setTodos((prev) => prev.filter((t) => t.id !== id))
      return
    }
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, title: trimmed } : t)),
    )
  }, [])

  const updateDueAt = useCallback((id: string, dueAt: number | null) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, dueAt } : t)),
    )
  }, [])

  const clearCompleted = useCallback(() => {
    setTodos((prev) => prev.filter((t) => !t.completed))
  }, [])

  return {
    todos,
    add,
    toggle,
    remove,
    updateTitle,
    updateDueAt,
    clearCompleted,
  }
}
