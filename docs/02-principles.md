# Software Engineering Principles in Wahala Sorter

Each principle is explained in plain words, then mapped to exact lines in the codebase.

---

## Table of Contents

1. [Single Responsibility Principle (SRP)](#1-single-responsibility-principle-srp)
2. [Separation of Concerns](#2-separation-of-concerns)
3. [Composition](#3-composition)
4. [Immutability](#4-immutability)
5. [DRY — Don't Repeat Yourself](#5-dry--dont-repeat-yourself)
6. [KISS — Keep It Simple, Stupid](#6-kiss--keep-it-simple-stupid)
7. [Fail Fast (Guard Clauses)](#7-fail-fast-guard-clauses)
8. [Type Safety](#8-type-safety)
9. [Unidirectional Data Flow](#9-unidirectional-data-flow)
10. [Declarative UI](#10-declarative-ui)
11. [Derived State](#11-derived-state)
12. [Accessibility](#12-accessibility)
13. [Responsive Design](#13-responsive-design)
14. [Design Tokens](#14-design-tokens)
15. [Controlled Components](#15-controlled-components)
16. [CSS Reset / Baseline Normalisation](#16-css-reset--baseline-normalisation)

---

## 1. Single Responsibility Principle (SRP)

### What it means

Every piece of code should have **one reason to change**. A function should do one thing and do it well. A file should be about one topic. When you need to change how tasks are added, you shouldn't have to touch the file that handles CSS. When you need to change the colours, you shouldn't have to open the logic file.

### Where it appears

**`src/main.tsx` — the "starter motor" has exactly one job: boot the app.**

```tsx
// src/main.tsx:6-10
createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

This file does nothing except grab the `<div id="app">`, plant React in it, wrap the app in safety checks, and render. It doesn't know anything about tasks, columns, or drag-and-drop. Its single responsibility is **bootstrapping**.

---

**`src/App.tsx:14-17` — `formatTime` converts a timestamp into a readable clock string.**

```tsx
function formatTime(ts: number): string {
  const d = new Date(ts)
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}
```

It doesn't know about tasks, columns, or the UI. It takes a number, returns a string. That's its only job.

---

**`src/App.tsx:19-27` — `formatRelative` converts a timestamp into human words.**

```tsx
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

It has one job: "how long ago was this?" It doesn't know or care about JSX, drag-and-drop, or state management.

---

**`src/App.tsx:46-48` — `deleteTask` removes one task by ID.**

```tsx
function deleteTask(id: string) {
  setTasks(prev => prev.filter(t => t.id !== id))
}
```

One job: remove a task. It doesn't validate, it doesn't log, it doesn't show a confirmation dialog. It just removes.

---

**File-level SRP:**

| File | Single responsibility |
|------|----------------------|
| `index.html` | The HTML shell — provides the empty `<div>` and loads the script |
| `vite.config.ts` | Tells Vite how to build the project |
| `tsconfig.json` | Tells TypeScript which rules to enforce |
| `src/main.tsx` | Boots React into the page |
| `src/App.tsx` | All task logic and UI rendering |
| `src/App.css` | All visual styling |

If you want to change how the page looks, you open `App.css`. If you want to change how drag-and-drop works, you open `App.tsx`. If you want to add a stricter lint rule, you open `tsconfig.json`. Each file has one topic.

---

## 2. Separation of Concerns

### What it means

Different *kinds* of work should live in different places. Structure (HTML/JSX) should be separate from presentation (CSS) should be separate from behaviour (logic). This is the classic "three-layer" separation, adapted for React.

### Where it appears

**Structure, behaviour, and presentation live in three different files:**

| Concern | File | What it handles |
|---------|------|----------------|
| Structure + behaviour | `src/App.tsx` | What elements exist, what happens when you click/drag/type |
| Presentation | `src/App.css` | Colours, spacing, fonts, hover effects, animations |
| Bootstrapping | `src/main.tsx` | Gluing React to the HTML page |

No inline styles exist in `App.tsx`. No logic exists in `App.css`. The two communicate only through class names — a clean contract: "if you set `className="card"`, I'll make it look like a card."

---

**Within `App.tsx` itself, concerns are separated vertically:**

```tsx
// TYPE DEFINITIONS (data shapes) — lines 3-10
type Column = 'Now' | 'Soon' | 'Later'
interface Task { id: string; title: string; column: Column; createdAt: number }

// CONSTANTS (unchanging data) — line 12
const COLUMNS: Column[] = ['Now', 'Soon', 'Later']

// PURE HELPER FUNCTIONS (data transformation) — lines 14-27
function formatTime(ts: number): string { ... }
function formatRelative(ts: number): string { ... }

// MODULE-LEVEL STATE (counter) — line 29
let nextId = 1

// COMPONENT (state + event handlers + rendering) — lines 31-139
export default function App() { ... }
```

The file reads from top to bottom like a story: first we define what data looks like, then what values never change, then helper functions that transform data, then the component that wires everything together. You can understand the data model before you see any React code.

---

**CSS is organised by visual region, matching the JSX structure:**

```css
/* App.css */
/* Lines 1-7:   Global reset (every element) */
/* Lines 9-31:  Design tokens (:root variables) */
/* Lines 33-45: Body + app container */
/* Lines 47-58: Header + heading */
/* Lines 60-101: Add bar (input + button) */
/* Lines 103-108: Board (3-column grid) */
/* Lines 110-146: Columns + their headings */
/* Lines 148-154: Empty state hint */
/* Lines 156-244: Task cards (body, footer, delete) */
/* Lines 246-257: Mobile responsive overrides */
```

Each section of CSS corresponds to one visual region of the app. To change how columns look, you scroll to the "Columns" section — you don't hunt through the whole file.

---

## 3. Composition

### What it means

Build big things out of small, reusable pieces. Instead of one giant function that does everything, you combine smaller functions (or components) together. Like LEGO: each brick is simple, but you can build a castle.

### Where it appears

**Helper functions are composed into the component:**

The `App` component doesn't contain the logic for formatting times inline. It delegates to `formatTime` and `formatRelative`:

```tsx
// src/App.tsx:121-122
<span className="card-time" title={formatTime(task.createdAt)}>
  {formatRelative(task.createdAt)}
</span>
```

`App` composes `formatTime` (for the hover tooltip) and `formatRelative` (for the visible label) together to produce one timestamp display. If you later want to show "2 hours ago" instead of "2h ago", you change `formatRelative` — the `App` doesn't need to change.

---

**Event handlers are composed in JSX:**

```tsx
// src/App.tsx:113-114
onDragStart={e => onDragStart(e, task.id)}
onDragEnd={onDragEnd}
```

The `onDragStart` handler is composed: an inline arrow function `e => onDragStart(e, task.id)` takes the browser event and forwards it to the real handler with the extra `task.id` argument. The browser doesn't know about task IDs — the arrow function bridges the gap.

Similarly for `onDrop`:

```tsx
// src/App.tsx:102
onDrop={e => onDrop(e, col)}
```

The column variable is "baked into" the handler through a closure.

---

**The whole app is composed from smaller building blocks.**

Each task card is a composition of smaller visual pieces:

```
card (.card)
├── card-body (.card-body)
│   ├── card-title (.card-title)     ← the text
│   └── card-column (.card-column)   ← the coloured badge
└── card-footer (.card-footer)
    ├── card-time (.card-time)       ← the timestamp
    └── card-delete (.card-delete)   ← the × button
```

Each piece has its own CSS class so it can be styled independently, but they're all arranged by the parent `card` flex layout. The card doesn't need to know how its children look — it just provides the frame.

---

**Vite composes plugins:**

```ts
// vite.config.ts:4-5
export default defineConfig({
  plugins: [react()],
})
```

Vite's configuration is itself composition: you give it an array of plugins, and Vite runs them all together. The `react()` plugin teaches Vite how to handle `.tsx` files. If you later wanted to add an SVG plugin or an image optimiser, you add another element to the array — the rest of the config doesn't change.

---

## 4. Immutability

### What it means

Never change (mutate) existing data. When you need to update something, create a **brand new copy** with the changes applied, then replace the old one. The old version stays untouched. This prevents bugs where one part of the code changes data that another part is still reading.

### Where it appears

**Adding a task — spread operator creates a new array:**

```tsx
// src/App.tsx:36-43
function addTask() {
  const title = input.trim()
  if (!title) return
  setTasks(prev => [
    ...prev,
    { id: String(nextId++), title, column: 'Now', createdAt: Date.now() },
  ])
  setInput('')
}
```

Bad (mutating):
```js
// DON'T DO THIS
prev.push(newTask)   // mutates the original array
setTasks(prev)       // React won't detect the change
```

Good (immutable):
```js
// DO THIS
setTasks(prev => [...prev, newTask])  // brand new array
```

`...prev` (the spread operator) copies every old task into a new array, then the new task is appended. The original array is never touched. React detects that the array reference changed and re-renders.

---

**Deleting a task — filter returns a new array:**

```tsx
// src/App.tsx:46-48
function deleteTask(id: string) {
  setTasks(prev => prev.filter(t => t.id !== id))
}
```

Bad (mutating):
```js
// DON'T DO THIS
const idx = prev.findIndex(t => t.id === id)
prev.splice(idx, 1)   // mutates original
```

Good (immutable):
```js
// DO THIS
prev.filter(t => t.id !== id)  // returns a brand new array
```

`.filter()` never changes the original array — it always returns a new one.

---

**Moving a task — map with spread creates new objects:**

```tsx
// src/App.tsx:68-69
setTasks(prev =>
  prev.map(t => (t.id === id ? { ...t, column } : t)),
)
```

This is the most important immutability example in the app. Let's break it down:

1. `.map()` returns a brand new array.
2. For the dragged task, `{ ...t, column }` creates a **new object**, copying all properties of `t` and then overriding `column`.
3. For all other tasks, the original object reference `t` is kept (since it hasn't changed — this is safe).

Bad (mutating):
```js
// DON'T DO THIS
prev.map(t => {
  if (t.id === id) t.column = column  // mutates the object!
  return t
})
```

Good (immutable):
```js
// DO THIS
prev.map(t => (t.id === id ? { ...t, column } : t))
```

---

**Why it matters in React:**

React decides whether to re-render by checking if state has changed. It uses **reference equality** (`===`), not deep comparison. If you mutate an array in place, the reference stays the same, React thinks nothing changed, and the screen goes stale. Immutability guarantees a new reference, so React always knows to re-render.

```
Old array:  [task1, task2]     (reference: 0x001)
Mutated:    [task1, task3]     (reference: 0x001 — SAME! React won't re-render)
Immutable:  [task1, task3]     (reference: 0x002 — DIFFERENT! React re-renders)
```

---

## 5. DRY — Don't Repeat Yourself

### What it means

Every piece of knowledge should have a single, unambiguous representation in the code. If you have the same information in two places, they'll eventually disagree. Change it once, let it flow everywhere.

### Where it appears

**Column definitions exist in one place — the `COLUMNS` array:**

```tsx
// src/App.tsx:12
const COLUMNS: Column[] = ['Now', 'Soon', 'Later']
```

The three columns are not hardcoded three separate times in the JSX. They're defined once, then the UI is generated from that single source of truth:

```tsx
// src/App.tsx:95
{COLUMNS.map(col => {
```

If you wanted to add a fourth column ("Someday"), you'd add one string to the array. The `.map()` would automatically render a fourth section, the CSS would need one new class for the accent colour, and the dropdown (if there were one) would gain an option. One change, not three duplicated code blocks.

Without this, the code would look like:

```tsx
// BAD — duplicated structure
<section className="column column-now">
  <h2>Now</h2>
  {tasks.filter(t => t.column === 'Now').map(...)}
</section>
<section className="column column-soon">
  <h2>Soon</h2>
  {tasks.filter(t => t.column === 'Soon').map(...)}
</section>
<section className="column column-later">
  <h2>Later</h2>
  {tasks.filter(t => t.column === 'Later').map(...)}
</section>
```

Three nearly identical blocks. Adding a fourth column means copy-pasting and risking a typo in one of them. The `.map()` version guarantees consistency.

---

**Colours are defined once as CSS variables, not repeated:**

```css
/* src/App.css:9-22 */
:root {
  --bg: #f7f5f2;
  --card-bg: #ffffff;
  --text: #3d3942;
  --text-muted: #948f99;
  --border: #e6e2dc;
  --input-border: #d4d0c9;
  --now: #c88b6a;
  --now-bg: #fef5ef;
  --soon: #5d9b7c;
  --soon-bg: #f0faf4;
  --later: #5d83a8;
  --later-bg: #f0f6fc;
  --danger: #d96b6b;
}
```

The colour `#c88b6a` (terracotta) is used in multiple places: the Now heading, the Now badge text. Without variables, it would be repeated:

```css
/* BAD — hardcoded colour in multiple places */
.column-now .column-heading { color: #c88b6a; }
.column-now .card-column { color: #c88b6a; }
/* ...somewhere else... */
.some-other-now-element { border-color: #c88b6a; }
```

If the designer says "make the Now colour a bit more orange," you'd need to find and replace `#c88b6a` everywhere — and you'd probably miss one. With variables, you change `--now` once.

---

**The `type Column` is the single source of truth for valid column names:**

```tsx
// src/App.tsx:3
type Column = 'Now' | 'Soon' | 'Later'
```

Both the `COLUMNS` array and the `Task` interface reference this type. If you add a column, TypeScript forces you to update everything that references `Column` — the type system is your DRY enforcer.

---

## 6. KISS — Keep It Simple, Stupid

### What it means

Don't over-engineer. Choose the simplest solution that works. Don't add complexity you don't need yet. You can always add more later — but you can rarely take it away.

### Where it appears

**State lives in memory — no backend.**

The brief said "no backend." Instead of setting up a database, an API, or even `localStorage`, state is held in a plain `useState`:

```tsx
// src/App.tsx:32-34
const [tasks, setTasks] = useState<Task[]>([])
const [input, setInput] = useState('')
const [dragging, setDragging] = useState<string | null>(null)
```

Adding `localStorage` persistence would be easy later (wrap `setTasks`), but it wasn't needed for v1. The simplest thing that works.

---

**Drag-and-drop uses the native HTML5 API — zero dependencies.**

No `react-beautiful-dnd`, no `dnd-kit`, no `react-draggable`. Just the browser's built-in drag events:

```tsx
// src/App.tsx:50-72
function onDragStart(e: DragEvent, id: string) { ... }
function onDragOver(e: DragEvent) { ... }
function onDrop(e: DragEvent, column: Column) { ... }
```

Three small functions totalling 13 lines implement the entire drag-and-drop system. Adding a library would have meant learning its API, managing its version, and dealing with potential breaking changes.

---

**One component, not a component tree.**

The entire app is a single `App` component. No `<TaskCard>`, `<Column>`, `<AddBar>`, `<Header>` sub-components. For an app this small, splitting into components would spread the code across files without reducing complexity:

```tsx
// src/App.tsx:78-139 — all in one component
export default function App() {
  // ...all state...
  // ...all handlers...
  return (
    <div className="app">
      <header>...</header>
      <main className="board">...</main>
    </div>
  )
}
```

If the app grew (e.g., task editing, filtering, search), extracting components would become the right call. For now, it's 140 lines — a component explosion would make it *harder* to understand, not easier.

---

**IDs are a simple incrementing counter, not UUIDs.**

```tsx
// src/App.tsx:29
let nextId = 1
```

No `uuid` library, no `crypto.randomUUID()`. A plain number converted to a string. In a local-only app with no persistence, globally unique IDs are unnecessary. Simple, obvious, fast.

---

## 7. Fail Fast (Guard Clauses)

### What it means

Check for problems at the very top of a function and bail out immediately if something is wrong. Don't nest the happy path inside an `if` statement — put the guard at the top and `return` early. This keeps the main logic flat and readable.

### Where it appears

**`addTask` checks for empty input before doing anything:**

```tsx
// src/App.tsx:36-38
function addTask() {
  const title = input.trim()
  if (!title) return
  // ...creation logic only runs if title is non-empty...
```

Bad (nested happy path):
```js
function addTask() {
  const title = input.trim()
  if (title) {
    setTasks(prev => [...prev, { ... }])
    setInput('')
  }
  // nothing happens if empty — but the logic is indented
}
```

Good (guard clause):
```js
function addTask() {
  const title = input.trim()
  if (!title) return   // ← bail out early
  setTasks(prev => [...prev, { ... }])
  setInput('')
}
```

The guard clause handles the edge case first, then the rest of the function can assume the happy path. No nested indentation. The "real" logic sits at the top level of the function.

---

**`formatRelative` uses guard clauses for each time bracket:**

```tsx
// src/App.tsx:19-27
function formatRelative(ts: number): string {
  const diff = Date.now() - ts
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'     // guard 1
  if (mins < 60) return `${mins}m ago` // guard 2
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`   // guard 3
  return `${Math.floor(hrs / 24)}d ago`
}
```

Each `if` is a guard that exits early. The function never needs `else` — by the time you reach line 26, you already know the task is at least 24 hours old. The code reads like a series of rules, not a nested `if/else` tree.

Compare with the bad version:
```js
function formatRelative(ts) {
  const diff = Date.now() - ts
  const mins = Math.floor(diff / 60000)
  if (mins < 1) {
    return 'just now'
  } else {
    if (mins < 60) {
      return `${mins}m ago`
    } else {
      const hrs = Math.floor(mins / 60)
      if (hrs < 24) {
        return `${hrs}h ago`
      } else {
        return `${Math.floor(hrs / 24)}d ago`
      }
    }
  }
}
```

---

## 8. Type Safety

### What it means

Describe the shape of your data explicitly so the computer can catch mismatches before the code runs. If you say "this must be a number" and accidentally pass a string, the compiler yells at you immediately — not at 3am when a user hits the bug.

### Where it appears

**Union type restricts columns to three exact values:**

```tsx
// src/App.tsx:3
type Column = 'Now' | 'Soon' | 'Later'
```

If you write `column: 'Tomorrow'`, TypeScript refuses to compile. This catches typos like `'Sooon'` instantly.

---

**Interface defines the exact shape of a task:**

```tsx
// src/App.tsx:5-10
interface Task {
  id: string
  title: string
  column: Column
  createdAt: number
}
```

TypeScript now knows that every task has exactly these four properties. Accessing `task.description` triggers an error because it doesn't exist. Functions that accept a `Task` are guaranteed to receive something with the right shape.

---

**Generic type parameter on useState:**

```tsx
// src/App.tsx:32
const [tasks, setTasks] = useState<Task[]>([])
```

`<Task[]>` tells TypeScript: "this state holds an array of Tasks." This means:
- `tasks` gets autocomplete for `.filter()`, `.map()`, etc.
- `setTasks(42)` would error (42 is not a Task array).
- Inside `.map(t => ...)`, `t` is automatically typed as `Task` with autocomplete for `t.id`, `t.title`, etc.

---

**Generic type parameter on `useState<string | null>`:**

```tsx
// src/App.tsx:34
const [dragging, setDragging] = useState<string | null>(null)
```

`string | null` is a union type. `setDragging('abc')` is fine; `setDragging(42)` is not. You can't accidentally set the dragging state to a number.

---

**Event handler parameters are typed:**

```tsx
// src/App.tsx:50
function onDragStart(e: DragEvent, id: string) {

// src/App.tsx:74
function handleKeyDown(e: React.KeyboardEvent) {
```

`e: DragEvent` gives autocomplete for `e.dataTransfer`, `e.preventDefault()`, etc. `e: React.KeyboardEvent` gives `e.key`. Without these annotations, `e` would be `any` — no autocomplete, no error checking.

---

**tsconfig enforces type safety at the project level:**

```json
// tsconfig.json:18-19
"noUnusedLocals": true,
"noUnusedParameters": true,
```

If you declare a variable and never use it, the build fails. If a function accepts a parameter and never uses it, the build fails. These rules catch dead code and incomplete refactors.

```json
// tsconfig.json:21
"noFallthroughCasesInSwitch": true
```

If you write a `switch` statement and forget `break`, the build fails. This catches a notoriously subtle bug.

---

**Type-only import prevents accidental runtime inclusion:**

```tsx
// src/App.tsx:1
import { useState, type DragEvent } from 'react'
```

`type DragEvent` uses a type-only import. When Vite builds the final JavaScript bundle, `DragEvent` is completely erased — it was only needed for type-checking. Without the `type` keyword, some bundlers might try to include it, increasing bundle size. With `verbatimModuleSyntax: true` in tsconfig, forgetting the `type` keyword on a type-only import would be an error.

---

## 9. Unidirectional Data Flow

### What it means

Data flows in one direction: from state → to UI. User actions don't directly change the UI — they update the state, and React re-renders the UI from that new state. This makes the app predictable: given the same state, you always get the same UI.

### Where it appears

**The complete data cycle in this app:**

```
State (useState hooks)
  │
  ▼
JSX renders based on state
  │
  ▼
User interacts (types, clicks, drags)
  │
  ▼
Event handler calls setState
  │
  ▼
State updates
  │
  ▼
React re-renders JSX with new state
  │
  ▼
(cycle repeats)
```

**Concrete example — adding a task:**

1. **State:** `input = "buy milk"`, `tasks = []`
2. **Render:** Input shows "buy milk", columns are empty
3. **User action:** Presses Enter
4. **Handler:** `addTask()` calls `setTasks([...prev, newTask])` and `setInput('')`
5. **State:** `input = ""`, `tasks = [{ id: "1", title: "buy milk", ... }]`
6. **Re-render:** Input is empty, Now column shows the new card

The key insight: the handler never says "append a div to the Now column." It just changes the state. React figures out the DOM changes automatically. The UI is a pure function of state: `UI = f(state)`.

---

**The input field demonstrates the pattern clearly:**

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

The `value` is always `input` (from state). The browser never "owns" the value — React does. When the user types, `onChange` updates the state, and React sets the new value. The browser's native input value is bypassed entirely.

---

**Drag-and-drop follows the same pattern:**

```tsx
// src/App.tsx:65-72
function onDrop(e: DragEvent, column: Column) {
  e.preventDefault()
  const id = e.dataTransfer.getData('text/plain')
  setTasks(prev =>
    prev.map(t => (t.id === id ? { ...t, column } : t)),
  )
  setDragging(null)
}
```

The drop handler doesn't move a DOM element. It updates `tasks` state (changing the task's `column` property). React re-renders, and the card naturally appears in the new column because `colTasks` re-filters:

```tsx
// src/App.tsx:96
const colTasks = tasks.filter(t => t.column === col)
```

---

## 10. Declarative UI

### What it means

Describe **what** the UI should look like, not **how** to build it. You say "here is a list of tasks, each rendered as a card" — you don't write step-by-step instructions to create elements, append children, and remove old ones.

### Where it appears

**Imperative (how) vs Declarative (what):**

Imperative (not used):
```js
// "Take the Now column div, clear it, loop through tasks,
//  create a div for each one, set its text, append it..."
const column = document.getElementById('column-now')
column.innerHTML = ''
for (const task of nowTasks) {
  const card = document.createElement('div')
  card.className = 'card'
  card.textContent = task.title
  column.appendChild(card)
}
```

Declarative (used in this app):
```tsx
// src/App.tsx:108-133
{colTasks.map(task => (
  <div key={task.id} className="card" draggable ...>
    <div className="card-body">
      <span className="card-title">{task.title}</span>
      <span className="card-column">{task.column}</span>
    </div>
    ...
  </div>
))}
```

You describe the desired structure, and React handles creation, updates, and cleanup. If `colTasks` changes, React computes the minimal DOM changes needed — it doesn't rebuild everything from scratch.

---

**Conditional rendering is declarative:**

```tsx
// src/App.tsx:105-107
{colTasks.length === 0 && (
  <p className="empty-hint">Drop tasks here</p>
)}
```

You declare: "when the column is empty, show this hint." You don't write `if (empty) { showElement(); } else { hideElement(); }`. The condition is in the render output itself.

---

**Class toggling is declarative:**

```tsx
// src/App.tsx:111
className={`card${dragging === task.id ? ' dragging' : ''}`}
```

You declare: "this card has class `card` always, and class `dragging` only when it's the one being dragged." You don't write `element.classList.add('dragging')` / `element.classList.remove('dragging')` imperatively.

---

## 11. Derived State

### What it means

Don't store what you can compute. If you already have the full list of tasks, you don't need a separate list for "Now tasks" — you can derive it by filtering. This eliminates an entire category of bugs: the "my two lists got out of sync" bug.

### Where it appears

**Column tasks are computed, not stored:**

```tsx
// src/App.tsx:96
const colTasks = tasks.filter(t => t.column === col)
```

There is no `nowTasks`, `soonTasks`, `laterTasks` state. There is one list (`tasks`), and the per-column lists are derived from it each render. If a task moves from Now to Later, only `tasks` changes. The derived `colTasks` automatically updates.

Bad (duplicated state — easy to get out of sync):
```tsx
const [nowTasks, setNowTasks] = useState<Task[]>([])
const [soonTasks, setSoonTasks] = useState<Task[]>([])
const [laterTasks, setLaterTasks] = useState<Task[]>([])
// Now every CRUD operation has to update the correct sub-list
// What if a task exists in two lists? What if it's in none?
```

Good (derived — always consistent):
```tsx
const [tasks, setTasks] = useState<Task[]>([])
// One source of truth. Column tasks are computed from it.
```

---

**The drag state class is derived:**

```tsx
// src/App.tsx:111
className={`card${dragging === task.id ? ' dragging' : ''}`}
```

There's no `isDragging` property on each task object. The drag visual is derived from comparing the task's ID to the `dragging` state. When `setDragging(null)` runs, every card automatically loses the `dragging` class — no need to "unmark" a specific card.

---

## 12. Accessibility

### What it means

Make the app usable by everyone, including people who use screen readers, keyboard navigation, or assistive technologies. Accessibility (a11y) is not a bolt-on — it's built into the structure.

### Where it appears

**Semantic HTML elements convey meaning to screen readers:**

```tsx
// src/App.tsx:80
<header>                       // "this is the page header"
// src/App.tsx:81
<h1>Wahala Sorter</h1>        // "this is the main heading"
// src/App.tsx:94
<main className="board">      // "this is the main content"
// src/App.tsx:98
<section>                     // "this is a distinct section"
// src/App.tsx:104
<h2 className="column-heading">{col}</h2>  // "this is a subsection heading"
// src/App.tsx:90
<button onClick={addTask}>Add</button>     // "this is a clickable button"
```

A `<div>` with `onClick` is invisible to screen readers. A `<button>` is announced as "button, Add" and is focusable by default. A `<div>` with `onClick` is not focusable and has no implicit role. Using semantic elements gives you keyboard navigation and screen reader support for free.

---

**`aria-label` gives meaning to the × button:**

```tsx
// src/App.tsx:127
aria-label="Delete task"
```

A screen reader would otherwise announce "button, times" or "button, multiplication sign." `aria-label` overrides that to "button, Delete task" — the user knows exactly what the button does.

---

**The `lang` attribute on `<html>`:**

```html
<!-- index.html:2 -->
<html lang="en">
```

Screen readers use this to pick the correct pronunciation rules. "Wahala Sorter" read with French pronunciation rules would sound garbled. `lang="en"` ensures English text-to-speech.

---

**Viewport meta tag for mobile zoom:**

```html
<!-- index.html:6 -->
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
```

Without this, mobile browsers assume the page is 980px wide and zoom out. Users with visual impairments who need to pinch-zoom would get unexpected behaviour. This tag says "the page is as wide as the device, start at 1× zoom."

---

## 13. Responsive Design

### What it means

The app should look good and work well on screens of all sizes — phones, tablets, and desktops. Layout, spacing, and typography adapt to the available width.

### Where it appears

**Three-column grid becomes single-column on mobile:**

```css
/* src/App.css:103-108 (desktop) */
.board {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  align-items: start;
}

/* src/App.css:246-249 (mobile) */
@media (max-width: 700px) {
  .board {
    grid-template-columns: 1fr;
  }
```

On desktop: three equal columns side by side. When the screen narrows below 700px: one column, stacked vertically. Tasks that were side by side are now in a single scrollable column — no horizontal scrolling needed.

---

**Padding and font sizes shrink on mobile:**

```css
/* src/App.css:251-256 */
  .app {
    padding: 20px 16px 48px;
  }

  header h1 {
    font-size: 24px;
  }
```

Desktop: 32px top padding, 24px horizontal. Mobile: 20px top, 16px horizontal — more space for content. Heading drops from 28px to 24px to fit narrower screens.

---

**The container has a max-width to prevent stretching on ultra-wide monitors:**

```css
/* src/App.css:41-44 */
.app {
  max-width: 1024px;
  margin: 0 auto;
  padding: 32px 24px 64px;
}
```

On a 2560px-wide monitor, the content stays at 1024px and is centred with `margin: 0 auto`. This keeps line lengths readable (ideal is 50-75 characters per line).

---

## 14. Design Tokens

### What it means

Store visual design decisions (colours, spacing, typography) as named variables in one place. When the design changes, you update the token, and every element that uses it updates automatically. This is DRY applied to visual design.

### Where it appears

**All colours are CSS custom properties on `:root`:**

```css
/* src/App.css:9-22 */
:root {
  --bg: #f7f5f2;
  --card-bg: #ffffff;
  --text: #3d3942;
  --text-muted: #948f99;
  --border: #e6e2dc;
  --input-border: #d4d0c9;
  --now: #c88b6a;
  --now-bg: #fef5ef;
  --soon: #5d9b7c;
  --soon-bg: #f0faf4;
  --later: #5d83a8;
  --later-bg: #f0f6fc;
  --danger: #d96b6b;
}
```

These are consumed throughout the stylesheet using `var(--name)`:

```css
/* src/App.css:27-28 */
color: var(--text);
background: var(--bg);

/* src/App.css:134-135 */
color: var(--now);
border-bottom-color: var(--now);

/* src/App.css:204-205 */
background: var(--now-bg);
color: var(--now);

/* src/App.css:242-243 */
color: var(--danger);
background: #fef0f0;
```

**The naming convention conveys intent, not just value:**

- `--now`, `--soon`, `--later`: semantic — what this colour *means*, not what it *looks like*
- `--now-bg`: the background variant of the Now colour
- `--text`, `--text-muted`: text roles
- `--danger`: a warning/destructive action colour

Bad naming (tied to the appearance):
```css
--orange: #c88b6a;
--green: #5d9b7c;
/* What if the designer changes 'Now' to purple? */
```

Good naming (tied to the role):
```css
--now: #c88b6a;
--soon: #5d9b7c;
/* The name stays correct even if the colour changes */
```

---

**Base typography is set once:**

```css
/* src/App.css:24-28 */
font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
font-size: 16px;
line-height: 1.5;
color: var(--text);
background: var(--bg);
```

Everything inherits these from `:root`. Individual elements only override what's different (e.g., `.card-time` overrides `font-size` to `12px`). The base font, line height, and colour cascade down automatically.

---

## 15. Controlled Components

### What it means

In React, a "controlled component" is a form element whose value is driven by React state, not by the browser's internal DOM state. React is the single source of truth for the value.

### Where it appears

**The input field is fully controlled:**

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

The cycle:

1. `value={input}` — the displayed text always equals the `input` state variable
2. User types "H"
3. `onChange` fires with `e.target.value = "H"`
4. `setInput("H")` updates state
5. React re-renders with `value="H"`

At no point does the browser's native input hold a different value than `input`. This means you can programmatically change the value (like clearing it after add) and the UI updates instantly:

```tsx
// src/App.tsx:43
setInput('')  // the input field goes blank immediately
```

**Why this matters:**

An uncontrolled component (using `defaultValue` and `ref`) would let the browser manage the value internally. To clear it, you'd need to reach into the DOM: `ref.current.value = ''`. This breaks the unidirectional data flow — now the DOM has state that React doesn't know about. Controlled components keep all state in React's hands.

---

## 16. CSS Reset / Baseline Normalisation

### What it means

Browsers apply their own default styles to elements (headings have margins, lists have padding, buttons have borders). These defaults differ between browsers. A "reset" zeroes everything out so you start from a clean, predictable baseline across all browsers.

### Where it appears

**Universal reset at the top of the stylesheet:**

```css
/* src/App.css:1-7 */
*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}
```

| Declaration | What it normalises |
|-------------|-------------------|
| `box-sizing: border-box` | Width includes padding and border. Prevents elements from overflowing because padding added to 100% width. |
| `margin: 0` | Removes default margins from `<h1>`, `<h2>`, `<p>`, `<body>`, etc. All spacing is now explicitly defined in our styles. |
| `padding: 0` | Removes default padding from elements like `<ul>` and `<button>`. |
| `*, *::before, *::after` | Applies to every element, including pseudo-elements. No exceptions. |

Without this reset, the `<h1>` would have a browser-default top/bottom margin (about 21px in Chrome), the `<body>` would have an 8px margin, and the heading spacing would be inconsistent across browsers. With the reset, we define exactly what spacing we want — no surprises.

---

## Summary Table

| # | Principle | Where | Lines |
|---|-----------|-------|-------|
| 1 | Single Responsibility | Separate files for HTML, logic, styles, config | `main.tsx:6-10`, `App.tsx:14-17,19-27,46-48` |
| 2 | Separation of Concerns | Structure, behaviour, and presentation in different files | `App.tsx`, `App.css`, `index.html` — three files |
| 3 | Composition | Helper functions composed into component; Vite plugin array | `App.tsx:121-122`, `App.tsx:113-114,102`, `vite.config.ts:5` |
| 4 | Immutability | Spread operator, `.filter()`, `.map()` with `{...t}` | `App.tsx:39-42`, `App.tsx:47`, `App.tsx:68-69` |
| 5 | DRY | `COLUMNS` array drives rendering; CSS variables; `type Column` | `App.tsx:12`, `App.tsx:95`, `App.css:9-22`, `App.tsx:3` |
| 6 | KISS | No backend; native HTML5 DnD; one component; incrementing IDs | `App.tsx:32-34`, `App.tsx:50-72`, `App.tsx:29` |
| 7 | Fail Fast | Guard clauses in `addTask` and `formatRelative` | `App.tsx:37-38`, `App.tsx:22-26` |
| 8 | Type Safety | Union type, interface, generic useState, typed event params, tsconfig strictness | `App.tsx:3,5-10,32,34,50,74`, `tsconfig.json:18-21` |
| 9 | Unidirectional Data Flow | State → render → event → setState → re-render cycle | `App.tsx:83-88`, `App.tsx:65-72` |
| 10 | Declarative UI | JSX describes what to render; conditional rendering; class toggling | `App.tsx:108-133`, `App.tsx:105-107`, `App.tsx:111` |
| 11 | Derived State | `colTasks` computed from `tasks`; drag class computed from `dragging` | `App.tsx:96`, `App.tsx:111` |
| 12 | Accessibility | Semantic HTML; `aria-label`; `lang` attribute; viewport meta | `App.tsx:80,94,98,104,90,127`, `index.html:2,6` |
| 13 | Responsive Design | Media query at 700px; max-width container | `App.css:246-257`, `App.css:41-44` |
| 14 | Design Tokens | CSS custom properties on `:root`; semantic naming | `App.css:9-22`, `App.css:134-135,204-205` |
| 15 | Controlled Components | Input `value` and `onChange` bound to React state | `App.tsx:86-87` |
| 16 | CSS Reset | Universal reset for margin, padding, box-sizing | `App.css:1-7` |
