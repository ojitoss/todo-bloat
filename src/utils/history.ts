import type { Todo } from '../types';

export type Tx =
  | { type: 'add'; todo: Todo; index: number }
  | { type: 'remove'; todo: Todo; index: number }
  | { type: 'edit'; id: string; before: string; after: string }
  | { type: 'toggle'; id: string }
  | { type: 'clear-all'; items: { todo: Todo; index: number }[] }
  | { type: 'clear-completed'; items: { todo: Todo; index: number }[] };

export type HistoryState = {
  past: Tx[];
  present: Todo[];
  future: Tx[];
};

export const HISTORY_CAP = 100;

function insertAt(items: Todo[], index: number, todo: Todo): Todo[] {
  const clamped = Math.max(0, Math.min(index, items.length));
  return [...items.slice(0, clamped), todo, ...items.slice(clamped)];
}

function removeById(items: Todo[], id: string): { next: Todo[]; removed: Todo | null; index: number } {
  const index = items.findIndex((t) => t.id === id);
  if (index < 0) return { next: items, removed: null, index: -1 };
  return { next: [...items.slice(0, index), ...items.slice(index + 1)], removed: items[index], index };
}

export function applyTx(todos: Todo[], tx: Tx): Todo[] {
  switch (tx.type) {
    case 'add':
      return insertAt(todos, tx.index, tx.todo);
    case 'remove':
      return todos.filter((t) => t.id !== tx.todo.id);
    case 'edit':
      return todos.map((t) => (t.id === tx.id ? { ...t, title: tx.after } : t));
    case 'toggle':
      return todos.map((t) => (t.id === tx.id ? { ...t, completed: !t.completed } : t));
    case 'clear-all':
      return [];
    case 'clear-completed':
      return todos.filter((t) => !t.completed);
  }
}

export function applyInverseTx(todos: Todo[], tx: Tx): Todo[] {
  switch (tx.type) {
    case 'add':
      return todos.filter((t) => t.id !== tx.todo.id);
    case 'remove':
      return insertAt(todos, tx.index, tx.todo);
    case 'edit':
      return todos.map((t) => (t.id === tx.id ? { ...t, title: tx.before } : t));
    case 'toggle':
      return todos.map((t) => (t.id === tx.id ? { ...t, completed: !t.completed } : t));
    case 'clear-all':
    case 'clear-completed': {
      const next = [...todos];
      const sorted = [...tx.items].sort((a, b) => a.index - b.index);
      for (const item of sorted) {
        const at = Math.max(0, Math.min(item.index, next.length));
        if (!next.some((t) => t.id === item.todo.id)) next.splice(at, 0, item.todo);
      }
      return next;
    }
  }
}

export function commit(state: HistoryState, next: Todo[], tx: Tx | null): HistoryState {
  if (!tx || next === state.present) return state;
  const past = [...state.past, tx];
  const capped = past.length > HISTORY_CAP ? past.slice(past.length - HISTORY_CAP) : past;
  return { past: capped, present: next, future: [] };
}

export function undo(state: HistoryState): HistoryState {
  const tx = state.past[state.past.length - 1];
  if (!tx) return state;
  return {
    past: state.past.slice(0, -1),
    present: applyInverseTx(state.present, tx),
    future: [...state.future, tx],
  };
}

export function redo(state: HistoryState): HistoryState {
  const tx = state.future[state.future.length - 1];
  if (!tx) return state;
  return {
    past: [...state.past, tx],
    present: applyTx(state.present, tx),
    future: state.future.slice(0, -1),
  };
}

export function createAddTx(todos: Todo[], todo: Todo): { next: Todo[]; tx: Tx } {
  return { next: [todo, ...todos], tx: { type: 'add', todo, index: 0 } };
}

export function createRemoveTx(todos: Todo[], id: string): { next: Todo[]; tx: Tx | null } {
  const { next, removed, index } = removeById(todos, id);
  if (!removed) return { next: todos, tx: null };
  return { next, tx: { type: 'remove', todo: removed, index } };
}

export function createEditTx(todos: Todo[], id: string, title: string): { next: Todo[]; tx: Tx | null } {
  const prev = todos.find((t) => t.id === id);
  if (!prev || prev.title === title) return { next: todos, tx: null };
  return {
    next: todos.map((t) => (t.id === id ? { ...t, title } : t)),
    tx: { type: 'edit', id, before: prev.title, after: title },
  };
}

export function createToggleTx(todos: Todo[], id: string): { next: Todo[]; tx: Tx | null } {
  const prev = todos.find((t) => t.id === id);
  if (!prev) return { next: todos, tx: null };
  return {
    next: todos.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    tx: { type: 'toggle', id },
  };
}

export function createClearAllTx(todos: Todo[]): { next: Todo[]; tx: Tx | null } {
  if (todos.length === 0) return { next: todos, tx: null };
  return { next: [], tx: { type: 'clear-all', items: todos.map((todo, index) => ({ todo, index })) } };
}

export function createClearCompletedTx(todos: Todo[]): { next: Todo[]; tx: Tx | null } {
  const items = todos.map((todo, index) => ({ todo, index })).filter((x) => x.todo.completed);
  if (items.length === 0) return { next: todos, tx: null };
  return { next: todos.filter((t) => !t.completed), tx: { type: 'clear-completed', items } };
}
