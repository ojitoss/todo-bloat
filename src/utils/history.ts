import type { Todo } from '../types';

// Types & constants
export type Dir = 'undo' | 'redo';
export type TxType = Tx['type'];
export type Tx =
  | { type: 'add'; todo: Todo }
  | { type: 'remove'; todo: Todo; at: number }
  | { type: 'edit'; id: string; before: string; after: string }
  | { type: 'toggle'; id: string }
  | { type: 'clear-all'; prev: Todo[] }
  | { type: 'clear-completed'; items: { todo: Todo; at: number }[] };

export type TxInput =
  | { type: 'add'; todos: Todo[]; todo: Todo }
  | { type: 'remove'; todos: Todo[]; id: string }
  | { type: 'edit'; todos: Todo[]; id: string; title: string }
  | { type: 'toggle'; todos: Todo[]; id: string }
  | { type: 'clear-all'; todos: Todo[] }
  | { type: 'clear-completed'; todos: Todo[] };
export type HistoryState = { history: Tx[]; index: number; present: Todo[] };
export const HISTORY_CAP = 100;

// List helpers
function insertAt(items: Todo[], index: number, todo: Todo): Todo[] {
  const clamped = Math.max(0, Math.min(index, items.length));
  return [...items.slice(0, clamped), todo, ...items.slice(clamped)];
}

function removeById(items: Todo[], id: string): { next: Todo[]; removed: Todo | null; index: number } {
  const index = items.findIndex((t) => t.id === id);
  if (index < 0) return { next: items, removed: null, index: -1 };
  return { next: [...items.slice(0, index), ...items.slice(index + 1)], removed: items[index], index };
}

// Dispatch tables: CREATE / APPLY / MOVES
type CreateHandler<K extends TxType> = (input: Omit<Extract<TxInput, { type: K }>, 'type'>) => { next: Todo[]; tx: Tx | null };
type CreateMap = { [K in TxType]: CreateHandler<K> };
type ApplyHandler<K extends TxType> = (todos: Todo[], tx: Extract<Tx, { type: K }>) => Todo[];
type ApplyMap = { [K in TxType]: ApplyHandler<K> };

export const CREATE: CreateMap = {
  add: ({ todos, todo }) => ({ next: [todo, ...todos], tx: { type: 'add', todo } }),
  remove: ({ todos, id }) => {
    const { next, removed, index } = removeById(todos, id);
    if (!removed) return { next: todos, tx: null };
    return { next, tx: { type: 'remove', todo: removed, at: index } };
  },
  edit: ({ todos, id, title }) => {
    const prev = todos.find((t) => t.id === id);
    if (!prev || prev.title === title) return { next: todos, tx: null };
    return {
      next: todos.map((t) => (t.id === id ? { ...t, title } : t)),
      tx: { type: 'edit', id, before: prev.title, after: title },
    };
  },
  toggle: ({ todos, id }) => {
    const prev = todos.find((t) => t.id === id);
    if (!prev) return { next: todos, tx: null };
    return {
      next: todos.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
      tx: { type: 'toggle', id },
    };
  },
  'clear-all': ({ todos }) => {
    if (todos.length === 0) return { next: todos, tx: null };
    return { next: [], tx: { type: 'clear-all', prev: todos } };
  },
  'clear-completed': ({ todos }) => {
    const items = todos.map((todo, at) => ({ todo, at })).filter((x) => x.todo.completed);
    if (items.length === 0) return { next: todos, tx: null };
    return { next: todos.filter((t) => !t.completed), tx: { type: 'clear-completed', items } };
  },
};

export const APPLY: Record<Dir, ApplyMap> = {
  redo: {
    add: (todos, tx) => [tx.todo, ...todos],
    remove: (todos, tx) => todos.filter((t) => t.id !== tx.todo.id),
    edit: (todos, tx) => todos.map((t) => (t.id === tx.id ? { ...t, title: tx.after } : t)),
    toggle: (todos, tx) => todos.map((t) => (t.id === tx.id ? { ...t, completed: !t.completed } : t)),
    'clear-all': () => [],
    'clear-completed': (todos) => todos.filter((t) => !t.completed),
  },
  undo: {
    add: (todos, tx) => todos.filter((t) => t.id !== tx.todo.id),
    remove: (todos, tx) => insertAt(todos, tx.at, tx.todo),
    edit: (todos, tx) => todos.map((t) => (t.id === tx.id ? { ...t, title: tx.before } : t)),
    toggle: (todos, tx) => todos.map((t) => (t.id === tx.id ? { ...t, completed: !t.completed } : t)),
    'clear-all': (_todos, tx) => tx.prev,
    'clear-completed': (todos, tx) => {
      const next = [...todos];
      const sorted = [...tx.items].sort((a, b) => a.at - b.at);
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

// History transitions — commit a new Tx, then move the cursor with step
export function commit(state: HistoryState, next: Todo[], tx: Tx | null): HistoryState {
  if (!tx || next === state.present) return state;
  const history = [...state.history.slice(0, state.index + 1), tx];
  const capped = history.length > HISTORY_CAP ? history.slice(history.length - HISTORY_CAP) : history;
  return { history: capped, index: capped.length - 1, present: next };
}

export function step(state: HistoryState, dir: Dir): HistoryState {
  const move = MOVES[dir];
  if (!move.can(state)) return state;
  const tx = state.history[state.index + move.offset];
  const handler = APPLY[dir][tx.type] as (todos: Todo[], tx: Tx) => Todo[];
  return {
    ...state,
    index: state.index + (2 * move.offset - 1), // offset 0 -> -1 (undo), 1 -> +1 (redo)
    present: handler(state.present, tx),
  };
}
