# AGENTS.md

## Commands
- `npm run lint` — `oxlint` (`.oxlintrc.json`).
- `npm run test` — `vitest run` (tests in `test/`; no DOM/browser setup).
- `npm run build` — `tsc -b && vite build`; use as the typecheck/build gate (no separate typecheck script).
- `npm run dev` — Vite dev server.
- Verify changes with `npm run lint`, `npm run test`, and `npm run build`.

## Project layout
- Single-package Vite + React + TypeScript app (no workspaces). Entry: `src/main.tsx` -> `src/App.tsx`.
- Todo state/behavior: `src/hooks/useTodos.ts` (CRUD, bulk clear, undo/redo, localStorage). Pure history/transaction logic: `src/utils/history.ts` (covered by `test/history.test.ts`). UI: `src/components/` (`TodoForm`, `TodoList`, `TodoItem`). Shared type: `src/types.ts`.
- `localStorage` key `todos` stores current todos only (undo/redo history is in-memory). `useTodos` validates/sanitizes loaded data on read; keep this when changing storage/model code.

## OpenSpec
- OpenSpec (`openspec/config.yaml`, schema `spec-driven`). Current specs: `openspec/specs/`; archived changes: `openspec/changes/archive/`.
- For OpenSpec-driven behavior changes, read the relevant change/spec artifacts under `openspec/` before editing.

## Git (OpenSpec automation)
- For an OpenSpec change, create/switch to branch `<change-name>` and make commits there. Commit only. NEVER push.
- Spec finished: `feat(openspec/<change-name>): set the spec`.
- Task finished: `feat(<change-name>/<x.y>): <task-desc>`.
- Archive: `feat(<change-name>): archive it`.
- After archive is committed, try merging `<change-name>` into `main`; if merge succeeds, delete the `<change-name>` branch.
