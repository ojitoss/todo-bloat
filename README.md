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
