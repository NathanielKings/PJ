import { useState, useRef, useMemo, useEffect, type DragEvent } from 'react'
import { formatTime, formatRelative } from './utils/time'
import { type Column, type Task, COLUMNS } from './utils/types'

export default function App() {
  const idRef = useRef(1)
  const headingRefs = useRef<Record<Column, HTMLHeadingElement | null>>({
    Now: null,
    Soon: null,
    Later: null,
  })
  const [tasks, setTasks] = useState<Task[]>([])
  const [input, setInput] = useState('')
  const [dragging, setDragging] = useState<string | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const [, setTick] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => setTick(t => t + 1), 30_000)
    return () => clearInterval(interval)
  }, [])

  const columnTasks = useMemo(() => {
    const grouped: Record<Column, Task[]> = { Now: [], Soon: [], Later: [] }
    for (const task of tasks) {
      grouped[task.column].push(task)
    }
    return grouped
  }, [tasks])

  function addTask() {
    const title = input.trim()
    if (!title) return
    const id = String(idRef.current++)
    setTasks(prev => [
      ...prev,
      { id, title, column: 'Now', createdAt: Date.now() },
    ])
    setInput('')
    setAnnouncement(`Task "${title}" added to Now.`)
  }

  function deleteTask(id: string) {
    const task = tasks.find(t => t.id === id)
    if (!task) return
    if (!window.confirm(`Delete "${task.title}"?`)) return
    setTasks(prev => prev.filter(t => t.id !== id))
    setAnnouncement(`Task "${task.title}" deleted.`)
    headingRefs.current[task.column]?.focus()
  }

  function handleDelete(e: React.MouseEvent<HTMLButtonElement>) {
    const id = e.currentTarget.dataset.taskId!
    deleteTask(id)
  }

  function onDragStart(e: DragEvent, id: string) {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', id)
    setDragging(id)
  }

  function onDragEnd() {
    setDragging(null)
  }

  function onDragOver(e: DragEvent) {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  function onDrop(e: DragEvent, column: Column) {
    e.preventDefault()
    const id = e.dataTransfer.getData('text/plain')
    const task = tasks.find(t => t.id === id)
    setTasks(prev =>
      prev.map(t => (t.id === id ? { ...t, column } : t)),
    )
    setDragging(null)
    if (task) setAnnouncement(`Task "${task.title}" moved to ${column}.`)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    addTask()
  }

  return (
    <div className="app">
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {announcement}
      </div>

      <header>
        <h1>Wahala Sorter</h1>
        <form className="add-bar" onSubmit={handleSubmit}>
          <label htmlFor="task-input" className="sr-only">
            New task title
          </label>
          <input
            id="task-input"
            type="text"
            required
            placeholder="What needs doing?"
            value={input}
            onChange={e => setInput(e.target.value)}
          />
          <button type="submit">Add</button>
        </form>
      </header>

      <main className="board" role="application" aria-label="Task board">
        {COLUMNS.map(col => {
          const colTasks = columnTasks[col]
          return (
            <section
              key={col}
              className={`column column-${col.toLowerCase()}`}
              role="region"
              aria-label={`${col} column`}
              aria-dropeffect="move"
              onDragOver={onDragOver}
              onDrop={e => onDrop(e, col)}
            >
              <h2
                className="column-heading"
                tabIndex={-1}
                ref={el => {
                  headingRefs.current[col] = el
                }}
              >
                {col}
              </h2>
              {colTasks.length === 0 && (
                <p className="empty-hint">Drop tasks here</p>
              )}
              <div role="list" aria-label={`Tasks in ${col}`}>
                {colTasks.map(task => (
                  <div
                    key={task.id}
                    role="listitem"
                    className={`card${dragging === task.id ? ' dragging' : ''}`}
                    aria-grabbed={dragging === task.id}
                    aria-label={`${task.title}, in ${task.column}`}
                    tabIndex={0}
                    draggable
                    onDragStart={e => onDragStart(e, task.id)}
                    onDragEnd={onDragEnd}
                  >
                    <div className="card-body">
                      <span className="card-title">{task.title}</span>
                      <select
                        className="card-move"
                        value={task.column}
                        onChange={e => {
                          const newColumn = e.target.value as Column
                          setTasks(prev =>
                            prev.map(t =>
                              t.id === task.id ? { ...t, column: newColumn } : t,
                            ),
                          )
                          setAnnouncement(
                            `Task "${task.title}" moved to ${newColumn}.`,
                          )
                        }}
                        aria-label={`Move "${task.title}" to column`}
                      >
                        {COLUMNS.map(col => (
                          <option key={col} value={col}>{col}</option>
                        ))}
                      </select>
                    </div>
                    <div className="card-footer">
                      <span
                        className="card-time"
                        tabIndex={0}
                        aria-label={`Added at ${formatTime(task.createdAt)}`}
                      >
                        {formatRelative(task.createdAt)}
                      </span>
                      <button
                        className="card-delete"
                        data-task-id={task.id}
                        onClick={handleDelete}
                        aria-label={`Delete "${task.title}"`}
                      >
                        &times;
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )
        })}
      </main>
    </div>
  )
}
