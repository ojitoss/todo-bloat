import { useEffect, useState } from 'react';
import type { Todo } from '../types';
import { commit, CREATE, MOVES, step, type Dir, type HistoryState, type Tx, type TxInput, type TxType } from '../utils/history';
import { loadTodos, saveTodos } from '../utils/todos';

type Strategy = 'add' | 'edit' | 'cleaner' | 'none';
const STRATEGY: Record<TxType, Strategy> = {
  add: 'add',
  edit: 'edit',
  toggle: 'none',
  remove: 'none',
  'clear-all': 'cleaner',
  'clear-completed': 'cleaner',
};

type Input<K extends TxType> = Omit<Extract<TxInput, { type: K }>, 'type' | 'todos'>;
type Result = { next: Todo[]; tx: Tx | null };

export function useTodos() {
  const [state, setState] = useState<HistoryState>({ history: [], index: -1, present: loadTodos() });

  useEffect(() => {
    saveTodos(state.present);
  }, [state.present]);

  const mutate = <K extends TxType>(type: K, input: Input<K>): boolean => {
    const strategy = STRATEGY[type];
    const raw = input as unknown as Record<string, unknown>;
    const normalized = (type === 'edit' ? { ...raw, title: String(raw.title ?? '').trim() } : input) as Input<K>;

    if (strategy === 'add') {
      if (!String(raw.title ?? '').trim()) return false;
    } else if (strategy === 'edit') {
      const { id, title } = normalized as unknown as { id: string; title: string };
      if (!title) return false;
      const current = state.present.find((t) => t.id === id);
      if (!current) return false;
      if (current.title === title) return true; // accepted no-op
    } else if (strategy === 'cleaner') {
      const probe = (CREATE[type] as (arg: { todos: Todo[] } & Record<string, unknown>) => Result)({
        todos: state.present,
        ...(normalized as unknown as Record<string, unknown>),
      });
      if (!probe.tx) return false;
    }

    setState((prev) => {
      const r = (CREATE[type] as (arg: { todos: Todo[] } & Record<string, unknown>) => Result)({
        todos: prev.present,
        ...(normalized as unknown as Record<string, unknown>),
      });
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
    addTodo: (title: string) => mutate('add', { title }),
    updateTodo: (id: string, title: string) => mutate('edit', { id, title }),
    toggleTodo: (id: string) => mutate('toggle', { id }),
    deleteTodo: (id: string) => mutate('remove', { id }),
    clearCompleted: () => mutate('clear-completed', {}),
    clearAll: () => mutate('clear-all', {}),
    move,
    undo: () => move('undo'),
    redo: () => move('redo'),
    canUndo: MOVES.undo.can(state),
    canRedo: MOVES.redo.can(state),
  };
}
