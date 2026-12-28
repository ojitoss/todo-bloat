import type { Todo } from '../types';
import { createTodo, insertAt, removeById } from './todos';

// Types & constants
export type Dir = 'undo' | 'redo';
export type ActionType = Action['type'];
export type Action =
  | { type: 'add'; todo: Todo }
  | { type: 'remove'; todo: Todo; at: number }
  | { type: 'edit'; id: string; before: string; after: string }
  | { type: 'toggle'; id: string }
  | { type: 'clear-all'; prev: Todo[] }
  | { type: 'clear-completed'; items: { todo: Todo; at: number }[] };

export type ActionInput =
  | { type: 'add'; todos: Todo[]; title: string }
  | { type: 'remove'; todos: Todo[]; id: string }
  | { type: 'edit'; todos: Todo[]; id: string; title: string }
  | { type: 'toggle'; todos: Todo[]; id: string }
  | { type: 'clear-all'; todos: Todo[] }
  | { type: 'clear-completed'; todos: Todo[] };
export type HistoryState = { history: Action[]; index: number; present: Todo[] };
export const HISTORY_CAP = 100;

// Dispatch tables: CREATE / APPLY / MOVES
export type CreateResult = { next: Todo[]; action: Action | null } | string;
type CreateHandler<K extends ActionType> = (input: Omit<Extract<ActionInput, { type: K }>, 'type'>) => CreateResult;
type CreateMap = { [K in ActionType]: CreateHandler<K> };
type ApplyHandler<K extends ActionType> = (todos: Todo[], action: Extract<Action, { type: K }>) => Todo[];
type ApplyMap = { [K in ActionType]: ApplyHandler<K> };

export const CREATE: CreateMap = {
  add: ({ todos, title }) => {
    const todo = createTodo(title);
    if (!todo) return "Task can't be empty.";
    return { next: [todo, ...todos], action: { type: 'add', todo } };
  },
  remove: ({ todos, id }) => {
    const { next, removed, index } = removeById(todos, id);
    if (!removed) return { next: todos, action: null };
    return { next, action: { type: 'remove', todo: removed, at: index } };
  },
  edit: ({ todos, id, title }) => {
    const prev = todos.find((t) => t.id === id);
    if (!prev) return 'Todo not found.';
    if (!title) return "Task can't be empty.";
    if (prev.title === title) return { next: todos, action: null };
    return {
      next: todos.map((t) => (t.id === id ? { ...t, title } : t)),
      action: { type: 'edit', id, before: prev.title, after: title },
    };
  },
  toggle: ({ todos, id }) => {
    const prev = todos.find((t) => t.id === id);
    if (!prev) return { next: todos, action: null };
    return {
      next: todos.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
      action: { type: 'toggle', id },
    };
  },
  'clear-all': ({ todos }) => {
    if (todos.length === 0) return { next: todos, action: null };
    return { next: [], action: { type: 'clear-all', prev: todos } };
  },
  'clear-completed': ({ todos }) => {
    const items = todos.map((todo, at) => ({ todo, at })).filter((x) => x.todo.completed);
    if (items.length === 0) return { next: todos, action: null };
    return { next: todos.filter((t) => !t.completed), action: { type: 'clear-completed', items } };
  },
};

export const APPLY: Record<Dir, ApplyMap> = {
  redo: {
    add: (todos, action) => [action.todo, ...todos],
    remove: (todos, action) => todos.filter((t) => t.id !== action.todo.id),
    edit: (todos, action) => todos.map((t) => (t.id === action.id ? { ...t, title: action.after } : t)),
    toggle: (todos, action) => todos.map((t) => (t.id === action.id ? { ...t, completed: !t.completed } : t)),
    'clear-all': () => [],
    'clear-completed': (todos) => todos.filter((t) => !t.completed),
  },
  undo: {
    add: (todos, action) => todos.filter((t) => t.id !== action.todo.id),
    remove: (todos, action) => insertAt(todos, action.at, action.todo),
    edit: (todos, action) => todos.map((t) => (t.id === action.id ? { ...t, title: action.before } : t)),
    toggle: (todos, action) => todos.map((t) => (t.id === action.id ? { ...t, completed: !t.completed } : t)),
    'clear-all': (_todos, action) => action.prev,
    'clear-completed': (todos, action) => {
      const next = [...todos];
      const sorted = [...action.items].sort((a, b) => a.at - b.at);
      for (const item of sorted) {
        const at = Math.max(0, Math.min(item.at, next.length));
        if (!next.some((t) => t.id === item.todo.id)) next.splice(at, 0, item.todo);
      }
      return next;
    },
  },
};

export const MOVES: Record<Dir, { offset: number; can: (state: HistoryState) => boolean }> = {
  undo: { offset: 0, can: (s) => s.index >= 0 },
  redo: { offset: 1, can: (s) => s.index < s.history.length - 1 },
};

// History transitions - commit a new action, then move the cursor with step
export function commit(state: HistoryState, next: Todo[], action: Action | null): HistoryState {
  if (!action || next === state.present) return state;
  const history = [...state.history.slice(0, state.index + 1), action];
  const capped = history.length > HISTORY_CAP ? history.slice(history.length - HISTORY_CAP) : history;
  return { history: capped, index: capped.length - 1, present: next };
}

export function step(state: HistoryState, dir: Dir): HistoryState {
  const move = MOVES[dir];
  if (!move.can(state)) return state;
  const action = state.history[state.index + move.offset];
  const handler = APPLY[dir][action.type] as (todos: Todo[], action: Action) => Todo[];
  return {
    ...state,
    index: state.index + (2 * move.offset - 1), // offset 0 -> -1 (undo), 1 -> +1 (redo)
    present: handler(state.present, action),
  };
}
