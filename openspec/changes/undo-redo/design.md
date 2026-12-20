# Design

## Context

See `proposal.md` - Why. The app is a small single-package React + TypeScript SPA (`src/App.tsx`, `src/hooks/useTodos.ts`, components) that stores todos in browser `localStorage` (`todos`) and validates titles by trimming empties (`src/hooks/useTodos.ts`). Current UI has no validation message, no bulk actions, and no undo/redo. The change must preserve the existing dark minimalist UI and local-only persistence.

## Goals / Non-Goals

**Goals:**
- Add clear, non-shifting validation feedback for empty add/edit submits.
- Add bulk clear actions and undo/redo for every todo-list mutation.
- Keep undo/redo memory bounded and independent from persisted todo data.
- Keep transaction logic pure and unit-testable without DOM.

**Non-Goals:**
- No backend, sync, auth, routing, filters, due dates, or drag reorder.
- No confirmation dialogs.
- No persistence of undo/redo history or draft text across reload.
- No DOM/e2e test harness in this change.

## Decisions

- **Pure transaction history (`src/utils/history.ts`) over full-state snapshots.**
  - Rationale: matches the user's memory concern; each tx stores only data needed to invert/apply.
  - Tx shape: `add` (todo+index), `remove` (todo+index), `edit` (id+before/after), `toggle` (id), `clear-all`/`clear-completed` (items with todo+index).
  - Alternatives: full `Todo[][]` snapshots (simple but larger memory); command classes (heavier, no benefit here).

- **History state in `useTodos` as `{present,past,future}`.**
  - Rationale: single source of truth for todos+history; mutations commit only on real state changes (no-op guards), push inverse-capable tx to `past`, clear `future`, cap at 100.
  - Alternatives: separate history hook (more wiring, same outcome); reducer library (unneeded dependency).

- **Persist only `present` todos under existing `todos` key.**
  - Rationale: preserves current persistence contract and avoids storing history/drafts.
  - Alternatives: persist history (larger storage, not requested).

- **App-owned single reserved error line.**
  - Rationale: only one validation case exists now (`Task can't be empty.`); fixed-height slot prevents layout jump and matches requested layout.
  - Alternatives: per-field errors (more UI/space, unnecessary now).

- **Global keyboard handler in `App` with editable-target guard.**
  - Rationale: supports Ctrl/Cmd+Z, Ctrl/Cmd+Y, Ctrl/Cmd+Shift+Z consistently.
  - Guard: ignore `textarea`/contentEditable and text-like inputs except the Add input when empty (allows undo after add). Prevent default only when handling.

- **Empty inline edit keeps edit mode and draft.**
  - Rationale: user can correct input without losing it; current silent-cancel behavior is the confusing case being fixed.

- **Vitest for pure transaction tests only.**
  - Rationale: verifies risky undo/redo logic with no DOM setup; fits Vite ecosystem.
  - Alternatives: no test runner (less confidence on inverses/order); React Testing Library (extra scope not requested).

## Risks / Trade-offs

- [History drift / wrong inverse] → Pure `apply`/inverse functions with focused unit tests for each tx and index/order restore.
- [Keyboard shortcut conflicts with native text undo] → Editable-target guard; only Add-input-empty exception.
- [Memory growth from many txs] → cap history at 100 entries.
- [Stale error message] → clear on input change and on successful mutation/undo/redo.
- [Bulk clear is destructive] → no confirm by product choice; undo/redo provides recovery.

## Migration Plan

- Add dev dependency/script and new history module; refactor hook/UI in place.
- No data migration: existing `todos` localStorage payload remains valid.
- Rollback: revert change; stored todos remain compatible.

## Open Questions

- (none)

