import { useEffect, useState } from 'react';
import type { Todo } from '../types';
import { commit, CREATE, MOVES, step, type Dir, type HistoryState, type Tx } from '../utils/history';
import { createTodo, loadTodos, saveTodos } from '../utils/todos';

type Action =
  | { type: 'add'; title: string }
  | { type: 'edit'; id: string; title: string }
  | { type: 'toggle'; id: string }
  | { type: 'remove'; id: string }
  | { type: 'clear-all' }
  | { type: 'clear-completed' };

type Result = { next: Todo[]; tx: Tx | null };

function resolve(todos: Todo[], action: Action): Result {
  switch (action.type) {
    case 'add': {
      const todo = createTodo(action.title);
      return todo ? CREATE.add({ todos, todo }) : { next: todos, tx: null };
    }
    case 'edit':
      return CREATE.edit({ todos, id: action.id, title: action.title.trim() });
    case 'toggle':
      return CREATE.toggle({ todos, id: action.id });
    case 'remove':
      return CREATE.remove({ todos, id: action.id });
    case 'clear-all':
      return CREATE['clear-all']({ todos });
    case 'clear-completed':
      return CREATE['clear-completed']({ todos });
  }
}

export function useTodos() {
  const [state, setState] = useState<HistoryState>({ history: [], index: -1, present: loadTodos() });

  useEffect(() => {
    saveTodos(state.present);
  }, [state.present]);

  const mutate = (action: Action): boolean => {
    // Sync return matters for App.tsx (validation / error-clearing).
    if (action.type === 'add') {
      if (!action.title.trim()) return false;
      setState((prev) => {
        const r = resolve(prev.present, action);
        return commit(prev, r.next, r.tx);
      });
      return true;
    }
    if (action.type === 'edit') {
      const title = action.title.trim();
      if (!title) return false;
      const current = state.present.find((t) => t.id === action.id);
      if (!current) return false;
      if (current.title === title) return true; // accepted no-op, preserve current contract
      setState((prev) => {
        const r = resolve(prev.present, action);
        return commit(prev, r.next, r.tx);
      });
      return true;
    }
    if (action.type === 'clear-all' || action.type === 'clear-completed') {
      if (!resolve(state.present, action).tx) return false; // sync "nothing to do"
      setState((prev) => {
        const r = resolve(prev.present, action);
        return commit(prev, r.next, r.tx);
      });
      return true;
    }
    // toggle/remove: dispatch; CREATE returns tx:null for missing ids.
    setState((prev) => {
      const r = resolve(prev.present, action);
      return commit(prev, r.next, r.tx);
    });
    return true;
  };

  const move = (dir: Dir): boolean => {
    if (!MOVES[dir].can(state)) return false;
    setState((prev) => step(prev, dir));
    return true;
  };

  return {
    todos: state.present,
    addTodo: (title: string) => mutate({ type: 'add', title }),
    updateTodo: (id: string, title: string) => mutate({ type: 'edit', id, title }),
    toggleTodo: (id: string) => mutate({ type: 'toggle', id }),
    deleteTodo: (id: string) => mutate({ type: 'remove', id }),
    clearCompleted: () => mutate({ type: 'clear-completed' }),
    clearAll: () => mutate({ type: 'clear-all' }),
    undo: () => move('undo'),
    redo: () => move('redo'),
    canUndo: MOVES.undo.can(state),
    canRedo: MOVES.redo.can(state),
  };
}
