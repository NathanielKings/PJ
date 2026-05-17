# Lie Detector — Which Statement Is False?

Five statements were presented. Four are demonstrably true in the codebase.
One is a fabrication. The user had to guess.

---

## The Five Statements

### Statement 1

> Replacing the `<div className="add-bar">` with a `<form onSubmit>` and the
> `<button>` with `type="submit"` provides Enter-to-submit behaviour without a
> single line of custom keyboard event code.

### Statement 2

> The `<select>` dropdown on each task card and the mouse drag-and-drop coexist,
> giving keyboard-only users a way to move tasks between columns.

### Statement 3

> A `useMemo` hook with a single-pass `for` loop groups all tasks into a
> `Record<Column, Task[]>` — replacing three separate `.filter()` calls that
> previously ran on every render including keystrokes.

### Statement 4

> After deleting a task, `headingRefs.current[task.column]?.focus()` moves
> keyboard focus to the column heading so the user does not lose their place in
> the document.

### Statement 5

> TypeScript's `strict: true` is declared in `tsconfig.json`, which enables
> `strictNullChecks`, `strictFunctionTypes`, and all other strict type-checking
> flags at once.

---

## The Guesses

| Attempt | Guess | Result |
|---------|-------|--------|
| 1 | Statement 1 | ❌ Wrong — it's true |
| 2 | Statement 4 | ❌ Wrong — it's true |
| 3 | Statement 3 | ❌ Wrong — it's true |
| 4 | Statement 5 | ✅ Correct — it's the lie |

---

## The Reveal

**Statement 5 is the lie.**

`tsconfig.json` does **not** contain `"strict": true`. Several individual
strict-adjacent flags are enabled manually:

```json
// tsconfig.json:18-21
"noUnusedLocals": true,
"noUnusedParameters": true,
"erasableSyntaxOnly": true,
"noFallthroughCasesInSwitch": true
```

But the umbrella `"strict": true` flag — which enables `strictNullChecks`,
`strictFunctionTypes`, `strictBindCallApply`, `strictPropertyInitialization`,
`noImplicitAny`, and `noImplicitThis` all at once — is **absent**. Two of the
most impactful strict checks (`strictNullChecks` and `noImplicitAny`) are not
running. The project has some TypeScript guardrails, but it is not in full
strict mode.

---

## Evidence for the Four True Statements

### Statement 1 — Confirmed

```tsx
// src/App.tsx:83
function handleSubmit(e: React.FormEvent) {
  e.preventDefault()
  addTask()
}

// src/App.tsx:101
<form className="add-bar" onSubmit={handleSubmit}>

// src/App.tsx:112
<button type="submit">Add</button>
```

The `handleKeyDown` function (which checked `e.key === 'Enter'`) was deleted.
Enter-to-submit is handled natively by the browser's form behaviour.

### Statement 2 — Confirmed

```tsx
// src/App.tsx:157-176
<select
  className="card-move"
  value={task.column}
  onChange={e => { ... }}
  aria-label={`Move "${task.title}" to column`}
>
  {COLUMNS.map(col => (
    <option key={col} value={col}>{col}</option>
  ))}
</select>
```

The `<select>` is natively keyboard-accessible (Tab to focus, arrow keys to
change value, Enter to confirm). Mouse drag-and-drop still works via the
`draggable` attribute and `onDragStart`/`onDragOver`/`onDrop` handlers on the
same cards.

### Statement 3 — Confirmed

```tsx
// src/App.tsx:23-29
const columnTasks = useMemo(() => {
  const grouped: Record<Column, Task[]> = { Now: [], Soon: [], Later: [] }
  for (const task of tasks) {
    grouped[task.column].push(task)
  }
  return grouped
}, [tasks])
```

The single-pass `for` loop iterates the tasks array once and distributes items
into three buckets. `useMemo` caches the result, re-running only when `tasks`
changes (not on input keystrokes). The old code ran three `.filter()` calls
inside `{COLUMNS.map(col => { const colTasks = tasks.filter(...) })}`.

### Statement 4 — Confirmed

```tsx
// src/App.tsx:49
headingRefs.current[task.column]?.focus()
```

```tsx
// src/App.tsx:8-12
const headingRefs = useRef<Record<Column, HTMLHeadingElement | null>>({
  Now: null, Soon: null, Later: null,
})

// src/App.tsx:130-136
<h2
  className="column-heading"
  tabIndex={-1}
  ref={el => { headingRefs.current[col] = el }}
>
  {col}
</h2>
```

After `setTasks` removes the card (and its delete button, which held focus),
the `.focus()` call lands on the column heading in the same column. `tabIndex={-1}`
makes the heading focusable without adding it to the normal Tab order. The user
stays in context.

i was sure of statement 2 & 3 because i read it in the audit and it was part of the suggested fix.
Number 5 was just a guess work and i never thought it was rge dirrect answer because i actually didnt know anything about it.
