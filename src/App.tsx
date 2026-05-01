import { useMemo, useRef, useState } from 'react'
import './App.css'
import { dueFromInputValue, dueToInputValue } from './datetimeLocal'
import type { TodoFilter } from './types'
import { useTodos } from './useTodos'

function TodoItem({
  title,
  dueAt,
  completed,
  onToggle,
  onRemove,
  onSaveTitle,
  onDueChange,
}: {
  title: string
  dueAt: number | null
  completed: boolean
  onToggle: () => void
  onRemove: () => void
  onSaveTitle: (next: string) => void
  onDueChange: (next: number | null) => void
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(title)
  const inputRef = useRef<HTMLInputElement>(null)

  const overdue =
    dueAt != null && !completed && dueAt < Date.now()

  const startEdit = () => {
    setDraft(title)
    setEditing(true)
    queueMicrotask(() => inputRef.current?.focus())
  }

  const commit = () => {
    setEditing(false)
    onSaveTitle(draft)
  }

  const cancel = () => {
    setDraft(title)
    setEditing(false)
  }

  const dueInput = (
    <input
      type="datetime-local"
      className="todo-due-input"
      value={dueToInputValue(dueAt)}
      onChange={(e) => onDueChange(dueFromInputValue(e.target.value))}
      aria-label="截止时间"
    />
  )

  if (editing) {
    return (
      <li className={`todo-item editing${overdue ? ' overdue' : ''}`}>
        <label className="todo-check">
          <input
            type="checkbox"
            checked={completed}
            onChange={onToggle}
            aria-label={completed ? '标记为未完成' : '标记为已完成'}
          />
          <span className="todo-check-ui" aria-hidden />
        </label>
        <div className="todo-body">
          <input
            ref={inputRef}
            className="todo-edit-input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commit()
              if (e.key === 'Escape') cancel()
            }}
            aria-label="编辑任务标题"
          />
          <div className="todo-due-row">{dueInput}</div>
        </div>
        <button
          type="button"
          className="todo-delete"
          onClick={onRemove}
          aria-label="删除任务"
        >
          ×
        </button>
      </li>
    )
  }

  return (
    <li className={`todo-item${completed ? ' done' : ''}${overdue ? ' overdue' : ''}`}>
      <label className="todo-check">
        <input
          type="checkbox"
          checked={completed}
          onChange={onToggle}
          aria-label={completed ? '标记为未完成' : '标记为已完成'}
        />
        <span className="todo-check-ui" aria-hidden />
      </label>
      <div className="todo-body">
        <button
          type="button"
          className="todo-title"
          onDoubleClick={startEdit}
          title="双击编辑标题"
        >
          {title}
        </button>
        <div className="todo-due-row">{dueInput}</div>
      </div>
      <button
        type="button"
        className="todo-delete"
        onClick={onRemove}
        aria-label="删除任务"
      >
        ×
      </button>
    </li>
  )
}

export default function App() {
  const { todos, add, toggle, remove, updateTitle, updateDueAt, clearCompleted } =
    useTodos()
  const [input, setInput] = useState('')
  const [newDue, setNewDue] = useState('')
  const [filter, setFilter] = useState<TodoFilter>('all')

  const filtered = useMemo(() => {
    if (filter === 'active') return todos.filter((t) => !t.completed)
    if (filter === 'completed') return todos.filter((t) => t.completed)
    return todos
  }, [todos, filter])

  const activeCount = useMemo(
    () => todos.filter((t) => !t.completed).length,
    [todos],
  )

  const hasCompleted = todos.some((t) => t.completed)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    add(input, dueFromInputValue(newDue))
    setInput('')
    setNewDue('')
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">待办清单</h1>
        <p className="app-sub">记录今天要做的事，数据保存在本机浏览器。</p>
      </header>

      <main className="card">
        <form className="composer" onSubmit={submit}>
          <div className="composer-grid">
            <div className="composer-input-wrap">
              <input
                className="composer-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="添加新任务，按 Enter 保存…"
                aria-label="新任务标题"
                maxLength={500}
              />
            </div>
            <button type="submit" className="composer-submit">
              添加
            </button>
            <div className="composer-due-block">
              <label className="composer-due-label" htmlFor="new-task-due">
                截止时间（可选）
              </label>
              <input
                id="new-task-due"
                type="datetime-local"
                className="composer-due-input"
                value={newDue}
                onChange={(e) => setNewDue(e.target.value)}
                aria-label="新任务截止时间"
              />
            </div>
          </div>
        </form>

        {filtered.length === 0 ? (
          <p className="empty">
            {todos.length === 0
              ? '还没有任务，从上方输入一条开始吧。'
              : filter === 'active'
                ? '没有进行中的任务。'
                : '没有已完成的任务。'}
          </p>
        ) : (
          <ul className="todo-list" role="list">
            {filtered.map((t) => (
              <TodoItem
                key={t.id}
                title={t.title}
                dueAt={t.dueAt}
                completed={t.completed}
                onToggle={() => toggle(t.id)}
                onRemove={() => remove(t.id)}
                onSaveTitle={(next) => updateTitle(t.id, next)}
                onDueChange={(next) => updateDueAt(t.id, next)}
              />
            ))}
          </ul>
        )}

        <footer className="toolbar">
          <span className="toolbar-count">
            还剩 <strong>{activeCount}</strong> 项
          </span>
          <div className="filters" role="group" aria-label="筛选">
            {(
              [
                ['all', '全部'],
                ['active', '进行中'],
                ['completed', '已完成'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`filter-btn${filter === key ? ' active' : ''}`}
                onClick={() => setFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>
          {hasCompleted ? (
            <button
              type="button"
              className="clear-done"
              onClick={clearCompleted}
            >
              清除已完成
            </button>
          ) : (
            <span className="toolbar-spacer" />
          )}
        </footer>
      </main>
    </div>
  )
}
