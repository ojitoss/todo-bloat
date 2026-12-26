import type { Todo } from '../types';
import { loadStorage, saveStorage } from './storage';

const STORAGE_KEY = 'todos';

export function insertAt(items: Todo[], index: number, todo: Todo): Todo[] {
  const clamped = Math.max(0, Math.min(index, items.length));
  return [...items.slice(0, clamped), todo, ...items.slice(clamped)];
}

export function removeById(items: Todo[], id: string): { next: Todo[]; removed: Todo | null; index: number } {
  const index = items.findIndex((t) => t.id === id);
  if (index < 0) return { next: items, removed: null, index: -1 };
  return { next: [...items.slice(0, index), ...items.slice(index + 1)], removed: items[index], index };
}

function parseTodos(value: Todo[]): Todo[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (t): t is Todo =>
      t &&
      typeof t === 'object' &&
      typeof t.id === 'string' &&
      typeof t.title === 'string' &&
      typeof t.completed === 'boolean' &&
      typeof t.createdAt === 'number',
  );
}

export function loadTodos(): Todo[] {
  return loadStorage(STORAGE_KEY, [], parseTodos);
}

export function saveTodos(todos: Todo[]): void {
  saveStorage(STORAGE_KEY, todos);
}

export function makeId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function createTodo(title: string): Todo | null {
  const trimmed = title.trim();
  if (!trimmed) return null;
  return { id: makeId(), title: trimmed, completed: false, createdAt: Date.now() };
}
