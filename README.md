# Todo Bloat

A deliberately simple todo application built as a hands-on sandbox for working with AI coding agents and spec-driven development (SDD) using OpenSpec.

## Why this project exists

I have around six years of experience writing code by hand. Before starting this project, my use of AI was limited to documentation, suggestions, and isolated code snippets. I had never worked with AI coding agents.

Todo Bloat is where I practice directing AI agents on real codebases and learning structured, spec-driven workflows with OpenSpec.

## Why the name "Todo Bloat"?

The name is intentional. This is not a production product, so I let it accumulate features and architectural layers that a small todo app would never strictly need, table-driven action dispatch, cursor-based undo/redo, generic toolbar components, and state-management refactors.

That "bloat" serves two purposes:

- **Testing agent adaptability:** observing how well an AI agent extends and refactors an existing codebase as conventions and complexity evolve.
- **Practicing architectural judgment:** an agent can implement individual pieces cleanly without knowing how to connect them naturally into a cohesive whole. Integrating those pieces into a sound architecture is my job.

## Data-oriented design over wrappers

Left to its defaults, an AI agent tends to write imperative, branch-heavy code and wrap it in layers of helper functions. In this project I deliberately push the design in the opposite direction, toward data-oriented tables and direct lookups:

- **Tables over switches and branches:** behavior is indexed by `ActionType` and `Dir` (`CREATE`, `APPLY`, `MOVES`) instead of `switch` statements or `if`/`else` chains. Adding an action adds a typed entry to a table rather than editing branching logic in several places.
- **Direct lookups over forwarding wrappers:** callers use `CREATE[type]` and `APPLY[dir][action.type]` directly instead of thin helpers like `createTx()` or `apply()` that only forward arguments. Call sites show what actually runs, and TypeScript types stay inferable.
- **One home for rules:** validation, no-op guards, and error messages live inside `CREATE` handlers returning `{ next, action } | string`, not split across strategy gates and UI conditionals.
- **Data and selectors over plumbing:** declarative `Toolbar` configs, keyboard binding tables, and fine-grained Zustand selectors replace repeated JSX, modifier-key conditionals, and callback prop drilling.

## Why I built the case-study skill

Recording these refactors started by hand. I turned it into a custom skill ([record-design-override](.agents/skills/record-design-override/SKILL.md)), backed by a rule in `AGENTS.md`, because building that skill is itself part of how I learn to use AI in my workflow:

- **Reflect on my own design choices:** overriding an agent in chat is easy to forget. Writing down its proposal, my alternative, and why mine is better forces me to articulate and review my own architectural reasoning instead of letting the fix scroll by.
- **Encode habits into workflows:** repeating "don't forget to write this down" in prompts is brittle. Turning that habit into a skill with explicit triggers and instructions lets me practice defining a workflow once and having the agent carry it out consistently.
- **Learn how to steer agents over time:** skills, descriptions, and `AGENTS.md` rules shape how an agent behaves on future tasks, not just on the current diff. Building and refining this skill teaches me how to direct agents at the process level, not only at the code level.

The section below is both a record of those decisions and the output of practicing that workflow.

## Case studies: changing the AI's proposal

These are real refactors from this repository's history (short commit hashes are included where already committed on `main`). Each shows what the agent proposed first, why I changed it, and what replaced it.

### Undo/redo: from two stacks and switches to a cursor and tables

- **AI proposal:** the original OpenSpec [design.md](openspec/changes/archive/2026-12-19-undo-redo/design.md) specified `{ present, past, future }` stacks. The implementation paired that with `applyTx`/`applyInverseTx` switch statements, six `create*Tx` factory functions, separate `undo`/`redo` functions, and redundant payloads (`index` on `add` even though adds always prepend, and item-index lists for `clear-all` mirroring `clear-completed`).
- **Why I changed it:** switches, factories, and `past`/`future` stack juggling repeat the action list in multiple places and force several edits to add one action. Keeping two stacks also obscures what is really one timeline, and `clear-all` rebuilt index bookkeeping it never needed because undo simply restores the prior list.
- **Result:** a single cursor model `HistoryState = { history, index, present }` (`index` starts at `-1`), table dispatch (`CREATE`, `APPLY[dir]`, `MOVES[dir]` with `can` guards), and just two transition functions, `commit` and `step`. Argument-forwarding wrappers like `createTx` and `apply` were dropped so callers index tables directly (`e0d6330`, `a385f30`).

### Validation and dispatch: removing strategy gates, double probes, and boolean wrappers

- **AI proposal:** mutations first went through a parallel `Action` union and `resolve()` resolver mirroring `TxInput` (`785dd5b`), then a `STRATEGY` map classifying actions into `'add' | 'edit' | 'cleaner' | 'none'` and a `gate` table that probed `CREATE[type]` once to decide and ran it again inside the state updater (`9f6b6c4`, `2a7acfa`). Mutations returned `boolean`, so `App.tsx` hardcoded `"Task can't be empty."` inside `runMutation`/`handleMutationError` wrappers and drilled per-action callbacks (`onAdd`, `onToggle`, `onDelete`, `onUpdate`).
- **Why I changed it:** validation knowledge lived in two places and `CREATE` ran twice per mutation. Boolean results discarded *why* an action failed and pushed message ownership into the UI, which in turn needed wrapper callbacks and per-action props for every component.
- **Result:** `CREATE` handlers own validation and return `{ next, action } | string` (`string` = user-facing error, `action: null` = silent no-op), exposed through a single typed `dispatch(type, input)` path (`6b3afe2`).

### State ownership: from prop-drilled hook callbacks to Zustand selectors

- **AI proposal:** a custom hook (`useTodos`, later `useActions`) returning a bag of state and callbacks (`toggleTodo`, `deleteTodo`, `mutate`, `clearError`, etc.) threaded from `App` through `TodoForm`, `TodoList`, and `TodoItem`, with `localStorage` writes embedded inside the hook/store transitions.
- **Why I changed it:** intermediate components receive props they only forward, adding an action changes component signatures all along the tree, and persistence concerns stay tangled with domain state.
- **Result:** components subscribe to what they use via `useActionsStore` selectors, the store owns only domain state (`history`, `error`, `errorSource`), and `App.tsx` bridges `history.present` into an unmodified `useStorage(key, defaultValue, parse)` hook (`fdd7db3`).

### Repetitive UI and keyboard code: declarative config instead of copy-paste

- **AI proposal:** near-identical `<button>` blocks for Undo, Redo, Clear completed, and Clear all, plus inline keyboard conditions like `(e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' ...`.
- **Why I changed it:** repeated JSX and modifier-key `if` chains bury intent, and duplicated label/title strings drift out of sync when things are renamed.
- **Result:** a generic `Toolbar` driven by `tools` data and a `resolve(name)` function merged with per-tool overrides, cleaner `title` text derived from `name` (`` `${name} tasks` ``), and a `matchShortcut` binding map (`{ 'Mod+z': 'Undo', 'Mod+y': 'Redo', 'Mod+Shift+z': 'Redo' }`) backed by a `MOD` predicate table (`229f99c`, `55090f5`, `0e580e0`).

## Features

- Create, edit, toggle, and delete todos, plus bulk "clear all" and "clear completed" actions
- Validation feedback for empty titles, cleared on edit or a successful action
- Undo/redo for every mutation via toolbar buttons and keyboard shortcuts (`Ctrl/Cmd+Z`, `Ctrl/Cmd+Y`, `Ctrl/Cmd+Shift+Z`), backed by an in-memory history capped at 100 entries
- Local persistence of todos in `localStorage` (history is intentionally not persisted across reloads)

## Tech stack

- React 19, TypeScript, Vite
- Zustand for state management
- Vitest for unit tests, oxlint for linting
- OpenSpec for spec-driven change management (`openspec/specs/`, `openspec/changes/archive/`)

## Development

Requires Node.js and npm.

| Command | Description |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run oxlint |
| `npm run test` | Run unit tests with Vitest |

## Project structure

- `src/store/useActionsStore.ts` — Zustand store for todo history, dispatch, and validation errors
- `src/hooks/useStorage.ts` — bridges store state to `localStorage`
- `src/utils/actions.ts` — pure action and undo/redo history logic (covered by `test/actions.test.ts`)
- `src/components/` — presentational UI components (`TodoForm`, `TodoList`, `TodoItem`, `Toolbar`)
