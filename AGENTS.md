# AGENTS.md

## Commands
- `npm run lint` — `oxlint` (`.oxlintrc.json`).
- `npm run test` — `vitest run` (tests in `test/`; no DOM/browser setup).
- `npm run build` — `tsc -b && vite build`; use as the typecheck/build gate (no separate typecheck script).
- `npm run dev` — Vite dev server.
- Verify changes with `npm run lint`, `npm run test`, and `npm run build`.

## Project layout
- Single-package Vite + React + TypeScript app (no workspaces). Entry: `src/main.tsx` -> `src/App.tsx`.
- Todo state/behavior: `src/hooks/useTodos.ts` (CRUD, bulk clear, undo/redo). Pure history/transaction logic: `src/utils/history.ts` (covered by `test/history.test.ts`). List/storage/id helpers: `src/utils/todos.ts`. UI: `src/components/` (`TodoForm`, `TodoList`, `TodoItem`). Shared type: `src/types.ts`.
- History uses a cursor model: `HistoryState = { history: Tx[]; index: number; present: Todo[] }` (`index` starts `-1`), with `CREATE`/`APPLY`/`MOVES` tables keyed by `TxType`/`Dir` (`Dir = 'undo'|'redo'`), `MOVES[dir].can` guards, and `step(state, dir)` for undo/redo.
- `localStorage` key `todos` stores current todos only (undo/redo history is in-memory). `loadTodos` in `src/utils/todos.ts` validates/sanitizes loaded data on read; keep this when changing storage/model code.

## Code style
- Prefer direct table/object calls (`CREATE.add(...)`, `APPLY[dir][tx.type]`) over thin wrapper helpers so logic stays inferable.

## Verify & commits
- After every sub-task, run `npm run lint`, `npm run test`, and `npm run build`, then stop for manual review before continuing.
- Skip that check/review only for purely mechanical sub-tasks (e.g. installing dependencies) or when explicitly told a sub-task can be skipped.
- Verify with `npm run lint`, `npm run test`, and `npm run build` before every commit (OpenSpec or not).
- You may create a commit body explaining why the change was made. Before asking me to confirm a commit, show me the proposed commit message and ask whether to use only the message or also the body for that specific commit.
- If only `AGENTS.md` is edited, skip the `npm run` checks and the manual review step.
- When I ask you to create a version tag for a specific commit, propose the tag name and tag message and ask me to confirm. If I accept, create the annotated tag and push it.

## OpenSpec
- OpenSpec (`openspec/config.yaml`, schema `spec-driven`). Current specs: `openspec/specs/`; archived changes: `openspec/changes/archive/`.
- For OpenSpec-driven behavior changes, read the relevant change/spec artifacts under `openspec/` before editing.

## Git (OpenSpec automation)
- For an OpenSpec change, create/switch to branch `<change-name>` and make commits there. Commit only. NEVER push.
- Spec finished: `feat(openspec/<change-name>): set the spec`.
- Task finished: one big commit `feat(<change-name>/1): <task-desc>` bundling all sub-tasks (no `.y` numbering).
- Archive: `feat(<change-name>): archive it`.
- After archive is committed, try merging `<change-name>` into `main`; if merge succeeds, delete the `<change-name>` branch.
- Non-OpenSpec refactors: `refactor(...)`/`feat(...)` commits on `main`.
- `AGENTS.md`-only changes: `docs: update AGENTS.md` with a commit body describing why the changes were made.
