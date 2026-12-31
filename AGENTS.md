# AGENTS.md

## Commands
- `npm run lint` — `oxlint` (`.oxlintrc.json`).
- `npm run test` — `vitest run` (tests in `test/`; no DOM/browser setup).
- `npm run build` — `tsc -b && vite build`; use as the typecheck/build gate (no separate typecheck script).
- `npm run dev` — Vite dev server.
- Verify changes with `npm run lint`, `npm run test`, and `npm run build`.

## Project layout
- Single-package Vite + React + TypeScript app (no workspaces). Entry: `src/main.tsx` -> `src/App.tsx`.
- Todo state/behavior: `src/store/useActionsStore.ts` (Zustand store: dispatch, undo/redo, error state) + `src/hooks/useStorage.ts` (bridged `history.present` persistence via `loadStorage`/`saveStorage`). Pure action/history logic: `src/utils/actions.ts` (covered by `test/actions.test.ts`). Helpers: `src/utils/todos.ts` (todo/id/parsing), `src/utils/storage.ts` (load/save), `src/utils/input.ts` (keyboard). UI: `src/components/` (`TodoForm`, `TodoList`, `TodoItem`, `Toolbar`). Shared type: `src/types.ts`.
- History uses a cursor model: `HistoryState = { history: Action[]; index: number; present: Todo[] }` (`index` starts `-1`), with `CREATE`/`APPLY`/`MOVES` tables keyed by `ActionType`/`Dir` (`Dir = 'Undo'|'Redo'`), `MOVES[dir].can` guards, and `step(state, dir)` for undo/redo. `CREATE` returns `{ next, action } | string` (`string` = validation error).
- `localStorage` key `todos` stores current todos only (undo/redo history is in-memory). `parseTodos` (`src/utils/todos.ts`) validates/sanitizes loaded data; keep this when changing storage/model code.

## Code style
- Prefer direct table/object calls (`CREATE.add(...)`, `APPLY[dir][action.type]`) over thin wrapper helpers so logic stays inferable.

## Case study log
- Use the `record-design-override` skill when the user overrides your proposed architecture/API before implementation or requests a design-driven refactor of AI-written structure (skip mechanical renames, formatting, and string tweaks).
- Capture agreed overrides promptly; write the README entry under `## Case studies: changing the AI's proposal` after implementation is verified and before committing.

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
- Spec finished: `spec(<change-name>): spec it`.
- Archive: `spec(<change-name>): archive it`.
- During implementation, do not use `feat(<change-name>/1): ...`. Use normal conventional commits scoped to the section/area changed (e.g. `feat(store): ...`, `refactor(ui): ...`, `fix(utils): ...`).
- After every subtask is done (e.g. 1.1, then 1.2), run the required checks, stop for manual review, and show the proposed commit message; ask whether to use message only or message + body. Commit only after I confirm, then continue to the next subtask.
- Do not make a separate commit for small updates/tweaks/follow-ups to in-progress work; fold them into the next subtask commit.
- After archive is committed, try merging `<change-name>` into `main`; if merge succeeds, delete the `<change-name>` branch.
- Non-OpenSpec refactors: `refactor(...)`/`feat(...)` commits on `main`.
- `AGENTS.md`-only changes: `docs: update AGENTS.md` with a commit body describing why the changes were made.
