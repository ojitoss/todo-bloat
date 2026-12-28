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

export type Input<K extends TxType> = Omit<Extract<TxInput, { type: K }>, 'type' | 'todos'>;
type Result = { next: Todo[]; tx: Tx | null };

export function useTodos() {
  const [history, setHistory] = useState<HistoryState>({ history: [], index: -1, present: loadTodos() });

  useEffect(() => {
    saveTodos(history.present);
  }, [history.present]);

  const mutate = <K extends TxType>(type: K, input: Input<K>): boolean => {
    const strategy = STRATEGY[type];
    const raw = input as unknown as Record<string, unknown>;
    const normalized = (type === 'edit' ? { ...raw, title: String(raw.title ?? '').trim() } : input) as Input<K>;

    const gate: Record<Strategy, () => boolean | void> = {
      add: () => {
        if (!String(raw.title ?? '').trim()) return false;
      },
      edit: () => {
        const { id, title } = normalized as unknown as { id: string; title: string };
        if (!title) return false;
        const current = history.present.find((t) => t.id === id);
        if (!current) return false;
        if (current.title === title) return true;
      },
      cleaner: () => {
        const probe = (CREATE[type] as (arg: { todos: Todo[] } & Record<string, unknown>) => Result)({
          todos: history.present,
          ...(normalized as unknown as Record<string, unknown>),
        });
        if (!probe.tx) return false;
      },
      none: () => {},
    };

    const decision = gate[strategy]();
    if (decision === false || decision === true) return decision;

    setHistory((prev) => {
      const r = (CREATE[type] as (arg: { todos: Todo[] } & Record<string, unknown>) => Result)({
        todos: prev.present,
        ...(normalized as unknown as Record<string, unknown>),
      });
      return commit(prev, r.next, r.tx);
    });
    return true;
  };

  const move = (dir: Dir): boolean => {
    if (!MOVES[dir].can(history)) return false;
    setHistory((prev) => step(prev, dir));
    return true;
  };

  return {
    todos: history.present,
    history,
    mutate,
    toggleTodo: (id: string) => mutate('toggle', { id }),
    deleteTodo: (id: string) => mutate('remove', { id }),
    move,
  };
}
