import { useEffect, useState } from 'react';
import type { Todo } from '../types';
import { commit, CREATE, MOVES, step, type ActionInput, type ActionType, type CreateResult, type Dir, type HistoryState } from '../utils/actions';
import { loadTodos, saveTodos } from '../utils/todos';

export type Input<K extends ActionType> = Omit<Extract<ActionInput, { type: K }>, 'type' | 'todos'>;

export function useTodos() {
  const [history, setHistory] = useState<HistoryState>({ history: [], index: -1, present: loadTodos() });

  useEffect(() => {
    saveTodos(history.present);
  }, [history.present]);

  const mutate = <K extends ActionType>(type: K, input: Input<K>): CreateResult => {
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
        return typeof r === 'string' ? prev : commit(prev, r.next, r.action);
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
