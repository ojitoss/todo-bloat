import { useEffect, useState } from 'react';
import type { Todo } from '../types';
import { commit, CREATE, MOVES, step, type ActionInput, type ActionType, type CreateResult, type Dir, type HistoryState } from '../utils/actions';
import { useStorage } from './useStorage';
import { parseTodos, STORAGE_KEY } from '../utils/todos';

export type Input<K extends ActionType> = Omit<Extract<ActionInput, { type: K }>, 'type' | 'todos'>;

export function useActions() {
  const [todos, setTodos] = useStorage<Todo[]>(STORAGE_KEY, [], parseTodos);
  const [history, setHistory] = useState<HistoryState>({ history: [], index: -1, present: todos });
  const [error, setError] = useState<string | null>(null);
  const [errorSource, setErrorSource] = useState<ActionType | null>(null);

  useEffect(() => {
    setTodos(history.present);
  }, [history.present, setTodos]);

  const clearError = () => {
    setError(null);
    setErrorSource(null);
  };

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

  const dispatch = <K extends ActionType>(type: K, input: Input<K>) => {
    const r = mutate(type, input);
    if (typeof r === 'string') {
      setError(r);
      setErrorSource(type);
    } else {
      clearError();
    }
    return r;
  };

  const move = (dir: Dir): boolean => {
    if (!MOVES[dir].can(history)) return false;
    setHistory((prev) => step(prev, dir));
    clearError();
    return true;
  };

  return {
    todos: history.present,
    history,
    dispatch,
    move,
    error,
    errorSource,
    clearError,
  };
}
