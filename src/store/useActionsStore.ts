import { create } from 'zustand';
import type { Todo } from '../types';
import type { ActionInput, ActionType, CreateResult, Dir, HistoryState } from '../utils/actions';
import { commit, CREATE, MOVES, step } from '../utils/actions';
import { loadStorage } from '../utils/storage';
import { parseTodos, STORAGE_KEY } from '../utils/todos';

export type Input<K extends ActionType> = Omit<Extract<ActionInput, { type: K }>, 'type' | 'todos'>;

type TodoStore = {
  history: HistoryState;
  error: string | null;
  errorSource: ActionType | null;
  dispatch: <K extends ActionType>(type: K, input: Input<K>) => CreateResult;
  move: (dir: Dir) => boolean;
  clearError: () => void;
};

const initialHistory: HistoryState = {
  history: [],
  index: -1,
  present: loadStorage(STORAGE_KEY, [], parseTodos),
};

export const useActionsStore = create<TodoStore>((set, get) => ({
  history: initialHistory,
  error: null,
  errorSource: null,

  dispatch: (type, input) => {
    const raw = input as unknown as Record<string, unknown>;
    const payload = (type === 'Edit'
      ? { ...raw, title: String(raw.title ?? '').trim() }
      : raw) as { todos: Todo[] } & Record<string, unknown>;
    const run = (todos: Todo[]) =>
      (CREATE[type] as (arg: typeof payload) => CreateResult)({ ...payload, todos });

    const result = run(get().history.present);
    if (typeof result === 'string') {
      set({ error: result, errorSource: type });
      return result;
    }

    const next = commit(get().history, result.next, result.action);
    set({ history: next, error: null, errorSource: null });
    return result;
  },

  move: (dir) => {
    const prev = get().history;
    if (!MOVES[dir].can(prev)) return false;
    set({ history: step(prev, dir), error: null, errorSource: null });
    return true;
  },

  clearError: () => {
    if (get().error === null && get().errorSource === null) return;
    set({ error: null, errorSource: null });
  },
}));
