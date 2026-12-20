# AGENTS.md

## Commands
- `npm run lint` — runs `oxlint` (config: `.oxlintrc.json`).
- `npm run build` — runs `tsc -b && vite build`; use this as the typecheck/build gate (no separate `typecheck` script).
- `npm run dev` — local Vite dev server.
- No automated test runner/script is configured. Verify changes with `npm run lint` and `npm run build`.

## Project layout
- Small single-package Vite + React + TypeScript app (no workspaces). Entry: `src/main.tsx` -> `src/App.tsx`.
- Todo behavior lives in `src/hooks/useTodos.ts` (CRUD + localStorage persistence). UI: `src/components/` (`TodoForm`, `TodoList`, `TodoItem`). Shared type: `src/types.ts`.
- Persistence uses browser `localStorage` key `todos`; `useTodos` validates/sanitizes loaded data on read. Keep this runtime validation when changing storage/model code.

## OpenSpec
- OpenSpec is used (`openspec/config.yaml`, schema `spec-driven`). Current behavior specs: `openspec/specs/`; archived changes: `openspec/changes/archive/`.
- For OpenSpec-driven work, read the relevant spec/change artifacts under `openspec/` before changing behavior.

## Git (OpenSpec automation)
- For an OpenSpec change, create/switch to a branch named `<change-name>` and make commits there.
- When exploring a new feature and the spec is finished, create/switch to that branch and commit: `feat(openspec/<change-name>): set the spec`.
- When an OpenSpec task is finished, create a commit: `feat(<change-name>/<x.y>): <task-desc>`.
- When archiving a change, create a commit: `feat(<change-name>): archive it`.
- Commit only. NEVER push.
