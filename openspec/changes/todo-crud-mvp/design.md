# Design

## Context

See `proposal.md` for motivation. The repository is a fresh OpenSpec-initialized workspace with no application code at planning time. The implemented MVP is a Vite + React + TypeScript single-page app that stores todos in browser localStorage and uses a dark, minimalist UI.

## Goals / Non-Goals

**Goals:**
- Deliver classic todo CRUD with completion toggle and local persistence.
- Keep state and UI small and easy to verify against `specs/todo-management/spec.md`.
- Use a simple component structure that separates state/persistence from rendering.

**Non-Goals:**
- Backend, authentication, sync, or multi-device support.
- Filters, due dates, priorities, drag-and-drop, or bulk actions.
- Light theme or theme switching.

## Decisions

- **Stack: Vite + React + TypeScript.** Chosen for fast local dev and simple SPA fit. Alternative: plain HTML/JS; rejected to keep types for the todo model and component contracts.
- **State/persistence: `useTodos` hook + localStorage.** The hook owns CRUD operations and serializes the todo array to a single `todos` key. Alternative: external state library; rejected as unnecessary for MVP scope.
- **Data model:** `Todo { id, title, completed, createdAt }`. `id` is generated client-side (`crypto.randomUUID` with fallback). Titles are trimmed and empty titles are rejected. `createdAt` is recorded for stable metadata (not displayed).
- **UI composition:** `App` wires state; `TodoForm` creates; `TodoList` renders list/empty state; `TodoItem` handles view/edit/toggle/delete. Inline edit saves on Save/Enter and cancels on Cancel/Escape/invalid empty input.
- **Styling:** single `index.css` with dark-only CSS variables and minimal layout. Alternative: component library; rejected to keep UI small and aligned with minimalist requirement.
- **Validation at storage boundary:** loading filters malformed localStorage entries to avoid runtime breakage from corrupted/manual data.

## Risks / Trade-offs

- [LocalStorage is per-browser and quota-limited] → Acceptable for MVP; no sync/backup promised.
- [No automated tests added in this MVP pass] → Mitigated by TypeScript build + manual verification against spec scenarios; tests can be added later.
- [`createdAt` not shown] → harmless metadata; kept for future ordering/audit without affecting behavior.
