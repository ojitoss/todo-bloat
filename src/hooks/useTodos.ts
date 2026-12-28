import { useEffect, useState } from 'react';
import type { Todo } from '../types';
import { commit, CREATE, MOVES, step, type CreateResult, type Dir, type HistoryState, type TxInput, type TxType } from '../utils/history';
import { loadTodos, saveTodos } from '../utils/todos';

export type Input<K extends TxType> = Omit<Extract<TxInput, { type: K }>, 'type' | 'todos'>;

export function useTodos() {
  const [history, setHistory] = useState<HistoryState>({ history: [], index: -1, present: loadTodos() });

  useEffect(() => {
    saveTodos(history.present);
  }, [history.present]);

  const mutate = <K extends TxType>(type: K, input: Input<K>): CreateResult => {
    const raw = input as unknown as Record<string, unknown>;
    const normalized = (type === 'edit' ? { ...raw, title: String(raw.title ?? '').trim() } : input) as Input<K>;
    const run = (todos: Todo[]) =>
      (CREATE[type] as (arg: { todos: Todo[] } & Record<string, unknown>) => CreateResult)({
        todos,
        ...(normalized as unknown as Record<string, unknown>),
      });

    const result = run(history.present);
    if (typeof result !== 'string') {
      setHistory((prev) => {
        const r = run(prev.present);
        return typeof r === 'string' ? prev : commit(prev, r.next, r.tx);
      });
    }
    return result;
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
    move,
  };
}
