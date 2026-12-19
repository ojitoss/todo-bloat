# Tasks

## 1. Project scaffold

- [x] 1.1 Scaffold a Vite React TypeScript app in the workspace and verify `package.json` scripts (`dev`, `build`, `lint`) exist.
- [x] 1.2 Install dependencies and verify `npm install` completes successfully.

## 2. Todo domain and persistence

- [x] 2.1 Add the `Todo` type and `useTodos` hook with create/update/toggle/delete and localStorage load/save; verify invalid stored data is ignored and valid todos persist across reload.
- [x] 2.2 Enforce trimmed non-empty titles on create and edit; verify empty/whitespace input does not create or overwrite a todo.

## 3. UI and styling

- [x] 3.1 Build `TodoForm`, `TodoList`, and `TodoItem` components wired in `App`; verify create, list, edit, toggle complete, delete, and empty-state behaviors in the browser.
- [x] 3.2 Apply minimalist dark-only styling in `index.css`; verify the UI renders in dark theme with readable controls and no light-mode dependency.

## 4. Verification

- [x] 4.1 Run `npm run lint` and `npm run build` and verify both pass.
- [x] 4.2 Run the dev server and verify the app loads at the local URL and CRUD flows work manually.

## Workflow follow-up

- Sync delta specs to main specs and archive the change when ready.
