# Proposal

## Why

The todo app's core CRUD works, but key interactions give weak or missing feedback: invalid submits fail silently, there is no bulk cleanup, and mistakes require manual rework. This change makes common actions clearer and reversible.

## What Changes

- Show visible validation feedback when a user submits an empty/whitespace todo title (add and inline edit), using a reserved single-line error slot that does not shift layout.
- Keep invalid inline edits in edit mode with the draft preserved so the user can correct it; clear the error when the user types or after a successful action/undo/redo.
- Add always-visible `Clear completed` and `Clear all` actions with inactive/active states (no confirmation dialog).
- Add undo/redo for all todo mutations (add, edit, toggle, delete, clear completed, clear all) via keyboard shortcuts and toolbar buttons with shortcut tooltips.
- Model undo/redo as an in-memory transaction history (capped) over the todo list; persist only current todos to localStorage.
- Add `vitest` and pure transaction-history unit tests (no DOM).

## Capabilities

### New Capabilities

- (none)

### Modified Capabilities

- `todo-management`: Add observable validation feedback, bulk-clear actions, and undo/redo behavior for todo mutations; clarify that undo history is in-memory while todo data remains locally persisted.

## Impact

- Affected code: `src/hooks/useTodos.ts`, `src/App.tsx`, `src/components/TodoForm.tsx`, `src/components/TodoItem.tsx`, `src/components/TodoList.tsx`, `src/index.css`, new `src/utils/history.ts`.
- Tests/tooling: add `vitest` dev dependency, `test` script, and `test/history.test.ts` for transaction logic.
- Dependencies: adds `vitest` (dev). No backend/API changes.

