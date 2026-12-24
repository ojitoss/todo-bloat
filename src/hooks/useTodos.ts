import { useEffect, useState } from 'react';
import type { Todo } from '../types';
import { commit, CREATE, MOVES, step, type Dir, type HistoryState } from '../utils/history';
import { loadTodos, makeId, saveTodos } from '../utils/todos';

export function useTodos() {
  const [state, setState] = useState<HistoryState>(() => ({
    history: [],
    index: -1,
    present: loadTodos(),
  }));

  useEffect(() => {
    saveTodos(state.present);
  }, [state.present]);

  const addTodo = (title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return false;
    const todo: Todo = { id: makeId(), title: trimmed, completed: false, createdAt: Date.now() };
    setState((prev) => {
      const res = CREATE.add({ todos: prev.present, todo });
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
      const res = CREATE.edit({ todos: prev.present, id, title: trimmed });
      return commit(prev, res.next, res.tx);
    });
    return true;
  };

  const toggleTodo = (id: string) => {
    setState((prev) => {
      const res = CREATE.toggle({ todos: prev.present, id });
      return commit(prev, res.next, res.tx);
    });
  };

  const deleteTodo = (id: string) => {
    setState((prev) => {
      const res = CREATE.remove({ todos: prev.present, id });
      return commit(prev, res.next, res.tx);
    });
  };

  const clearCompleted = () => {
    if (!CREATE['clear-completed']({ todos: state.present }).tx) return false;
    setState((prev) => {
      const res = CREATE['clear-completed']({ todos: prev.present });
      return commit(prev, res.next, res.tx);
    });
    return true;
  };

  const clearAll = () => {
    if (!CREATE['clear-all']({ todos: state.present }).tx) return false;
    setState((prev) => {
      const res = CREATE['clear-all']({ todos: prev.present });
      return commit(prev, res.next, res.tx);
    });
    return true;
  };

  const move = (dir: Dir) => {
    if (!MOVES[dir].can(state)) return false;
    setState((prev) => step(prev, dir));
    return true;
  };

  const undo = () => move('undo');
  const redo = () => move('redo');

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
    canUndo: MOVES.undo.can(state),
    canRedo: MOVES.redo.can(state),
  };
}
