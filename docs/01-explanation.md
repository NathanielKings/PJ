# 🍳 Wahala Sorter — Explained Like You're Seven

> "Wahala" means "trouble" or "problem" in Nigerian Pidgin.
> This app helps you sort your wahala into three piles:
> things to do **now**, things to do **soon**, and things to do **later**.

---

## Table of Contents

1. [package.json — The Shopping List](#1-packagejson--the-shopping-list)
2. [index.html — The Front Door](#2-indexhtml--the-front-door)
3. [vite.config.ts — The Engine Key](#3-viteconfigts--the-engine-key)
4. [tsconfig.json — The Grammar Teacher](#4-tsconfigjson--the-grammar-teacher)
5. [src/main.tsx — The Starter Motor](#5-srcmaintsx--the-starter-motor)
6. [src/App.tsx — The Brain](#6-srcapptsx--the-brain)
7. [src/App.css — The Fancy Clothes](#7-srcappcss--the-fancy-clothes)

---

## 1. package.json — The Shopping List

Imagine you want to bake a cake. Before you start, you write down all the
ingredients you need. `package.json` is that shopping list. Node (the kitchen)
reads this list and fetches everything.

```json
{
  "name": "pj",
  "private": true,
  "version": "0.0.0",
  "type": "module",
```

| Line | What it means (like you're seven) |
|------|-----------------------------------|
| `"name": "pj"` | The name of our project. Short for "project". |
| `"private": true` | "Please don't accidentally publish this to the internet." It's a safety lock. |
| `"version": "0.0.0"` | Version number. `0.0.0` means "we haven't even started counting yet." |
| `"type": "module"` | Tells Node: "Use the modern `import`/`export` way of sharing code, not the old `require` way." Like saying "use a microwave, not a campfire." |

```json
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
```

| Script | What typing `npm run <name>` does |
|--------|----------------------------------|
| `"dev"` | Starts a little web server on your computer so you can see the app in your browser. Every time you save a file, the page refreshes like magic. |
| `"build"` | First runs `tsc` (TypeScript Compiler — the grammar teacher) to check for mistakes, then runs `vite build` to squish all the files into a tiny final package ready for the internet. |
| `"preview"` | Lets you peek at the squished final version before sending it out. Like a dress rehearsal. |

```json
  "devDependencies": {
    "@types/react": "^19.2.14",
    "@types/react-dom": "^19.2.3",
    "@vitejs/plugin-react": "^6.0.2",
    "typescript": "~6.0.2",
    "vite": "^8.0.12"
  },
```

**devDependencies** are tools we only need while building the app — not when it's
running in someone's browser. Like a hammer and nails: you need them to build the
house, but you don't leave them inside the living room.

| Package | What it does |
|---------|-------------|
| `@types/react` | React speaks JavaScript. TypeScript also wants to understand React's words. This is a dictionary that teaches TypeScript all of React's special words. |
| `@types/react-dom` | Same thing, but for ReactDOM (the part of React that puts things on the screen). |
| `@vitejs/plugin-react` | A plugin for Vite (our build tool). Lets Vite understand React's special `.tsx` files. |
| `typescript` | The grammar teacher. Checks your code for silly mistakes before it runs. |
| `vite` | The super-fast build tool. Like a magical blender that turns your code files into a website. |

```json
  "dependencies": {
    "react": "^19.2.6",
    "react-dom": "^19.2.6"
  }
```

**dependencies** are things the app actually needs while it's running. These get
sent to the user's browser.

| Package | What it does |
|---------|-------------|
| `react` | The library that lets us build the page out of little reusable LEGO bricks called **components**. |
| `react-dom` | The bridge between React and the actual web page (the DOM — Document Object Model). React thinks in components; react-dom turns those thoughts into real HTML the browser can show. |

The `^` in `^19.2.6` means "version 19.2.6 or any newer version that doesn't
break things." The `~` in `~6.0.2` is stricter — "version 6.0.2 or any tiny
patch update, but not 6.1.0."

---

## 2. index.html — The Front Door

This is the first file the browser opens. Every website starts with an HTML file.

```html
<!doctype html>
```

| Line | Meaning |
|------|---------|
| `<!doctype html>` | "Dear browser, this is an HTML5 document. Please don't use weird old rules." |

```html
<html lang="en">
```

| Line | Meaning |
|------|---------|
| `<html lang="en">` | The beginning of the web page. `lang="en"` tells screen readers "this page is in English." |

```html
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Wahala Sorter</title>
  </head>
```

| Line | Meaning |
|------|---------|
| `<head>` | The head of the page. Like your brain — it holds information *about* the page, not the stuff you see. |
| `<meta charset="UTF-8" />` | "Use the UTF-8 alphabet so emojis and special letters work." |
| `<link rel="icon" ... />` | The tiny icon that appears on the browser tab. |
| `<meta name="viewport" ... />` | "Make the page look right on phones." Without this, phones would zoom way out and everything would be tiny. |
| `<title>Wahala Sorter</title>` | The text on the browser tab. |

```html
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
```

| Line | Meaning |
|------|---------|
| `<body>` | The body of the page. Everything you can actually *see* goes in here. |
| `<div id="app"></div>` | An empty box. Like an empty picture frame. React will later paint our entire app inside this box. |
| `<script type="module" ...>` | "Load the file `src/main.tsx` and run it." `type="module"` means modern JavaScript with `import`/`export`. |

```html
</html>
```

| Line | Meaning |
|------|---------|
| `</html>` | "That's the end of the page." |

---

## 3. vite.config.ts — The Engine Key

Vite is the tool that builds our app. This file tells Vite how to do its job.

```ts
import { defineConfig } from 'vite'
```

| Line | Meaning |
|------|---------|
| `import { defineConfig } from 'vite'` | Grab the `defineConfig` helper from Vite. `defineConfig` is like a smart form — it gives you autocomplete and type-checking while you write your Vite settings. The curly braces `{ }` mean "only grab the thing called `defineConfig`, not everything." |

```ts
import react from '@vitejs/plugin-react'
```

| Line | Meaning |
|------|---------|
| `import react from '@vitejs/plugin-react'` | Grab the React plugin for Vite. Without this, Vite wouldn't know how to handle `.tsx` files (files that contain both TypeScript and HTML-like JSX). |

```ts
export default defineConfig({
  plugins: [react()],
})
```

| Line | Meaning |
|------|---------|
| `export default` | "Make this available for anyone who imports this file." `default` means it's the main thing this file exports. |
| `defineConfig({...})` | Call the helper with our settings inside. |
| `plugins: [react()]` | The list of plugins Vite should use. `react()` creates the React plugin instance. The square brackets `[ ]` mean a list (array). |

---

## 4. tsconfig.json — The Grammar Teacher

TypeScript is like a strict English teacher who checks your grammar before you
hand in your homework. This file tells the teacher what rules to follow.

```json
{
  "compilerOptions": {
```

| Line | Meaning |
|------|---------|
| `"compilerOptions"` | Settings for the TypeScript compiler (the grammar checking engine). |

```json
    "target": "es2023",
```

| Line | Meaning |
|------|---------|
| `"target": "es2023"` | "Convert my code into the ES2023 version of JavaScript." ES2023 is the 2023 edition. Think of it like "translate my fancy words into words a browser born in 2023 can understand." |

```json
    "module": "esnext",
```

| Line | Meaning |
|------|---------|
| `"module": "esnext"` | Use the newest module system (the `import`/`export` way of sharing code). |

```json
    "lib": ["ES2023", "DOM"],
```

| Line | Meaning |
|------|---------|
| `"lib": ["ES2023", "DOM"]` | "Assume these libraries exist." `ES2023` means modern JavaScript features are available. `DOM` means browser things like `document`, `window`, and `addEventListener` exist. Without `DOM`, TypeScript would say "I don't know what a `div` is!" |

```json
    "types": ["vite/client"],
```

| Line | Meaning |
|------|---------|
| `"types": ["vite/client"]` | Include Vite's special type definitions. This teaches TypeScript about Vite-only features like `import.meta.env` (reading environment variables). |

```json
    "skipLibCheck": true,
```

| Line | Meaning |
|------|---------|
| `"skipLibCheck": true` | "Don't check `.d.ts` files (type definition files from libraries) for mistakes." This makes the compiler much faster. We trust that the library authors wrote correct type definitions. |

```json
    "jsx": "react-jsx",
```

| Line | Meaning |
|------|---------|
| `"jsx": "react-jsx"` | Tells TypeScript how to handle HTML-like tags (JSX) in `.tsx` files. `"react-jsx"` means "use React's automatic JSX transform." In old React you had to write `import React from 'react'` in every file. With this setting, you don't need to anymore — it's automatic. |

**Bundler mode** settings:

```json
    "moduleResolution": "bundler",
```

| Line | Meaning |
|------|---------|
| `"moduleResolution": "bundler"` | "Resolve imports the way a bundler (like Vite) would." This is faster and more modern than the old Node.js way. |

```json
    "allowImportingTsExtensions": true,
```

| Line | Meaning |
|------|---------|
| `"allowImportingTsExtensions": true` | "Allow `import` statements to include `.ts` and `.tsx` at the end of filenames." For example: `import App from './App.tsx'`. Some tools need this. |

```json
    "verbatimModuleSyntax": true,
```

| Line | Meaning |
|------|---------|
| `"verbatimModuleSyntax": true` | "If I write `import type`, only import the types (not the actual code). If I write just `import`, import the code." This makes sure unused type-only imports don't accidentally get included in the final JavaScript. |

```json
    "moduleDetection": "force",
```

| Line | Meaning |
|------|---------|
| `"moduleDetection": "force"` | "Treat every file as a module (not a global script)." This means `import`/`export` work everywhere, and variables in one file don't leak into another file. |

```json
    "noEmit": true,
```

| Line | Meaning |
|------|---------|
| `"noEmit": true` | "Only check for errors — don't actually produce JavaScript files." Vite handles the actual file generation; TypeScript is just the proofreader here. |

**Linting** settings (rules to catch mistakes):

```json
    "noUnusedLocals": true,
```

| Line | Meaning |
|------|---------|
| `"noUnusedLocals": true` | "If I create a variable inside a function and never use it, yell at me." Helps keep code clean. |

```json
    "noUnusedParameters": true,
```

| Line | Meaning |
|------|---------|
| `"noUnusedParameters": true` | "If a function receives a parameter but never touches it, yell at me." |

```json
    "erasableSyntaxOnly": true,
```

| Line | Meaning |
|------|---------|
| `"erasableSyntaxOnly": true` | "Only use TypeScript features that can be erased to produce valid JavaScript." Things like `type`, `interface`, and `as` casts are erasable. Things like `enum` (which generates actual runtime code) are not. This keeps things simple. |

```json
    "noFallthroughCasesInSwitch": true
```

| Line | Meaning |
|------|---------|
| `"noFallthroughCasesInSwitch": true` | "If a `case` in a `switch` statement doesn't have a `break`, yell at me." Forgetting `break` is a common bug. |

```json
  "include": ["src"]
```

| Line | Meaning |
|------|---------|
| `"include": ["src"]` | "Only check files inside the `src/` folder." Don't bother checking `vite.config.ts`, `package.json`, or anything else outside. |

---

## 5. src/main.tsx — The Starter Motor

This is the entry point. It's the first TypeScript file that runs, and its job is
to grab React, aim it at the empty `<div id="app">` in `index.html`, and pull the
trigger.

```tsx
import { StrictMode } from 'react'
```

| Line | Meaning |
|------|---------|
| `import { StrictMode } from 'react'` | Grab `StrictMode` from the React library. `StrictMode` is a safety net for development: it double-runs certain parts of your code to help you find accidental bugs (like functions that behave differently when called twice). It does nothing in production. The curly braces mean "just grab this one named thing." |

```tsx
import { createRoot } from 'react-dom/client'
```

| Line | Meaning |
|------|---------|
| `import { createRoot } from 'react-dom/client'` | Grab `createRoot` from `react-dom` (the bridge between React and the browser). `createRoot` is the function that plants a React tree into a real HTML element — like planting a seed in a pot. |

```tsx
import App from './App'
```

| Line | Meaning |
|------|---------|
| `import App from './App'` | Grab our `App` component from the file `App.tsx` in the same folder. `'./App'` means "starting from where I am (`.`), go into the current folder and find `App`." No curly braces because `App` is a **default export** (the main thing `App.tsx` gives to the world). |

```tsx
import './App.css'
```

| Line | Meaning |
|------|---------|
| `import './App.css'` | Import the CSS file. There's no variable name because we don't need one — we just want the styles to exist on the page. Vite sees this import and injects the CSS into the page automatically. |

```tsx
createRoot(document.getElementById('app')!).render(
```

| Part | Meaning |
|------|---------|
| `createRoot(...)` | Call the `createRoot` function. It takes one argument: the HTML element to plant into. |
| `document.getElementById('app')` | "Go to the web page (`document`), find the element whose `id` is `'app'`." This is the empty `<div id="app"></div>` from `index.html`. |
| `!` (exclamation mark) | The "non-null assertion." It's telling TypeScript: "I promise this element exists. Don't worry about it being `null`." Without it, TypeScript would complain: "What if there's no element with id `app`?!" |
| `.render(...)` | After creating the root, call `.render()` to paint React content inside it. |

```tsx
  <StrictMode>
    <App />
  </StrictMode>,
```

| Part | Meaning |
|------|---------|
| `<StrictMode>` | The opening tag of the safety net wrapper. Everything inside gets extra checks during development. |
| `<App />` | This is our main component — the whole Wahala Sorter app. The self-closing tag `<App />` is shorthand for `<App></App>`. It means "put the App component here." |
| `</StrictMode>` | The closing tag of the safety net. |
| `,` (comma) | Separates the first argument (the JSX) from the next argument... |

```tsx
)
```

| Part | Meaning |
|------|---------|
| `)` | The closing parenthesis of `render(`. The `.render()` function only takes one argument (the JSX), so the `)` ends it. |

**In plain words:** "Find the empty box called `app` in the web page, put React inside
it, turn on the safety checks, and show our Wahala Sorter app."

---

## 6. src/App.tsx — The Brain

This is where all the thinking happens. Every button click, every drag, every
piece of information lives here.

### 6.1 Imports

```tsx
import { useState, type DragEvent } from 'react'
```

| Part | Meaning |
|------|---------|
| `import { useState, type DragEvent } from 'react'` | Grab two things from React. `useState` with lowercase `use` is a **hook** (a magical memory box). `DragEvent` (prefixed with `type`) is a **type** — it describes the shape of drag-and-drop events. The `type` keyword tells TypeScript: "this is only for type-checking; erase it from the final JavaScript." |

### 6.2 Types and Interfaces (The Blueprints)

```tsx
type Column = 'Now' | 'Soon' | 'Later'
```

| Part | Meaning |
|------|---------|
| `type Column` | Define a new type called `Column`. A type is a label that describes what shape data has. |
| `= 'Now' \| 'Soon' \| 'Later'` | A **union type** (the `\|` means "or"). A `Column` can only be one of these three exact strings. If you try to set a column to `'Tomorrow'`, TypeScript will say "Nope! Not allowed!" This prevents typos. |

```tsx
interface Task {
  id: string
  title: string
  column: Column
  createdAt: number
}
```

| Part | Meaning |
|------|---------|
| `interface Task { ... }` | Define an interface (a blueprint) for what every task looks like. |
| `id: string` | Every task has an `id` (a unique name tag), and it must be a string. |
| `title: string` | Every task has a `title` (what the task says), and it must be a string. |
| `column: Column` | Every task belongs to exactly one column (`'Now'`, `'Soon'`, or `'Later'`). |
| `createdAt: number` | Every task has a creation timestamp (a big number representing milliseconds since January 1, 1970 — the computer's birthday). |

```tsx
const COLUMNS: Column[] = ['Now', 'Soon', 'Later']
```

| Part | Meaning |
|------|---------|
| `const COLUMNS` | Create a constant (a variable that never changes) called `COLUMNS`. |
| `: Column[]` | Type annotation: "this is a list of `Column` values." The `[]` means "array of." |
| `= ['Now', 'Soon', 'Later']` | The actual list. We use this to loop over and draw all three columns. |

### 6.3 Helper Functions (The Little Helpers)

```tsx
function formatTime(ts: number): string {
  const d = new Date(ts)
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}
```

| Line | Meaning |
|------|---------|
| `function formatTime(ts: number): string` | A function called `formatTime`. Takes `ts` (timestamp, a number). Returns a `string`. The `: string` after the parentheses is the return type annotation. |
| `const d = new Date(ts)` | Create a `Date` object from the timestamp. `new Date(1715947200000)` would become "May 17, 2026" inside `d`. |
| `return d.toLocaleTimeString(...)` | Convert the date into a time string like `"02:30 PM"`. `[]` means "use the browser's default language." `{ hour: '2-digit', minute: '2-digit' }` says "show the hour with 2 digits (e.g. 02) and the minute with 2 digits (e.g. 30)." This function is used for the `title` attribute (the tooltip that appears when you hover over the time). |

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

| Line | Meaning |
|------|---------|
| `function formatRelative(ts: number): string` | A function that turns a timestamp into human-friendly words like "just now" or "5m ago." |
| `const diff = Date.now() - ts` | `Date.now()` gives the current time as a number (milliseconds since 1970). Subtract the task's timestamp to get how many milliseconds old the task is. |
| `const mins = Math.floor(diff / 60000)` | Divide by 60,000 (because 60,000 milliseconds = 1 minute). `Math.floor` rounds down (e.g. 3.7 becomes 3). |
| `if (mins < 1) return 'just now'` | If less than 1 minute has passed, say "just now." |
| `if (mins < 60) return \`${mins}m ago\`` | If less than 60 minutes have passed, say something like "5m ago." The backticks `` ` `` create a **template literal**: `${mins}` gets replaced with the actual number. |
| `const hrs = Math.floor(mins / 60)` | Divide minutes by 60 to get hours. |
| `if (hrs < 24) return \`${hrs}h ago\`` | If less than 24 hours, say "3h ago." |
| `return \`${Math.floor(hrs / 24)}d ago\`` | Otherwise, say "2d ago." |

```tsx
let nextId = 1
```

| Part | Meaning |
|------|---------|
| `let nextId = 1` | A counter that sits *outside* the component. Every time we make a new task, we use this number as its ID and then add 1 to it. `let` (instead of `const`) means this variable *can* change. Because it's outside the function, it survives even when the component re-renders. |

> **Why not use `useState` for this?** If we put `nextId` inside `useState`, every
> time we create a task, the component would re-render and the counter would
> reset (React's state updates are batched). By putting it outside, the counter
> just keeps going up, no matter how many re-renders happen.

### 6.4 The App Component (The Star of the Show)

```tsx
export default function App() {
```

| Part | Meaning |
|------|---------|
| `export default` | "This function is the main thing this file gives to the world." Other files can `import App from './App'`. |
| `function App() {` | Define a React component called `App`. In React, a component is just a function that returns JSX (HTML-like tags). The capital `A` is important — React requires component names to start with a capital letter so it can tell them apart from normal HTML tags. |

### 6.5 The Three Memory Boxes (useState Hooks)

```tsx
  const [tasks, setTasks] = useState<Task[]>([])
```

| Part | Meaning |
|------|---------|
| `const [tasks, setTasks]` | **Array destructuring.** `useState` returns two things: the current value and a function to update it. We name them `tasks` (the thing) and `setTasks` (the setter). The square brackets `[ ]` on the left side unpack the two items into separate variables. |
| `= useState(...)` | Call the `useState` hook. A **hook** is a special React function that gives a component "memory" — it remembers values between renders. Rules: hooks must start with `use`, and can only be called at the top level of a component (never inside loops or conditions). |
| `<Task[]>([])` | The **generic type parameter** `<Task[]>` tells TypeScript: "this state holds a list of `Task` objects." The `([])` is the **initial value** — an empty list. |

**In plain words:** "Give me a magic box called `tasks` that starts empty. Every
time I use `setTasks`, the box updates and the screen redraws. The box can only
hold a list of `Task` things."

```tsx
  const [input, setInput] = useState('')
```

| Part | Meaning |
|------|---------|
| `const [input, setInput]` | A second magic box. `input` holds whatever the user is typing. |
| `= useState('')` | The initial value is an empty string `''`. |
| No `<string>`? | TypeScript is smart. Because the initial value is `''` (a string), TypeScript **infers** (guesses) that this state holds strings. We don't need to write `<string>` — it's automatic. This is called **type inference**. |

```tsx
  const [dragging, setDragging] = useState<string | null>(null)
```

| Part | Meaning |
|------|---------|
| `useState<string \| null>(null)` | A third magic box that holds either a string (the ID of the task being dragged) or `null` (nothing is being dragged). `string \| null` means "it's a string or it's null." `null` means "nothing" or "empty on purpose." The initial value is `null` because nothing is being dragged when the page loads. |
| Why `null`? | We can't use `''` (empty string) as "no drag" because `''` is a valid string. `null` clearly means "nothing at all." |

### 6.6 Event Handlers (The Button Pushers)

```tsx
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

| Line | Meaning |
|------|---------|
| `function addTask()` | A function with no parameters. It reads from the `input` state directly (closures — the function can see all variables in its parent scope). |
| `const title = input.trim()` | Take whatever is in the text box and trim whitespace (remove spaces from the start and end). `"  buy milk  "` becomes `"buy milk"`. |
| `if (!title) return` | If the trimmed string is empty, stop right here. `!` means "not." `!""` is `true`. This prevents adding blank tasks. |
| `setTasks(prev => [...prev, {...}])` | Call `setTasks` with an **updater function**. The updater function receives the previous state (`prev`) and returns the new state. `[...prev, {...}]` means "make a new list containing all the old tasks (`...prev`, the spread operator) plus one new task at the end." |

| Detail | Meaning |
|--------|---------|
| `prev` | The current list of tasks at the moment React processes this update. Always use the updater form (`prev => ...`) when the new state depends on the old state. Using `setTasks([...tasks, ...])` directly could be stale. |
| `...prev` | The **spread operator** (`...`). It "unpacks" the array: `[ ...[a, b], c ]` becomes `[a, b, c]`. |
| `id: String(nextId++)` | Convert `nextId` to a string, then increment it. `nextId++` uses the **post-increment** operator: use the current value, THEN add 1. So the first task gets id `"1"`, then `nextId` becomes 2. |
| `title,` | **Shorthand property.** Same as `title: title`. When the variable name matches the key name, you can write it once. |
| `column: 'Now'` | New tasks always start in the **Now** column. |
| `createdAt: Date.now()` | Call `Date.now()` to get the current timestamp (a number like 1715947200000). |
| `setInput('')` | Clear the text box by setting the input state to an empty string. The page re-renders and the input field goes blank. |

```tsx
  function deleteTask(id: string) {
    setTasks(prev => prev.filter(t => t.id !== id))
  }
```

| Line | Meaning |
|------|---------|
| `function deleteTask(id: string)` | Takes one parameter: the `id` of the task to remove. |
| `prev.filter(t => t.id !== id)` | `.filter()` creates a new array keeping only the items where the condition is true. `t => t.id !== id` means "for each task `t`, keep it only if its id is NOT equal to the id we want to delete." `!==` means "strictly not equal to." So the deleted task gets left out. |

> **Why not `.splice()`?** In React, you must **never** mutate (change in place) the
> state directly. You always create a brand new array/object and pass it to the
> setter. `.filter()` returns a new array without touching the old one.

```tsx
  function onDragStart(e: DragEvent, id: string) {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', id)
    setDragging(id)
  }
```

This fires when the user starts dragging a task card.

| Line | Meaning |
|------|---------|
| `function onDragStart(e: DragEvent, id: string)` | The `e` (event object) is passed by the browser. `DragEvent` is the TypeScript type for drag-and-drop events. The `id` is which task we're dragging. |
| `e.dataTransfer.effectAllowed = 'move'` | Tell the browser "this is a move action (not a copy or link)." This changes the cursor icon to show a move. |
| `e.dataTransfer.setData('text/plain', id)` | Stash the task's ID into the drag event's "backpack" (`dataTransfer`). `'text/plain'` is the data format. We're saying: "carry this ID as plain text." Other drop targets can read it later. |
| `setDragging(id)` | Remember which task is being dragged (so we can fade it out with CSS). |

```tsx
  function onDragEnd() {
    setDragging(null)
  }
```

| Line | Meaning |
|------|---------|
| `function onDragEnd()` | Fires when the user releases the mouse (whether the drop succeeded or not). |
| `setDragging(null)` | Clear the dragging state. No task is being dragged anymore, so remove the fade effect. |

```tsx
  function onDragOver(e: DragEvent) {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }
```

This fires repeatedly while a dragged item hovers over a drop zone.

| Line | Meaning |
|------|---------|
| `function onDragOver(e: DragEvent)` | Fires every few milliseconds while the cursor is over a column. |
| `e.preventDefault()` | **Crucial!** By default, browsers don't allow dropping on elements. Calling `preventDefault()` tells the browser "yes, I want to accept drops here." Without this, `onDrop` never fires. |
| `e.dataTransfer.dropEffect = 'move'` | Show the "move" cursor while hovering over the column. |

```tsx
  function onDrop(e: DragEvent, column: Column) {
    e.preventDefault()
    const id = e.dataTransfer.getData('text/plain')
    setTasks(prev =>
      prev.map(t => (t.id === id ? { ...t, column } : t)),
    )
    setDragging(null)
  }
```

This fires when the user drops a task onto a column.

| Line | Meaning |
|------|---------|
| `function onDrop(e: DragEvent, column: Column)` | `column` is which column the task was dropped onto (passed from the JSX). |
| `e.preventDefault()` | Some browsers have default drop behavior (like navigating to a URL). Prevent that. |
| `const id = e.dataTransfer.getData('text/plain')` | Retrieve the task ID from the drag event's backpack. This is the same ID we stashed in `onDragStart`. |
| `setTasks(prev => prev.map(t => (t.id === id ? { ...t, column } : t)))` | Update the task list. `.map()` creates a new array by transforming each item. For each task `t`: if its ID matches the dragged ID, create a new task object with the column changed (`{ ...t, column }` — spread the old task properties, then override `column`). Otherwise, keep the task unchanged (`: t`). |
| `setDragging(null)` | Clear the dragging state. |

> **Why `{ ...t, column }` instead of `t.column = column`?** Because `t.column = column`
> would mutate the original object. In React, state must be **immutable**
> (unchangeable). We always create copies instead.

```tsx
  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') addTask()
  }
```

| Line | Meaning |
|------|---------|
| `function handleKeyDown(e: React.KeyboardEvent)` | Fires when the user presses any key while the input is focused. `React.KeyboardEvent` is React's wrapper around the browser's keyboard event — it adds extra type safety for JSX. |
| `if (e.key === 'Enter') addTask()` | If the pressed key is the Enter key, call `addTask()`. This lets users add tasks without clicking the button. |

### 6.7 The JSX (What the User Sees)

```tsx
  return (
    <div className="app">
```

| Part | Meaning |
|------|---------|
| `return (` | Components must **return** JSX. The parentheses `(` allow the JSX to span multiple lines. Without them, JavaScript's automatic semicolon insertion might end the return early. |
| `<div className="app">` | A `<div>` (division — a box). `className` is React's version of the HTML `class` attribute. It's called `className` because `class` is a reserved word in JavaScript. `"app"` matches the CSS class `.app`. |

```tsx
      <header>
        <h1>Wahala Sorter</h1>
```

| Part | Meaning |
|------|---------|
| `<header>` | An HTML5 semantic element meaning "the top section of the page." Screen readers and search engines use this to understand the page structure. |
| `<h1>Wahala Sorter</h1>` | The main heading. `h1` is the most important heading level. |

```tsx
        <div className="add-bar">
          <input
            type="text"
            placeholder="What needs doing?"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button onClick={addTask}>Add</button>
        </div>
      </header>
```

| Part | Meaning |
|------|---------|
| `<div className="add-bar">` | A wrapper box for the input and button, styled as a horizontal bar. |
| `<input type="text"` | A text input field. |
| `placeholder="What needs doing?"` | The grey hint text shown when the field is empty. Disappears when the user starts typing. |
| `value={input}` | **Controlled component pattern.** The input's value is driven by React state, not the DOM. Every keystroke triggers `onChange`, which updates `input`, which re-renders with the new `value`. This creates a one-way data flow: user types → onChange fires → setInput updates state → React re-renders → input shows new value. |
| `onChange={e => setInput(e.target.value)}` | When the user types, grab the current value from the event target (`e.target` is the input element, `.value` is its text) and put it into state. `e => ...` is an **arrow function** — a shorter way to write `function(e) { ... }`. |
| `onKeyDown={handleKeyDown}` | Call `handleKeyDown` whenever a key is pressed inside this input. No arrow function needed because `handleKeyDown` already accepts an event parameter. |
| `<button onClick={addTask}>Add</button>` | A button labeled "Add." `onClick={addTask}` — when clicked, call the `addTask` function. No `()` after `addTask` because we're passing the function itself, not calling it immediately. |

```tsx
      <main className="board">
        {COLUMNS.map(col => {
```

| Part | Meaning |
|------|---------|
| `<main className="board">` | Another HTML5 semantic element — the main content area. |
| `{COLUMNS.map(col => {` | We're now inside **JSX curly braces** `{ }`, which means we've switched from HTML-mode back to JavaScript-mode. `.map()` loops over the `COLUMNS` array (`['Now', 'Soon', 'Later']`). For each `col`, the arrow function runs and returns some JSX. The result is three columns rendered side by side. |

```tsx
          const colTasks = tasks.filter(t => t.column === col)
```

| Part | Meaning |
|------|---------|
| `const colTasks = tasks.filter(t => t.column === col)` | From the full list of tasks, keep only the ones whose `column` property matches the current column. For `col = 'Now'`, this gives us all the "Now" tasks. This is **derived state** — computed from existing state, not stored separately. |

```tsx
          return (
            <section
              key={col}
              className={`column column-${col.toLowerCase()}`}
              onDragOver={onDragOver}
              onDrop={e => onDrop(e, col)}
            >
```

| Part | Meaning |
|------|---------|
| `return (` | Each `.map()` iteration must return JSX. |
| `<section key={col}>` | A `<section>` element. **`key={col}`** is required by React whenever you render a list of elements. Keys help React identify which items changed, were added, or were removed. `col` is unique (`'Now'`, `'Soon'`, `'Later'`) so it's a perfect key. |
| `className={\`column column-${col.toLowerCase()}\`}` | A template literal creating class names like `"column column-now"`, `"column column-soon"`, etc. This lets us color each column differently in CSS. |
| `onDragOver={onDragOver}` | When something is dragged over this section, call `onDragOver` (which calls `preventDefault()` to allow dropping). |
| `onDrop={e => onDrop(e, col)}` | When something is dropped here, call `onDrop` with the event and which column this is. We use an arrow function `e => ...` because we need to pass the `col` argument *in addition to* the event. |

```tsx
              <h2 className="column-heading">{col}</h2>
```

| Part | Meaning |
|------|---------|
| `<h2 className="column-heading">{col}</h2>` | A second-level heading showing the column name ("Now", "Soon", or "Later"). The `{col}` inside JSX means "insert the value of the variable `col` here." |

```tsx
              {colTasks.length === 0 && (
                <p className="empty-hint">Drop tasks here</p>
              )}
```

| Part | Meaning |
|------|---------|
| `{colTasks.length === 0 && (...)}` | **Conditional rendering with short-circuit evaluation.** If the list is empty (`length === 0`), the `&&` continues to the right side and renders the `<p>`. If not empty, the expression short-circuits to `false` and React renders nothing. React doesn't render `false`, `null`, or `undefined` — they just disappear. |
| `<p className="empty-hint">Drop tasks here</p>` | A gentle grey message shown only when the column is empty. |

```tsx
              {colTasks.map(task => (
```

| Part | Meaning |
|------|---------|
| `{colTasks.map(task => (` | Loop over this column's tasks. For each `task`, render a card. |

```tsx
                <div
                  key={task.id}
                  className={`card${dragging === task.id ? ' dragging' : ''}`}
                  draggable
                  onDragStart={e => onDragStart(e, task.id)}
                  onDragEnd={onDragEnd}
                >
```

| Part | Meaning |
|------|---------|
| `<div key={task.id}>` | Use `task.id` as the React key (each task has a unique id). |
| `className={\`card${dragging === task.id ? ' dragging' : ''}\`}` | A **ternary operator** inside a template literal. If this task is currently being dragged (`dragging === task.id`), add the class `' dragging'` (which makes it semi-transparent in CSS). Otherwise, add nothing (`''`). The backticks and `${}` combine the strings. |
| `draggable` | An HTML attribute that makes this element draggable. Without it, drag-and-drop doesn't work. Just putting the word there (without `={true}`) is the same as `draggable={true}` in JSX shorthand. |
| `onDragStart={e => onDragStart(e, task.id)}` | When dragging starts, call `onDragStart` with the event and this task's ID. Arrow function needed to pass `task.id`. |
| `onDragEnd={onDragEnd}` | When dragging ends (mouse released), call `onDragEnd`. No extra args needed, so we pass the function directly. |

```tsx
                  <div className="card-body">
                    <span className="card-title">{task.title}</span>
                    <span className="card-column">{task.column}</span>
                  </div>
```

| Part | Meaning |
|------|---------|
| `<div className="card-body">` | The top half of the card. |
| `<span className="card-title">{task.title}</span>` | Show the task's title. `<span>` is an inline container (unlike `<div>` which is a block). |
| `<span className="card-column">{task.column}</span>` | Show a small colored badge with the column name ("Now", "Soon", or "Later"). |

```tsx
                  <div className="card-footer">
                    <span className="card-time" title={formatTime(task.createdAt)}>
                      {formatRelative(task.createdAt)}
                    </span>
                    <button
                      className="card-delete"
                      onClick={() => deleteTask(task.id)}
                      aria-label="Delete task"
                    >
                      &times;
                    </button>
                  </div>
```

| Part | Meaning |
|------|---------|
| `<div className="card-footer">` | The bottom half of the card. |
| `<span className="card-time" title={formatTime(task.createdAt)}>` | Show the relative time ("5m ago"). The `title` attribute creates a tooltip on hover showing the exact time ("02:30 PM"). |
| `{formatRelative(task.createdAt)}` | Call the helper to convert the timestamp into "just now", "5m ago", etc. |
| `<button className="card-delete"` | The delete button. |
| `onClick={() => deleteTask(task.id)}` | When clicked, delete this task. Arrow function needed to pass `task.id`. Without the arrow function wrapper, `deleteTask(task.id)` would execute immediately during render, not on click. |
| `aria-label="Delete task"` | Accessibility: tells screen readers what this button does, since the visible content is just "×" (which a screen reader can't meaningfully read). |
| `&times;` | An HTML entity for the multiplication sign "×", which looks like a close/delete icon. |

```tsx
                </div>
              ))}
            </section>
          )
        })}
      </main>
    </div>
  )
}
```

| Part | Meaning |
|------|---------|
| `))}` | Closes the inner `.map()` (`colTasks.map`) and its arrow function. |
| `</section>` | Closes the column section. |
| `)` | Closes the outer `.map()` arrow function. |
| `})}` | Closes the outer `.map()` call and the JSX expression. |
| `</main>` | Closes the main content area. |
| `</div>` | Closes the app wrapper. |
| `)` | Closes the `return (...)` statement. |
| `}` | Closes the `App` function. |

---

## 7. src/App.css — The Fancy Clothes

CSS is what makes the app look nice instead of like a boring Word document. Let's
go through every section.

### 7.1 The Global Reset

```css
*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}
```

| Line | Meaning |
|------|---------|
| `*` | The universal selector — means "everything on the page." |
| `*, *::before, *::after` | "Every element, plus their `::before` and `::after` pseudo-elements (invisible boxes that CSS can create)." |
| `box-sizing: border-box;` | Changes how width/height is calculated. By default, if you say `width: 100px` and add `padding: 10px`, the total is 120px (width + left padding + right padding). With `border-box`, padding and border are included in the 100px. Much easier to work with. |
| `margin: 0;` | Remove all default margins. Browsers add margins to headings and paragraphs by default — we want to control spacing ourselves. |
| `padding: 0;` | Remove all default padding. |

### 7.2 Custom Properties (CSS Variables)

```css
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
```

| Part | Meaning |
|------|---------|
| `:root` | A pseudo-class that targets the `<html>` element — the root of the document. Variables defined here are available everywhere on the page. |
| `--bg: #f7f5f2;` | A **custom property** (CSS variable). `--bg` is the page background color — a warm off-white (like cream paper). |
| `--card-bg: #ffffff;` | Pure white for card backgrounds. |
| `--text: #3d3942;` | Main text color — a dark purple-grey (softer than pure black). |
| `--text-muted: #948f99;` | Muted/dim text for secondary information like timestamps. |
| `--border: #e6e2dc;` | Border color — a light warm grey. |
| `--input-border: #d4d0c9;` | Slightly darker border for input fields. |
| `--now: #c88b6a;` | Terracotta (warm orange-brown) — the accent color for the Now column. |
| `--now-bg: #fef5ef;` | Very light peach — background for Now badges. |
| `--soon: #5d9b7c;` | Sage green — accent for the Soon column. |
| `--soon-bg: #f0faf4;` | Very light mint — background for Soon badges. |
| `--later: #5d83a8;` | Muted blue — accent for the Later column. |
| `--later-bg: #f0f6fc;` | Very light blue — background for Later badges. |
| `--danger: #d96b6b;` | Soft red for the delete button hover state. |

```css
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  font-size: 16px;
  line-height: 1.5;
  color: var(--text);
  background: var(--bg);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
```

| Line | Meaning |
|------|---------|
| `font-family: system-ui, ...` | Use the operating system's default font. `system-ui` is a generic that picks the best font for the OS. The fallbacks after commas are tried in order if the first one isn't available. |
| `font-size: 16px;` | Base font size. 16px is the browser default and a comfortable reading size. |
| `line-height: 1.5;` | Line spacing as a multiplier. A value without units (like `1.5`) means 1.5× the font size. So lines are 24px tall (16 × 1.5). |
| `color: var(--text);` | Use the `--text` variable for text color. `var(--text)` reads the variable we defined above. |
| `background: var(--bg);` | Use the `--bg` variable for the page background. |
| `-webkit-font-smoothing: antialiased;` | Smooth font rendering in WebKit browsers (Chrome, Safari). Makes text look nicer on macOS. |
| `-moz-osx-font-smoothing: grayscale;` | Smooth font rendering in Firefox on macOS. The `-moz` prefix means "Firefox-only." |

### 7.3 Body and App Container

```css
body {
  min-height: 100vh;
}

#app {
  min-height: 100vh;
}

.app {
  max-width: 1024px;
  margin: 0 auto;
  padding: 32px 24px 64px;
}
```

| Line | Meaning |
|------|---------|
| `body { min-height: 100vh; }` | Make the `<body>` at least as tall as the viewport (`100vh` = 100% of the viewport height). Prevents the background from cutting off on short pages. |
| `#app { min-height: 100vh; }` | Same for the React root element (`#` means "id selector" — targets `id="app"`). |
| `.app { max-width: 1024px; }` | `.` means "class selector." Don't let the content get wider than 1024 pixels — keeps it readable on ultra-wide monitors. |
| `margin: 0 auto;` | `0` top/bottom margin, `auto` left/right margin. `auto` evenly splits remaining horizontal space, centering the element. |
| `padding: 32px 24px 64px;` | Inner spacing: 32px on top, 24px on left/right, 64px on bottom. (CSS shorthand order: top, right, bottom, left — clockwise.) |

### 7.4 Header and Add Bar

```css
header {
  text-align: center;
  margin-bottom: 40px;
}
```

| Line | Meaning |
|------|---------|
| `text-align: center;` | Center the text inside the header. |
| `margin-bottom: 40px;` | 40 pixels of breathing room below the header before the columns start. |

```css
header h1 {
  font-size: 28px;
  font-weight: 600;
  color: var(--text);
  letter-spacing: -0.5px;
  margin-bottom: 24px;
}
```

| Line | Meaning |
|------|---------|
| `header h1` | A **descendant selector.** Target `<h1>` elements that are inside `<header>`. More specific than just `h1`. |
| `font-size: 28px;` | Title size. |
| `font-weight: 600;` | Semi-bold. Font-weight ranges from 100 (thin) to 900 (black). `400` = normal, `700` = bold. |
| `letter-spacing: -0.5px;` | Slightly tighten the space between letters for a more polished heading look. |
| `margin-bottom: 24px;` | Space below the heading before the input bar. |

```css
.add-bar {
  display: flex;
  gap: 10px;
  max-width: 480px;
  margin: 0 auto;
}
```

| Line | Meaning |
|------|---------|
| `.add-bar` | Styles for the `<div>` containing the input and button. |
| `display: flex;` | Turn this into a **flex container.** Its children (input and button) will line up in a row. Flexbox is a one-dimensional layout system. |
| `gap: 10px;` | Put 10 pixels between each child element. |
| `max-width: 480px;` | Don't let the bar get wider than 480px. |
| `margin: 0 auto;` | Center horizontally. |

```css
.add-bar input {
  flex: 1;
  padding: 10px 16px;
  font-size: 15px;
  border: 1.5px solid var(--input-border);
  border-radius: 8px;
  background: var(--card-bg);
  color: var(--text);
  outline: none;
  transition: border-color 0.2s;
}
```

| Line | Meaning |
|------|---------|
| `flex: 1;` | "Take up all remaining space in the flex container." The input stretches, the button stays at its natural width. |
| `padding: 10px 16px;` | 10px top/bottom, 16px left/right. |
| `border: 1.5px solid var(--input-border);` | A thin grey border. `solid` means a continuous line (not dashed or dotted). |
| `border-radius: 8px;` | Round the corners by 8 pixels. |
| `outline: none;` | Remove the browser's default focus outline (we'll style focus differently). |
| `transition: border-color 0.2s;` | When `border-color` changes, animate it smoothly over 0.2 seconds (used by the `:focus` rule below). |

```css
.add-bar input:focus {
  border-color: var(--text-muted);
}

.add-bar input::placeholder {
  color: var(--text-muted);
}
```

| Line | Meaning |
|------|---------|
| `:focus` | A **pseudo-class.** Applies when the input is focused (clicked into). Darkens the border to show it's active. |
| `::placeholder` | A **pseudo-element.** Styles the placeholder text ("What needs doing?"). The double colon `::` distinguishes pseudo-elements from pseudo-classes (`:hover`, `:focus`). |

```css
.add-bar button {
  padding: 10px 22px;
  font-size: 15px;
  font-weight: 500;
  border: none;
  border-radius: 8px;
  background: var(--text);
  color: #fff;
  cursor: pointer;
  transition: opacity 0.2s;
}

.add-bar button:hover {
  opacity: 0.85;
}
```

| Line | Meaning |
|------|---------|
| `background: var(--text);` | Dark button background (same color as the main text). |
| `color: #fff;` | White text on the dark background. `#fff` is short for `#ffffff`. |
| `cursor: pointer;` | Show the hand cursor (👆) when hovering over the button. |
| `transition: opacity 0.2s;` | Smooth fade animation. |
| `:hover` | Pseudo-class: applies when the mouse hovers over the button. |
| `opacity: 0.85;` | Make the button slightly transparent on hover, giving a subtle "pressed" feedback. |

### 7.5 The Board (3-Column Layout)

```css
.board {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  align-items: start;
}
```

| Line | Meaning |
|------|---------|
| `display: grid;` | Turn this into a **CSS Grid** container. Grid is a two-dimensional layout system (unlike Flexbox which is one-dimensional). |
| `grid-template-columns: repeat(3, 1fr);` | Create 3 equal columns. `repeat(3, 1fr)` is shorthand for `1fr 1fr 1fr`. `fr` means "fraction" — each column gets one fraction of the available space. All three fractions are equal, so the columns are equally wide. |
| `gap: 20px;` | 20 pixels between each column. |
| `align-items: start;` | Align items to the top of each grid cell (not stretch to fill). If one column is taller, the others don't stretch. |

### 7.6 Columns

```css
.column {
  background: var(--card-bg);
  border-radius: 12px;
  border: 1.5px solid var(--border);
  padding: 20px;
  min-height: 300px;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.column:hover {
  border-color: #d0ccc5;
}
```

| Line | Meaning |
|------|---------|
| `border-radius: 12px;` | Rounded corners (bigger radius = rounder). |
| `min-height: 300px;` | Even an empty column is at least 300px tall (so it's big enough to drop onto). |
| `transition: border-color 0.2s, box-shadow 0.2s;` | Animate two properties for smooth hover effects. |
| `border-color: #d0ccc5;` | Darken the border slightly on hover to give visual feedback. |

### 7.7 Column Headings

```css
.column-heading {
  font-size: 14px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 2px solid transparent;
}
```

| Line | Meaning |
|------|---------|
| `text-transform: uppercase;` | Make all letters CAPITAL. |
| `letter-spacing: 0.6px;` | Spread the letters apart slightly — common with uppercase text for readability. |
| `border-bottom: 2px solid transparent;` | An invisible bottom border (reserves the space). Each column overrides the color next. |

```css
.column-now .column-heading {
  color: var(--now);
  border-bottom-color: var(--now);
}

.column-soon .column-heading {
  color: var(--soon);
  border-bottom-color: var(--soon);
}

.column-later .column-heading {
  color: var(--later);
  border-bottom-color: var(--later);
}
```

| Line | Meaning |
|------|---------|
| `.column-now .column-heading` | A descendant selector: "find `.column-heading` inside `.column-now`." Overrides the heading color and border to match the column's accent color. |

### 7.8 Empty Hint

```css
.empty-hint {
  color: var(--text-muted);
  font-size: 14px;
  text-align: center;
  padding: 32px 0;
  user-select: none;
}
```

| Line | Meaning |
|------|---------|
| `user-select: none;` | Prevents the user from accidentally selecting the "Drop tasks here" text with their mouse. Since it's just a hint, selecting it is distracting. |

### 7.9 Task Cards

```css
.card {
  background: var(--card-bg);
  border: 1.5px solid var(--border);
  border-radius: 8px;
  padding: 14px 16px;
  margin-bottom: 10px;
  cursor: grab;
  transition: box-shadow 0.2s, border-color 0.2s, opacity 0.2s;
}
```

| Line | Meaning |
|------|---------|
| `cursor: grab;` | Show the "grab" hand cursor (✋ open hand) — hints that the card is draggable. |
| `margin-bottom: 10px;` | Space between cards in the same column. |

```css
.card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  border-color: #d0ccc5;
}

.card:active {
  cursor: grabbing;
}

.card.dragging {
  opacity: 0.4;
}
```

| Line | Meaning |
|------|---------|
| `box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);` | Add a subtle shadow on hover: 0 horizontal offset, 2px down, 8px blur, black with 6% opacity. This creates a "lifted" effect. |
| `:active` | Pseudo-class: applies while the card is being clicked/dragged. Changes cursor to `grabbing` (closed fist ✊). |
| `.card.dragging` | A compound class selector (no space): the element must have BOTH `card` AND `dragging` classes. Makes the card semi-transparent so you can "see through" it while dragging. |

### 7.10 Card Body (Title + Badge)

```css
.card-body {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}
```

| Line | Meaning |
|------|---------|
| `display: flex;` | Flexbox row for the title and badge. |
| `align-items: center;` | Vertically center the items. |
| `justify-content: space-between;` | Push the title to the left and the badge to the right. |

```css
.card-title {
  font-size: 15px;
  font-weight: 500;
  word-break: break-word;
}
```

| Line | Meaning |
|------|---------|
| `word-break: break-word;` | If a really long word doesn't fit, break it mid-word instead of overflowing. Prevents the card from spilling out of the column. |

```css
.card-column {
  flex-shrink: 0;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  padding: 2px 8px;
  border-radius: 100px;
}
```

| Line | Meaning |
|------|---------|
| `flex-shrink: 0;` | Never let this badge shrink — always show it at full size, even if the title is very long. |
| `border-radius: 100px;` | A very large border-radius creates a pill shape (fully rounded ends). Any radius larger than half the height makes a perfect pill. |

```css
.column-now .card-column {
  background: var(--now-bg);
  color: var(--now);
}

.column-soon .card-column {
  background: var(--soon-bg);
  color: var(--soon);
}

.column-later .card-column {
  background: var(--later-bg);
  color: var(--later);
}
```

| Line | Meaning |
|------|---------|
| These rules color the badge to match its parent column. E.g., a "Now" badge in the "Now" column is terracotta with a light peach background. |

### 7.11 Card Footer (Timestamp + Delete Button)

```css
.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-time {
  font-size: 12px;
  color: var(--text-muted);
}
```

| Line | Meaning |
|------|---------|
| Another flex row — timestamp on the left, delete button on the right. |
| Timestamp is small (12px) and muted grey — it's secondary information. |

```css
.card-delete {
  background: none;
  border: none;
  font-size: 18px;
  color: var(--text-muted);
  cursor: pointer;
  padding: 0 2px;
  line-height: 1;
  border-radius: 4px;
  transition: color 0.15s, background 0.15s;
}

.card-delete:hover {
  color: var(--danger);
  background: #fef0f0;
}
```

| Line | Meaning |
|------|---------|
| `background: none;` | Remove default button background. |
| `border: none;` | Remove default button border. |
| `line-height: 1;` | Tight line height (exactly the font size) so the "×" sits neatly. |
| `transition: color 0.15s, background 0.15s;` | Quick fade for hover effect (0.15s is fast — feels snappy). |
| `:hover` — Turn red and get a faint red background on hover. The user knows "this is dangerous — clicking will delete." |

### 7.12 Mobile Responsiveness

```css
@media (max-width: 700px) {
  .board {
    grid-template-columns: 1fr;
  }

  .app {
    padding: 20px 16px 48px;
  }

  header h1 {
    font-size: 24px;
  }
}
```

| Line | Meaning |
|------|---------|
| `@media (max-width: 700px)` | A **media query.** "When the screen is 700px wide or narrower, apply these rules." |
| `grid-template-columns: 1fr;` | Switch from 3 columns to 1 column. On a phone, three columns would be too squished. Now they stack vertically. |
| `padding: 20px 16px 48px;` | Reduce the padding on mobile for more content space. |
| `font-size: 24px;` | Slightly smaller heading on mobile. |

---

## Summary: How Everything Fits Together

1. The browser opens `index.html`.
2. `<script type="module" src="/src/main.tsx">` tells the browser to load and run `main.tsx`.
3. `main.tsx` calls `createRoot()` to plant React into the `<div id="app">` box.
4. It renders `<App />` wrapped in `<StrictMode>` (safety checks).
5. `App` sets up three memory boxes (`useState`): `tasks` (the list), `input` (the text field), `dragging` (which card is mid-drag).
6. The page shows: a heading, an input + button, and three columns in a grid.
7. **Typing in the input →** `onChange` fires → `setInput` updates → input re-renders with new text.
8. **Clicking Add or pressing Enter →** `addTask()` runs → creates a new task object → `setTasks([...prev, newTask])` adds it → the columns re-render showing the new card.
9. **Dragging a card →** `onDragStart` stores the task ID in the event backpack → `setDragging(id)` fades the card.
10. **Dragging over a column →** `onDragOver` calls `preventDefault()` (allowing the drop).
11. **Dropping →** `onDrop` reads the task ID from the backpack → `.map()` updates the task's `column` → `setTasks(...)` causes re-render with the card in the new column.
12. **Clicking × →** `deleteTask(id)` → `.filter()` removes the task → `setTasks(...)` causes re-render without that card.
13. Vite handles hot reloading in development and bundles everything for production.
14. TypeScript watches over everything, catching mistakes before they happen.
