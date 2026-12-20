import { useEffect, useState } from 'react';
import type { Todo } from '../types';
import {
  commit,
  createAddTx,
  createClearAllTx,
  createClearCompletedTx,
  createEditTx,
  createRemoveTx,
  createToggleTx,
  redo as redoState,
  undo as undoState,
  type HistoryState,
} from '../utils/history';

const STORAGE_KEY = 'todos';

function loadTodos(): Todo[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (t): t is Todo =>
        t &&
        typeof t === 'object' &&
        typeof t.id === 'string' &&
        typeof t.title === 'string' &&
        typeof t.completed === 'boolean' &&
        typeof t.createdAt === 'number',
    );
  } catch {
    return [];
  }
}

function makeId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function useTodos() {
  const [state, setState] = useState<HistoryState>(() => ({
    past: [],
    present: loadTodos(),
    future: [],
  }));

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.present));
  }, [state.present]);

  const addTodo = (title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return false;
    const todo: Todo = { id: makeId(), title: trimmed, completed: false, createdAt: Date.now() };
    setState((prev) => {
      const res = createAddTx(prev.present, todo);
      return commit(prev, res.next, res.tx);
    });
    return true;
  };

  const updateTodo = (id: string, title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return false;
    const current = state.present.find((t) => t.id === id);
    if (!current) return false;
    if (current.title === trimmed) return true;
    setState((prev) => {
      const nextRes = createEditTx(prev.present, id, trimmed);
      return commit(prev, nextRes.next, nextRes.tx);
    });
    return true;
  };

  const toggleTodo = (id: string) => {
    setState((prev) => {
      const res = createToggleTx(prev.present, id);
      return commit(prev, res.next, res.tx);
    });
  };

  const deleteTodo = (id: string) => {
    setState((prev) => {
      const res = createRemoveTx(prev.present, id);
      return commit(prev, res.next, res.tx);
    });
  };

  const clearCompleted = () => {
    const res = createClearCompletedTx(state.present);
    if (!res.tx) return false;
    setState((prev) => {
      const nextRes = createClearCompletedTx(prev.present);
      return commit(prev, nextRes.next, nextRes.tx);
    });
    return true;
  };

  const clearAll = () => {
    const res = createClearAllTx(state.present);
    if (!res.tx) return false;
    setState((prev) => {
      const nextRes = createClearAllTx(prev.present);
      return commit(prev, nextRes.next, nextRes.tx);
    });
    return true;
  };

  const undo = () => {
    if (state.past.length === 0) return false;
    setState((prev) => undoState(prev));
    return true;
  };

  const redo = () => {
    if (state.future.length === 0) return false;
    setState((prev) => redoState(prev));
    return true;
  };

  return {
    todos: state.present,
    addTodo,
    updateTodo,
    toggleTodo,
    deleteTodo,
    clearCompleted,
    clearAll,
    undo,
    redo,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
  };
}
