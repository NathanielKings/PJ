# Code Audit — Wahala Sorter

Here's the deal: this codebase is solid for a first draft. It runs, it's readable, and it follows a bunch of good principles. But every codebase has skeletons in its closet, and this one is no exception. Let's go hunting.

Each finding below follows the same format: **what's wrong**, **why it matters**, **how to fix it**, and the exact lines where the issue lives.

---

## Table of Findings

| # | Category | Severity | Finding |
|---|----------|----------|---------|
| 1 | Bug | High | `nextId` counter gets corrupted under React StrictMode |
| 2 | Accessibility | High | Drag-and-drop has zero keyboard support |
| 3 | Accessibility | High | Focus indicator removed without a replacement |
| 4 | Accessibility | High | Input has no `<label>` |
| 5 | Performance | Medium | Stale relative timestamps — no refresh mechanism |
| 6 | Performance | Medium | `tasks.filter()` runs three times on every render |
| 7 | Performance | Medium | Inline arrow functions create garbage on every render |
| 8 | Accessibility | Medium | Cards and columns have no ARIA drag-and-drop roles |
| 9 | Architecture | Medium | No Error Boundary — one crash takes down the whole app |
| 10 | Maintainability | Medium | Magic numbers hide intent |
| 11 | Accessibility | Low | `title` attribute is not universally accessible |
| 12 | Architecture | Low | `formatTime` and `formatRelative` live in the wrong file |
| 13 | Security | Note | React auto-escapes JSX — but don't get complacent |
| 14 | Accessibility | Low | No `aria-live` region for task changes |

---

## 1. The `nextId` Counter Corrupts Under StrictMode

**Severity:** High (correctness bug)\
**Category:** React internals / state management\
**Lines:** `src/App.tsx:29,41`

### What's wrong

We use a module-level `let` variable as an ID counter:

```tsx
// src/App.tsx:29
let nextId = 1

// src/App.tsx:39-41
setTasks(prev => [
  ...prev,
  { id: String(nextId++), title, column: 'Now', createdAt: Date.now() },
])
```

Here's the trap: React StrictMode (which we enabled in `main.tsx:7`) **double-invokes state updater functions** in development mode. It does this to catch functions that rely on being called exactly once. But our counter lives *outside* React, so the double-invocation mutates it twice:

1. `addTask()` calls `setTasks(callback)`.
2. React (in dev) runs `callback` once: `nextId` goes from `1` → `2`, creates task with id `"1"`.
3. React runs `callback` a second time (purity check): `nextId` goes from `2` → `3`, creates task with id `"2"`.
4. React **discards** the first result and uses the second. The task gets id `"2"`, but `nextId` is now `3`.
5. Id `"1"` is never used. Id `"3"` will be the next task. Your sequence is permanently broken.

The production build doesn't do this (StrictMode is dev-only), so the bug would manifest as "it works on my machine but IDs are weird in dev." Even worse — if someone writes a test with StrictMode, the counter state leaks between test cases because `let nextId` is module-scoped, not reset between renders.

### Why it matters

Broken IDs mean you can't reliably reference a task. If you ever added persistence (save to localStorage, sync to a server), you'd have gaps that cause hard-to-trace bugs. The module-level mutable state also violates React's principle that renders should be deterministic — given the same state and props, you should get the same output. A global counter makes every render potentially produce different IDs.

### The fix

Replace the mutable counter with one of:

**Option A — `useRef` (keeps the counter scoped to the component instance):**

```tsx
import { useState, useRef, type DragEvent } from 'react'

export default function App() {
  const idRef = useRef(1)
  const [tasks, setTasks] = useState<Task[]>([])

  function addTask() {
    const title = input.trim()
    if (!title) return
    const id = String(idRef.current++)
    setTasks(prev => [
      ...prev,
      { id, title, column: 'Now', createdAt: Date.now() },
    ])
    setInput('')
  }
}
```

`useRef` creates a mutable box that React leaves alone across renders, but it's scoped to the component — not the module. It resets if the component unmounts and remounts. Most importantly, the ID is computed *before* the `setTasks` call, so StrictMode's double-invocation of the updater can't corrupt it: the updater now just spreads the already-computed `id`, which is pure (same input → same output).

**Option B — `crypto.randomUUID()` (no counter at all):**

```tsx
function addTask() {
  const title = input.trim()
  if (!title) return
  setTasks(prev => [
    ...prev,
    { id: crypto.randomUUID(), title, column: 'Now', createdAt: Date.now() },
  ])
  setInput('')
}
```

`crypto.randomUUID()` is built into all modern browsers, requires no library, and generates guaranteed-unique IDs. No counter, no mutation, no StrictMode issues. The downside: IDs are long random strings (e.g. `"b7e4c3a2-1f5d-4a8b-9c2e-3f1a8d7b6e5c"`), which are harder to read in dev tools. But they're more robust.

I recommend **Option A** for this app — it's the smallest conceptual leap and fixes the StrictMode problem without introducing UUIDs.

---

## 2. Drag-and-Drop Has Zero Keyboard Support

**Severity:** High (accessibility)\
**Category:** WCAG 2.1 — Keyboard Accessible (Guideline 2.1)\
**Lines:** `src/App.tsx:50-72, 100-102, 108-114`

### What's wrong

The entire task-moving mechanism is built on HTML5 drag-and-drop events:

```tsx
// src/App.tsx:50-54
function onDragStart(e: DragEvent, id: string) {
  e.dataTransfer.effectAllowed = 'move'
  e.dataTransfer.setData('text/plain', id)
  setDragging(id)
}

// src/App.tsx:60-63
function onDragOver(e: DragEvent) {
  e.preventDefault()
  e.dataTransfer.dropEffect = 'move'
}
```

HTML5 drag-and-drop is **mouse-only**. A keyboard user, a screen reader user, someone using a switch device, or someone on a touch-only tablet trying to use an external keyboard — none of them can move tasks between columns. They can add tasks and delete them, but the app's core feature is locked behind a pointing device.

This fails WCAG Success Criterion 2.1.1 (Keyboard): *"All functionality of the content is operable through a keyboard interface."* It also fails 2.1.3 (Keyboard — No Exception): the drag operation has no keyboard equivalent.

### Why it matters

Roughly 15-20% of users rely on some form of assistive technology. Many more use keyboard shortcuts for efficiency even without a disability. If your task board doesn't work with a keyboard, you've built a tool that a significant portion of your users literally cannot use. In some jurisdictions, this is also a legal compliance issue.

### The fix

Add a keyboard-accessible alternative alongside the mouse drag-and-drop. The simplest approach is a **column selector dropdown** on each card:

```tsx
{colTasks.map(task => (
  <div key={task.id} className="card" draggable {...dragHandlers}>
    <div className="card-body">
      <span className="card-title">{task.title}</span>
      <select
        className="card-move"
        value={task.column}
        onChange={(e) => {
          const newColumn = e.target.value as Column
          setTasks(prev =>
            prev.map(t => (t.id === task.id ? { ...t, column: newColumn } : t))
          )
        }}
        aria-label={`Move "${task.title}" to column`}
      >
        {COLUMNS.map(col => (
          <option key={col} value={col}>{col}</option>
        ))}
      </select>
    </div>
    ...
  </div>
))}
```

A `<select>` dropdown is natively keyboard-accessible: Tab to focus, arrow keys to change value, Enter to confirm. Every browser and screen reader knows how to handle it. The mouse drag-and-drop stays for users who prefer it — the two mechanisms coexist.

The CSS for the dropdown:

```css
.card-move {
  font-size: 11px;
  padding: 2px 6px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--card-bg);
  color: var(--text);
  cursor: pointer;
}
```

This approach also makes the "column" label on each card interactive — it goes from purely informational to actionable. You could style the `<select>` to look like the existing `.card-column` badge so it blends in visually.

---

## 3. Focus Indicator Removed Without a Replacement

**Severity:** High (accessibility)\
**Category:** WCAG 2.1 — Focus Visible (Guideline 2.4)\
**Lines:** `src/App.css:75`

### What's wrong

```css
/* src/App.css:75 */
outline: none;
```

This line on `.add-bar input` kills the browser's default focus ring — the blue or black outline that appears when you Tab into a field. The only feedback that the input is focused is a border colour change:

```css
/* src/App.css:79-81 */
.add-bar input:focus {
  border-color: var(--text-muted);
}
```

The problem: `--text-muted` is `#948f99` (a grey-purple), while `--input-border` is `#d4d0c9` (a light warm grey). The contrast between these two colours is subtle. For a user with low vision, colour blindness, or attention difficulties, this change might be invisible. They'd Tab into the field and have no idea where their cursor is.

This fails WCAG Success Criterion 2.4.7 (Focus Visible): *"Any keyboard operable user interface has a mode of operation where the keyboard focus indicator is visible."* The criterion requires a focus indicator that meets a minimum contrast ratio of 3:1 against the unfocused state.

### Why it matters

Removing `outline` is one of the most common accessibility mistakes in web development. The default focus ring exists for a reason — browsers spent decades refining it to be visible across all backgrounds. When you remove it, you take on the responsibility of designing a replacement that's at least as visible. A subtle border colour change is almost never sufficient.

### The fix

**Option A — Keep the outline, make it pretty:**

```css
.add-bar input:focus {
  outline: 2px solid var(--text);
  outline-offset: 2px;
  border-color: var(--text-muted);
}
```

`outline-offset` pushes the ring 2px away from the element edge, creating a clean gap. The dark `--text` colour ensures high contrast.

**Option B — Use `:focus-visible` (modern approach):**

```css
.add-bar input:focus {
  outline: none;
  border-color: var(--text-muted);
}

.add-bar input:focus-visible {
  outline: 2px solid var(--text);
  outline-offset: 2px;
}
```

`:focus-visible` is the smart cousin of `:focus`. It shows the outline only when the user is navigating by keyboard, not when they click with a mouse. This gives you the best of both worlds: a clean look for mouse users, a visible outline for keyboard users.

I recommend **Option B** — it respects both design preferences and accessibility requirements.

---

## 4. Input Has No `<label>`

**Severity:** High (accessibility)\
**Category:** WCAG 2.1 — Labels or Instructions (Guideline 3.3)\
**Lines:** `src/App.tsx:83-88`

### What's wrong

```tsx
// src/App.tsx:83-88
<input
  type="text"
  placeholder="What needs doing?"
  value={input}
  onChange={e => setInput(e.target.value)}
  onKeyDown={handleKeyDown}
/>
```

There's no `<label>` element associated with this input. The only hint about what the field does is the `placeholder` attribute — and placeholder text is **not a substitute for a label**. Here's why:

1. **Placeholder disappears when you type.** The moment the user enters a character, the hint vanishes. If they forgot what the field was for, they have to delete their text to see it again.
2. **Placeholder text is typically low-contrast.** Our placeholder colour (`--text-muted`, `#948f99`) on white may not meet WCAG contrast requirements.
3. **Screen readers handle placeholder inconsistently.** Some read it, some don't. Some read it only on first focus, not on re-focus.
4. **Autofill tools and password managers look for labels**, not placeholders, to identify fields.

This fails WCAG Success Criterion 3.3.2 (Labels or Instructions): *"Labels or instructions are provided when content requires user input."*

### Why it matters

Imagine arriving at a door with no sign. You'd hesitate — is this the right room? An unlabelled input creates the same confusion. A screen reader user tabbing through the page hears "edit text" with no indication of what to type. A cognitively impaired user may not understand that the greyed-out hint text disappears when they start typing.

### The fix

Add a `<label>` and properly associate it with the input:

```tsx
<div className="add-bar">
  <label htmlFor="task-input" className="sr-only">
    New task title
  </label>
  <input
    id="task-input"
    type="text"
    placeholder="What needs doing?"
    value={input}
    onChange={e => setInput(e.target.value)}
    onKeyDown={handleKeyDown}
  />
  <button onClick={addTask}>Add</button>
</div>
```

The `htmlFor` attribute on `<label>` matches the `id` on `<input>`. This creates a programmatic association: clicking the label focuses the input, and screen readers announce the label text when the input is focused.

The `sr-only` class hides the label visually but keeps it accessible:

```css
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
```

This is the standard "screen reader only" pattern used by every major design system (Bootstrap, Tailwind, Material UI). It hides the element from sighted users while keeping it in the accessibility tree.

---

## 5. Stale Relative Timestamps — No Refresh Mechanism

**Severity:** Medium (user experience / perceived correctness)\
**Category:** React rendering model\
**Lines:** `src/App.tsx:19-27, 121-122`

### What's wrong

```tsx
// src/App.tsx:121-122
<span className="card-time" title={formatTime(task.createdAt)}>
  {formatRelative(task.createdAt)}
</span>
```

`formatRelative` calls `Date.now()` internally:

```tsx
// src/App.tsx:20-21
function formatRelative(ts: number): string {
  const diff = Date.now() - ts
```

The timestamp label shows "just now", "5m ago", "2h ago" — but it only updates when the component re-renders. And the component only re-renders when state changes (a task is added, moved, or deleted). So if you leave the page open for an hour without interacting, every task still shows its original relative time:

- "just now" → still "just now" after 10 minutes
- "5m ago" → still "5m ago" after 2 hours

The user sees stale information and may make decisions based on it ("this task was just added, I'll do it later" — but it was actually added an hour ago).

### Why it matters

This is a classic React gotcha: React re-renders on state change, not on a timer. If your UI depends on the current time, you need to tell React to re-render periodically. The stale timestamps erode trust — if one piece of information is wrong, the user starts doubting everything else.

### The fix

Add a `useEffect` with `setInterval` to periodically force a re-render:

```tsx
const [, setTick] = useState(0)

useEffect(() => {
  const interval = setInterval(() => setTick(t => t + 1), 30_000)
  return () => clearInterval(interval)
}, [])
```

Let's walk through this:

1. `useState(0)` creates a "tick" state that we never read — we only use its setter.
2. `useEffect` runs once on mount (empty dependency array `[]`).
3. `setInterval` calls `setTick(t => t + 1)` every 30 seconds.
4. Each `setTick` call triggers a re-render, which re-runs `formatRelative` with a fresh `Date.now()`.
5. The cleanup function `() => clearInterval(interval)` stops the timer when the component unmounts.

We use the updater form `t => t + 1` instead of `setTick(tick + 1)` to avoid a stale closure. The updater always receives the latest value.

Why 30 seconds? Shorter intervals (1 second) create constant re-renders and waste CPU. Our timestamp resolution is minutes ("5m ago"), so updating every 30 seconds means a newly-added task transitions from "just now" to "1m ago" within at most 30 seconds — imperceptible to the user.

Alternative: if you don't like the "dummy state" pattern, you can use `useReducer` with a `Date.now()` dispatch — same idea, slightly cleaner API.

---

## 6. `tasks.filter()` Runs Three Times on Every Render

**Severity:** Medium (performance — noticeable at scale)\
**Category:** Derived state without memoization\
**Lines:** `src/App.tsx:95-96`

### What's wrong

```tsx
// src/App.tsx:95-96
{COLUMNS.map(col => {
  const colTasks = tasks.filter(t => t.column === col)
```

Every time `App` re-renders (which happens on every keystroke in the input field, every drag event, every state change), we loop through the entire `tasks` array three times — once per column. `.filter()` is O(n) per call, so three calls is 3n iterations.

For 10 tasks? Completely fine. For 100 tasks? Still fine. For 10,000 tasks? You'd feel it — every keystroke in the input box would lag while the filter loops run.

### Why it matters

The "death by a thousand cuts" performance problem: no single operation is expensive, but the accumulated cost of running them on every render — especially renders triggered by high-frequency events like typing — can visibly degrade responsiveness. The JSX `{COLUMNS.map(col => { const colTasks = tasks.filter(...) })}` runs synchronously during render and blocks the main thread.

### The fix

Memoize the filtered results with `useMemo`:

```tsx
import { useState, useMemo, type DragEvent } from 'react'

// Inside App():
const columnTasks = useMemo(() => {
  const grouped: Record<Column, Task[]> = { Now: [], Soon: [], Later: [] }
  for (const task of tasks) {
    grouped[task.column].push(task)
  }
  return grouped
}, [tasks])
```

Then in the JSX:

```tsx
{COLUMNS.map(col => {
  const colTasks = columnTasks[col]
  return ( ... )
})}
```

`useMemo` caches the result. It only re-runs when `tasks` changes (the dependency array `[tasks]`). When the user types in the input field (which changes `input` state but not `tasks`), the memoized value is reused — zero filtering cost.

The single-pass grouping (`for` loop building a `Record<Column, Task[]>`) is also faster than three separate `.filter()` calls because it iterates the array once instead of three times.

---

## 7. Inline Arrow Functions Create Garbage Every Render

**Severity:** Medium (performance — small impact on this scale, but a bad habit)\
**Category:** React reconciliation\
**Lines:** `src/App.tsx:87, 102, 111, 113, 126`

### What's wrong

```tsx
// src/App.tsx:87
onChange={e => setInput(e.target.value)}

// src/App.tsx:102
onDrop={e => onDrop(e, col)}

// src/App.tsx:111
className={`card${dragging === task.id ? ' dragging' : ''}`}

// src/App.tsx:113
onDragStart={e => onDragStart(e, task.id)}

// src/App.tsx:126
onClick={() => deleteTask(task.id)}
```

Every one of these creates a **new function** on every render. Functions are objects in JavaScript, and `() => deleteTask(task.id)` on render N is a different object from `() => deleteTask(task.id)` on render N+1, even though they look identical.

When React reconciles the virtual DOM, it sees a new `onClick` prop on the button and thinks "this component's props changed — I need to re-render its children and update the DOM event listener." The actual content is the same, but React can't know that without comparing function bodies (which it doesn't do, because that would be even slower).

For this app with ~10 elements, the overhead is negligible. But the habit of creating inline functions in JSX props is one of the most common sources of unnecessary re-renders in larger React apps. A `<TaskCard>` sub-component receiving `onDelete={() => deleteTask(task.id)}` as a prop would re-render even if the task data hasn't changed, because the function reference changed.

### Why it matters

This is less of a "fix it now" issue and more of a "understand it now" issue. If this app grows — more tasks, sub-components, filtering, search — the inline function problem would compound. Understanding it early prevents a future performance debugging session.

### The fix

For the event handlers, use `useCallback` (but only if you extract sub-components — otherwise it's unnecessary overhead):

```tsx
const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
  setInput(e.target.value)
}, [])

const handleDrop = useCallback((e: DragEvent, col: Column) => {
  e.preventDefault()
  const id = e.dataTransfer.getData('text/plain')
  setTasks(prev => prev.map(t => (t.id === id ? { ...t, column: col } : t)))
  setDragging(null)
}, [])
```

For the per-task handlers that need `task.id`, use **data attributes** to avoid closure capture:

```tsx
// Store the id on the DOM element instead of in a closure
onClick={handleDelete}
data-id={task.id}

// In the handler:
function handleDelete(e: React.MouseEvent<HTMLButtonElement>) {
  const id = e.currentTarget.dataset.id!
  setTasks(prev => prev.filter(t => t.id !== id))
}
```

The `data-id` attribute puts the ID on the DOM element itself. The handler reads it from `e.currentTarget.dataset`. Now the same function reference is reused for every delete button — no closures, no new functions per render.

However, for this size of app, none of this is strictly necessary. The inline functions are fine. Just know that if you ever extract `<TaskCard>` as a separate component wrapped in `React.memo`, these inline functions would break the memoization.

---

## 8. Cards and Columns Have No ARIA Drag-and-Drop Roles

**Severity:** Medium (accessibility)\
**Category:** ARIA — Rich Internet Applications\
**Lines:** `src/App.tsx:98-103, 109-114`

### What's wrong

```tsx
// src/App.tsx:109-115 (card)
<div
  key={task.id}
  className={`card${dragging === task.id ? ' dragging' : ''}`}
  draggable
  onDragStart={e => onDragStart(e, task.id)}
  onDragEnd={onDragEnd}
>
```

```tsx
// src/App.tsx:98-103 (column)
<section
  key={col}
  className={`column column-${col.toLowerCase()}`}
  onDragOver={onDragOver}
  onDrop={e => onDrop(e, col)}
>
```

A screen reader encountering this markup has no idea that:
- Cards can be dragged
- Columns can receive dropped items
- Dragging a card to a different column changes its state

A `<div>` with `draggable` is just a `div` to a screen reader. A `<section>` with `onDrop` is just a section. The drag-and-drop semantics are invisible in the accessibility tree.

### Why it matters

Screen reader users get a fundamentally different experience of the app. They can see the task and its column label, but they have no way to understand that the task *can be moved* or *how* to move it. The core interaction model is hidden from them.

### The fix

Add ARIA attributes that describe the drag-and-drop semantics:

**For the board (outer container):**

```tsx
<main className="board" role="application" aria-label="Task board">
```

**For each column:**

```tsx
<section
  key={col}
  className={`column column-${col.toLowerCase()}`}
  role="region"
  aria-label={`${col} column`}
  aria-dropeffect="move"
  onDragOver={onDragOver}
  onDrop={e => onDrop(e, col)}
>
```

| Attribute | What it means |
|-----------|---------------|
| `role="region"` | "This is a distinct area of the page." |
| `aria-label="${col} column"` | "This region is called 'Now column'." |
| `aria-dropeffect="move"` | "Items dragged here will be moved, not copied or linked." |

**For each card:**

```tsx
<div
  key={task.id}
  role="listitem"
  aria-grabbed={dragging === task.id}
  aria-label={`${task.title}, in ${task.column}`}
  tabIndex={0}
  draggable
  onDragStart={e => onDragStart(e, task.id)}
  onDragEnd={onDragEnd}
>
```

| Attribute | What it means |
|-----------|---------------|
| `role="listitem"` | "This is an item in a list." |
| `aria-grabbed` | "This item is currently being dragged" (true) or "it's not" (false). |
| `aria-label` | Concise description including title and current column. |
| `tabIndex={0}` | Makes the card focusable via keyboard (Tab key). |

**For the column's list of cards, wrap them in a container:**

```tsx
<div role="list" aria-label={`Tasks in ${col}`}>
  {colTasks.map(task => ( ... ))}
</div>
```

These roles are defined in the WAI-ARIA Authoring Practices for [Keyboard Navigation Between Components (aria-grabbed)](https://www.w3.org/TR/wai-aria-practices/#drag-and-drop). Combined with the keyboard-accessible column selector from Finding #2, this gives screen reader users both awareness of the drag-and-drop feature and an alternative way to use it.

---

## 9. No Error Boundary — One Crash Takes Down Everything

**Severity:** Medium (resilience)\
**Category:** React error handling\
**Lines:** `src/main.tsx:6-9`

### What's wrong

```tsx
// src/main.tsx:6-9
createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

If any part of `App` throws an unhandled error during rendering — say, a malformed timestamp, a null reference from a refactor, or a third-party library bug — the entire React tree unmounts. The user sees a blank white page. No error message, no recovery path, no "sorry, something went wrong." Just nothing.

React 16+ has a feature called **Error Boundaries** specifically to handle this. But we're not using one.

### Why it matters

In development, React's error overlay catches this and shows a stack trace. In production, there's nothing. A user hits a rare edge case (maybe a task title with an emoji that a regex can't handle in a future feature) and the app vanishes. They don't know what happened, they don't know how to recover, and they'll probably just close the tab.

### The fix

Create an Error Boundary component:

```tsx
// src/ErrorBoundary.tsx
import { Component, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <h2>Something went wrong</h2>
          <p>{this.state.error?.message}</p>
          <button onClick={() => this.setState({ hasError: false, error: null })}>
            Try again
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
```

Then wrap `App` in it:

```tsx
// src/main.tsx
import { ErrorBoundary } from './ErrorBoundary'

createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
```

Note: Error Boundaries must be class components — there's no hook equivalent yet in React 19. The `getDerivedStateFromError` static method catches render errors and updates state. The `render` method then shows the fallback UI. The "Try again" button resets the error state, causing a re-render attempt.

Error Boundaries don't catch errors in event handlers — but those should be handled with try/catch inside the handler itself. They *do* catch errors during rendering, in lifecycle methods, and in constructors of child components.

---

## 10. Magic Numbers Hide Intent

**Severity:** Medium (maintainability)\
**Category:** Clean Code / Readability\
**Lines:** `src/App.tsx:21`, `src/App.css:246`

### What's wrong

```tsx
// src/App.tsx:21
const mins = Math.floor(diff / 60000)
```

`60000` is the number of milliseconds in one minute. But when you read this line six months from now, that won't be obvious. You'll have to pause and think: "Is this 60 seconds × 1000 milliseconds? Or is it some arbitrary threshold?"

```css
/* src/App.css:246 */
@media (max-width: 700px) {
```

`700px` is the breakpoint where the layout switches from three columns to one. But why 700? Is it the exact width where three columns become too narrow? Did we calculate it from the card width + gaps + padding? Or did we just pick a round number? Another developer reading this has no idea whether changing it to 600 or 800 would break anything.

### Why it matters

Magic numbers are one of the most common sources of "I don't want to touch this code" syndrome. When numbers have no name, their purpose is invisible. A new developer adding a feature near the breakpoint might change 700 to 768 (a standard tablet breakpoint) and accidentally break the layout because the number was carefully chosen for this specific design, not as a generic tablet threshold.

### The fix

Name the numbers:

```tsx
// At the top of the file, or in a separate constants file
const MS_PER_MINUTE = 60_000
const MS_PER_HOUR = 60 * MS_PER_MINUTE
const MS_PER_DAY = 24 * MS_PER_HOUR

function formatRelative(ts: number): string {
  const diff = Date.now() - ts
  const mins = Math.floor(diff / MS_PER_MINUTE)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}
```

`MS_PER_MINUTE` is self-documenting. The underscore separators (`60_000`) are a JavaScript feature that makes large numbers readable — `60_000` is obviously 60 thousand, while `60000` requires counting zeros.

For the CSS breakpoint:

```css
:root {
  /* ... other variables ... */
  --breakpoint-stack: 700px;
}

@media (max-width: var(--breakpoint-stack)) {
```

> **Note:** CSS custom properties don't work inside media query values in all browsers yet (as of 2026, support is growing but not universal). If your target browsers don't support it, keep the fixed value but add a comment:

```css
/* Three columns become too narrow below ~700px (min card width + gaps) */
@media (max-width: 700px) {
```

A one-line comment explaining *why* 700 is the threshold prevents future developers from blindly changing it.

---

## 11. `title` Attribute Is Not Universally Accessible

**Severity:** Low (accessibility)\
**Category:** Inclusive design\
**Lines:** `src/App.tsx:121`

### What's wrong

```tsx
// src/App.tsx:121
<span className="card-time" title={formatTime(task.createdAt)}>
  {formatRelative(task.createdAt)}
</span>
```

The `title` attribute shows a tooltip on mouse hover with the exact time ("02:30 PM"). But:

- **Keyboard users** can't hover — they never see it.
- **Touch users** have no "hover" — long-press sometimes triggers it, but inconsistently.
- **Screen readers** may or may not announce `title` attributes depending on the element, the screen reader, and the user's verbosity settings. It's unreliable.
- **Low-vision users** using zoom or magnification may not notice a tooltip appearing at the cursor position, especially if it appears far from the text they're reading.

So the exact timestamp — which is arguably more useful than the relative one ("2h ago" doesn't tell you *when*, just *how long*) — is hidden from a large portion of users.

### Why it matters

The `title` attribute has been in HTML since the 1990s, but it's one of the most misused features. It was designed for `<frame>` and `<iframe>` titles, not for universal tooltips. Relying on it for important information means some users simply never get that information.

### The fix

Make the timestamp more explicit. Instead of a tooltip, show a clearer format:

```tsx
<span className="card-time">
  <span aria-hidden="true">{formatRelative(task.createdAt)}</span>
  <span className="sr-only">
    Added at {formatTime(task.createdAt)}
  </span>
</span>
```

What's happening here:

- `aria-hidden="true"` on the visible label tells screen readers to skip it — we'll provide better text.
- The `.sr-only` span provides the full information for screen readers: "Added at 02:30 PM."
- Sighted users still see "2h ago" (unchanged).
- Keyboard and touch users still see "2h ago" — they don't get the exact time, but they didn't before either, and the relative time is usually sufficient for sighted users.

For a more complete solution, make the timestamp itself interactive:

```tsx
<span
  className="card-time"
  tabIndex={0}
  aria-label={`Added at ${formatTime(task.createdAt)}`}
>
  {formatRelative(task.createdAt)}
</span>
```

`tabIndex={0}` makes it focusable. `aria-label` ensures screen readers announce the exact time. Sighted users still see "2h ago" — they can hover or focus to see the tooltip.

---

## 12. `formatTime` and `formatRelative` Live in the Wrong File

**Severity:** Low (architecture / Single Responsibility)\
**Category:** File organisation\
**Lines:** `src/App.tsx:14-27`

### What's wrong

```tsx
// src/App.tsx:14-27
function formatTime(ts: number): string {
  const d = new Date(ts)
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function formatRelative(ts: number): string {
  const diff = Date.now() - ts
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}
```

These are **pure utility functions** — they take an input and return an output. They have no dependency on React, no dependency on component state, no dependency on JSX. Yet they live in `App.tsx`, the component file. Right now `App.tsx` is 140 lines — half of which are component logic and half utilities/types.

### Why it matters

This is a mild violation of **Single Responsibility**: `App.tsx` has two jobs — "render the task board" and "format timestamps." When you want to change the timestamp format (say, from "5m ago" to "5 minutes ago"), you open the component file. When you want to add a new board feature, you also open the component file. The file's responsibilities are starting to blur.

At 140 lines it's still manageable, but if this app grows (task editing, comments, due dates), the component will balloon. Separating concerns early prevents the "I'll refactor it later" trap — because "later" never comes.

### The fix

Extract the utilities into their own file:

```tsx
// src/utils/time.ts
export const MS_PER_MINUTE = 60_000
export const MS_PER_HOUR = 60 * MS_PER_MINUTE
export const MS_PER_DAY = 24 * MS_PER_HOUR

export function formatTime(ts: number): string {
  const d = new Date(ts)
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export function formatRelative(ts: number): string {
  const diff = Date.now() - ts
  const mins = Math.floor(diff / MS_PER_MINUTE)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}
```

```tsx
// src/utils/types.ts
export type Column = 'Now' | 'Soon' | 'Later'

export interface Task {
  id: string
  title: string
  column: Column
  createdAt: number
}

export const COLUMNS: Column[] = ['Now', 'Soon', 'Later']
```

Then `App.tsx` imports them:

```tsx
import { formatTime, formatRelative } from './utils/time'
import { COLUMNS, type Column, type Task } from './utils/types'
```

Now:
- `App.tsx` is about 30% shorter and focused purely on the component.
- The time utilities are reusable — if you ever add a task detail view or a notification system, you don't need to copy-paste `formatRelative`.
- The types are importable by tests without pulling in React.
- Unit tests for `formatRelative` don't need to mount a React component — they just call the function.

---

## 13. XSS Prevention — React Auto-Escapes (But Don't Get Complacent)

**Severity:** Note (not a vulnerability, but important context)\
**Category:** Security awareness\
**Lines:** `src/App.tsx:117`

### What's right (and why you should understand it)

```tsx
// src/App.tsx:117
<span className="card-title">{task.title}</span>
```

A user types `<img src=x onerror=alert('hacked')>` as a task title. What happens?

**Nothing.** React auto-escapes all JSX text content. The string is rendered as literal text: you see `<img src=x onerror=alert('hacked')>` on the screen, not an executed script. This is one of React's strongest security features — you get XSS protection by default, without thinking about it.

### What could go wrong

If someone later adds a feature that renders task content using `dangerouslySetInnerHTML`:

```tsx
// DON'T DO THIS
<div dangerouslySetInnerHTML={{ __html: task.title }} />
```

Or if the app grows to include markdown rendering, rich text editing, or user-generated HTML:

```tsx
// RISKY — depends on the sanitizer
<div>{markdownToHtml(task.description)}</div>
```

Or if the app starts using `innerHTML` imperatively:

```tsx
// DON'T DO THIS
document.getElementById('task-preview')!.innerHTML = task.title
```

These would bypass React's escaping and open an XSS vector. A malicious task title could execute arbitrary JavaScript in another user's browser (if the app ever gained multi-user features or was embedded in a shared context).

### The awareness

The fix isn't code — it's awareness. Every team member should know:

1. **React JSX text content is safe.** `{variable}` in JSX is always escaped.
2. **`dangerouslySetInnerHTML` is dangerous.** The name is a warning for a reason. Only use it with a trusted sanitizer like DOMPurify.
3. **`innerHTML`, `insertAdjacentHTML`, `document.write` are dangerous.** Prefer `textContent` or React's built-in rendering.
4. **Sanitize on the way in, not on the way out.** If you ever add a backend, strip or encode HTML tags before storing them. Don't trust the client to render them safely.

Add a lint rule to enforce this:

```json
// .eslintrc.json (if ESLint is added later)
{
  "rules": {
    "react/no-danger": "error",
    "no-unsanitized/method": "error"
  }
}
```

---

## 14. No `aria-live` Region for Task Changes

**Severity:** Low (accessibility)\
**Category:** Dynamic content announcements\
**Lines:** `src/App.tsx:36-44, 46-48, 65-72`

### What's wrong

When a task is added, deleted, or moved, the change is purely visual. A screen reader user has no way of knowing that anything happened unless they manually navigate to the affected area and check. If they add a task and it silently appears in the Now column, they might press "Add" twice because they didn't get confirmation — creating duplicate tasks.

### Why it matters

Dynamic content changes are one of the hardest things to make accessible. Sighted users notice changes in their peripheral vision — the board updates and they see it. Screen reader users process content linearly and only "see" what's currently being read. Changes outside their current focus point are invisible.

### The fix

Add a live region that announces changes:

```tsx
// In the JSX, somewhere near the top of the component:
<div
  role="status"
  aria-live="polite"
  aria-atomic="true"
  className="sr-only"
>
  {announcement}
</div>
```

Then add an `announcement` state and update it in every mutation:

```tsx
const [announcement, setAnnouncement] = useState('')

function addTask() {
  const title = input.trim()
  if (!title) return
  setTasks(prev => [
    ...prev,
    { id: String(idRef.current++), title, column: 'Now', createdAt: Date.now() },
  ])
  setInput('')
  setAnnouncement(`Task "${title}" added to Now.`)
}

function deleteTask(id: string) {
  const task = tasks.find(t => t.id === id)
  setTasks(prev => prev.filter(t => t.id !== id))
  if (task) setAnnouncement(`Task "${task.title}" deleted.`)
}

function onDrop(e: DragEvent, column: Column) {
  e.preventDefault()
  const id = e.dataTransfer.getData('text/plain')
  const task = tasks.find(t => t.id === id)
  setTasks(prev => prev.map(t => (t.id === id ? { ...t, column } : t)))
  setDragging(null)
  if (task) setAnnouncement(`Task "${task.title}" moved to ${column}.`)
}
```

| Attribute | What it means |
|-----------|---------------|
| `role="status"` | "This region contains status messages." |
| `aria-live="polite"` | "Announce changes at the next natural pause — don't interrupt." |
| `aria-atomic="true"` | "Read the entire content, not just what changed." |
| `className="sr-only"` | Visually hidden but in the accessibility tree. |

Screen readers will now automatically announce: "Task 'buy milk' added to Now" when the user presses Add, "Task 'buy milk' deleted" when they press ×, and "Task 'buy milk' moved to Later" when they drop it. No extra navigation needed.

---

## Summary of Recommended Fixes

| Priority | Finding | Action |
|----------|---------|--------|
| Fix now | #1: `nextId` corruption | Replace `let nextId` with `useRef(1)` |
| Fix now | #2: No keyboard drag | Add `<select>` column picker on each card |
| Fix now | #3: Missing focus indicator | Use `:focus-visible` with visible outline |
| Fix now | #4: Input has no label | Add `<label htmlFor="task-input">` |
| Fix soon | #5: Stale timestamps | Add 30s `setInterval` tick |
| Fix soon | #6: Repeated filter calls | `useMemo` with single-pass grouping |
| Be aware | #7: Inline function creation | Not urgent; use data-attributes if extracting sub-components |
| Fix soon | #8: No ARIA drag roles | Add `aria-grabbed`, `aria-dropeffect`, roles |
| Fix soon | #9: No Error Boundary | Create class component wrapper |
| Fix when convenient | #10: Magic numbers | Extract named constants |
| Fix when convenient | #11: Title attribute | Replace with `aria-label` or `.sr-only` fallback text |
| Refactor when convenient | #12: Utilities in component file | Extract `utils/time.ts` and `utils/types.ts` |
| Never forget | #13: XSS awareness | Keep using JSX text content; never use `dangerouslySetInnerHTML` |
| Fix soon | #14: No live announcements | Add `aria-live` region with status messages |

---

## What's Already Good

Before we close, here's a quick nod to things the codebase does well from an audit perspective:

- **No secrets in code** — no API keys, tokens, or passwords.
- **No eval() or Function()** — no dynamic code execution.
- **No `dangerouslySetInnerHTML`** — React auto-escapes all JSX content.
- **No third-party scripts from CDNs** — everything goes through Vite's build pipeline.
- **Semantic HTML baseline** — `<header>`, `<main>`, `<section>`, `<h1>`, `<h2>`, `<button>` are all present.
- **`aria-label` on the delete button** — shows awareness of accessibility, even if incomplete.
- **`lang="en"` on `<html>`** — screen readers get the right pronunciation.
- **Viewport meta tag** — mobile zoom works correctly.
- **Flat, no-abstraction design** — easy to audit, easy to reason about.
