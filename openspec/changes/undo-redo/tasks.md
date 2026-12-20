# Tasks

## 1. Transaction history foundation

- [x] 1.1 Add `vitest` dev dependency and `test` script (`vitest run`) in `package.json`, and verify `npm install`/lockfile update completes.
- [x] 1.2 Create `src/utils/history.ts` with pure todo transaction types and `apply`/inverse helpers for add, remove, edit, toggle, clear-all, and clear-completed (index-preserving restores), and verify TypeScript compiles.
- [x] 1.3 Add `test/history.test.ts` covering undo/redo for each transaction, remove/clear order restoration, redo-cleared-on-new-action behavior, and no-op cases, and verify `npm run test` passes.

## 2. Todo state and undo/redo behavior

- [x] 2.1 Refactor `src/hooks/useTodos.ts` to `{present,past,future}` history (cap 100), commit only on real mutations, expose `clearCompleted`, `clearAll`, `undo`, `redo`, `canUndo`, `canRedo`, and persist only `present` to `localStorage` key `todos`; verify hook API compiles and existing persistence shape is unchanged.
- [x] 2.2 Add global undo/redo keyboard handling in `src/App.tsx` for Ctrl/Cmd+Z, Ctrl/Cmd+Y, Ctrl/Cmd+Shift+Z with editable-target guard (allow Add input only when empty), and verify shortcuts trigger only intended cases.

## 3. UI feedback and bulk controls

- [x] 3.1 Implement toolbar row with always-visible Undo/Redo/Clear completed/Clear all buttons, inactive/active states, and shortcut tooltips; verify disabled states match `canUndo/canRedo`, todo count, and completed count.
- [x] 3.2 Implement single reserved error-line slot and wire validation in `src/components/TodoForm.tsx` and `src/components/TodoItem.tsx` so empty add/edit shows `Task can't be empty.`, empty edit keeps edit mode+draft, and errors clear on typing/successful mutation/undo/redo; verify `aria-invalid`/describedby and no layout jump.
- [x] 3.3 Update `src/index.css` for toolbar, inactive/active buttons, fixed-height error slot, danger text, and invalid-input styling; verify dark minimalist layout matches requested row/column structure.

## 4. Verification

- [x] 4.1 Run `npm run lint`, `npm run test`, and `npm run build` and verify all pass.
- [ ] 4.2 Manually smoke-test add/edit validation, bulk actions, undo/redo across all mutations, keyboard/native-undo guard behavior, and reload persistence (history reset, todos preserved).

## Workflow follow-up

- After implementation and verification, sync delta specs if needed and archive the `undo-redo` change per OpenSpec workflow.
- Create required OpenSpec git commits per `AGENTS.md` (commit only, never push).












