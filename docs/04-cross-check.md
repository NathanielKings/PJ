# The Second Audit: What We Missed (Cross-Check)

The first audit (`03-audit.md`) caught a lot of excellent technical nuances — StrictMode corruption, ARIA roles, React `useEffect` staleness, and memory allocation. However, it was so focused on React and advanced accessibility that it missed some fundamental web platform basics and UX principles.

Here are the critical issues the first audit completely overlooked.

---

## 1. Missing `<form>` Element (The React Anti-Pattern)

**Severity:** High (UX / Semantics / KISS)

### What's wrong
The task creation area is a `<div>` with a manual keyboard listener:
```tsx
<div className="add-bar">
  <input ... onKeyDown={handleKeyDown} />
  <button onClick={addTask}>Add</button>
</div>
```
And a custom function to watch for the Enter key:
```tsx
function handleKeyDown(e: React.KeyboardEvent) {
  if (e.key === 'Enter') addTask()
}
```

### Why it matters
This is a classic "reinventing the browser" anti-pattern. By not using a `<form>`, you lose built-in platform features:
- Mobile device keyboards won't reliably show the "Go" or "Search" action button.
- You have to write and maintain manual keyboard listeners (`handleKeyDown`).
- You miss out on native HTML5 validation.

### The fix
Wrap the inputs in a `<form>`, remove the `onKeyDown` listener, and rely on the native `onSubmit` event:
```tsx
function addTask(e: React.FormEvent) {
  e.preventDefault() // Stop page reload
  const title = input.trim()
  if (!title) return
  // ... rest of logic
}

// In JSX:
<form className="add-bar" onSubmit={addTask}>
  <input ... />
  <button type="submit">Add</button>
</form>
```

---

## 2. Destructive Action Without Confirmation (Data Loss)

**Severity:** High (UX / Resilience)

### What's wrong
Clicking the `×` button immediately and permanently deletes the task:
```tsx
function deleteTask(id: string) {
  setTasks(prev => prev.filter(t => t.id !== id))
}
```

### Why it matters
It is a fundamental rule of UI design that destructive, irreversible actions must have a safety net. A user misclicking the mouse or tapping the wrong spot on a touchscreen will instantly lose their task, with no way to get it back (since state is kept only in memory).

### The fix
The simplest fix is the native browser confirmation dialog:
```tsx
function deleteTask(id: string) {
  if (window.confirm('Are you sure you want to delete this task?')) {
    setTasks(prev => prev.filter(t => t.id !== id))
  }
}
```
A more advanced fix would be implementing an "Undo" toast, but a `confirm()` gets the job done instantly and meets the requirement.

---

## 3. Focus Management: Dropped Focus on Delete

**Severity:** Medium (Accessibility)

### What's wrong
When a keyboard user tabs to the `×` button and presses Enter to delete a task, the DOM node for that button (and the entire card) is immediately destroyed.

### Why it matters
When an element that currently holds focus is removed from the DOM, the browser doesn't know where to put the cursor next. It resets focus to the `<body>` of the document. The keyboard user has now completely lost their place and has to Tab through the address bar, the app header, and the input field all over again just to get back to the columns.

### The fix
When a task is deleted, programmatically move the focus to the column heading, the next task in the column, or the main application container.

---

## 4. Unbounded Input Length

**Severity:** Medium (Robustness / UI Integrity)

### What's wrong
The `<input>` has no `maxLength` attribute.

### Why it matters
A user (or a bot, or a heavy object resting on a keyboard) can paste a 100,000-character string into the input. While `App.css` has `word-break: break-word` to prevent the card from expanding horizontally, there is no vertical limit. The card will stretch thousands of pixels tall, destroying the layout and potentially causing the browser to lag while trying to render the massive DOM node.

### The fix
Add a reasonable maximum length to the native input element.
```tsx
<input
  type="text"
  maxLength={200}
  placeholder="What needs doing?"
  /* ... */
/>
```

---

## 5. Missing Native HTML5 Validation

**Severity:** Low (KISS / Progressive Enhancement)

### What's wrong
The app prevents empty tasks purely via JavaScript:
```tsx
if (!title) return
```

### Why it matters
While the JavaScript guard clause is good, it provides zero feedback to the user. If they accidentally click "Add" with an empty input, nothing happens. By leveraging HTML5, we can give them a localized, native error tooltip for free.

### The fix
Combine this with the `<form>` fix above. Add the `required` attribute to the input.
```tsx
<input
  type="text"
  required
  placeholder="What needs doing?"
  /* ... */
/>
```
Now, if the user clicks submit while empty, the browser pauses the form submission and displays a native tooltip like "Please fill out this field", providing immediate UI feedback without writing a single line of state management.
