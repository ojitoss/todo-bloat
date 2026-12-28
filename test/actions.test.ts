import { describe, expect, it } from 'vitest';
import type { Todo } from '../src/types';
import { APPLY, commit, CREATE, MOVES, step, type CreateResult, type HistoryState } from '../src/utils/actions';

const t = (id: string, title: string, completed = false, createdAt = Number(id.replace(/\D/g, '')) || 1): Todo => ({
  id,
  title,
  completed,
  createdAt,
});

const state = (present: Todo[]): HistoryState => ({ history: [], index: -1, present });
const ok = (r: CreateResult) => {
  if (typeof r === 'string') throw new Error(`expected ok result, got error: ${r}`);
  return r;
};

describe('history transactions', () => {
  it('add undo/redo', () => {
    const s0 = state([t('2', 'old')]);
    const { next, action } = ok(CREATE.add({ todos: s0.present, title: 'new' }));
    const s1 = commit(s0, next, action);
    expect(s1.present.map((x) => x.title)).toEqual(['new', 'old']);
    expect(action?.type).toBe('add');
    if (action?.type === 'add') {
      expect(action.todo.title).toBe('new');
      expect(action.todo.completed).toBe(false);
      expect(typeof action.todo.id).toBe('string');
      expect(typeof action.todo.createdAt).toBe('number');
    }
    expect(s1.index).toBe(0);
    expect(MOVES.redo.can(s1)).toBe(false);
    const s2 = step(s1, 'undo');
    expect(s2.present.map((x) => x.title)).toEqual(['old']);
    expect(s2.index).toBe(-1);
    expect(MOVES.undo.can(s2)).toBe(false);
    expect(MOVES.redo.can(s2)).toBe(true);
    expect(step(s2, 'redo').present.map((x) => x.title)).toEqual(['new', 'old']);
  });

  it('remove undo restores original index', () => {
    const s0 = state([t('1', 'a'), t('2', 'b'), t('3', 'c')]);
    const { next, action } = ok(CREATE.remove({ todos: s0.present, id: '2' }));
    const s1 = commit(s0, next, action);
    expect(s1.present.map((x) => x.id)).toEqual(['1', '3']);
    expect(step(s1, 'undo').present.map((x) => x.id)).toEqual(['1', '2', '3']);
  });

  it('edit undo/redo', () => {
    const s0 = state([t('1', 'before')]);
    const { next, action } = ok(CREATE.edit({ todos: s0.present, id: '1', title: 'after' }));
    const s1 = commit(s0, next, action);
    expect(s1.present[0].title).toBe('after');
    expect(step(s1, 'undo').present[0].title).toBe('before');
    expect(step(step(s1, 'undo'), 'redo').present[0].title).toBe('after');
  });

  it('toggle undo/redo', () => {
    const s0 = state([t('1', 'a', false)]);
    const { next, action } = ok(CREATE.toggle({ todos: s0.present, id: '1' }));
    const s1 = commit(s0, next, action);
    expect(s1.present[0].completed).toBe(true);
    expect(step(s1, 'undo').present[0].completed).toBe(false);
  });

  it('clear-all undo restores all items in order', () => {
    const s0 = state([t('1', 'a'), t('2', 'b'), t('3', 'c', true)]);
    const { next, action } = ok(CREATE['clear-all']({ todos: s0.present }));
    const s1 = commit(s0, next, action);
    expect(s1.present).toEqual([]);
    expect(step(s1, 'undo').present).toEqual(s0.present);
  });

  it('clear-completed undo restores original positions', () => {
    const s0 = state([t('1', 'a', false), t('2', 'b', true), t('3', 'c', false), t('4', 'd', true)]);
    const { next, action } = ok(CREATE['clear-completed']({ todos: s0.present }));
    const s1 = commit(s0, next, action);
    expect(s1.present.map((x) => x.id)).toEqual(['1', '3']);
    expect(step(s1, 'undo').present.map((x) => x.id)).toEqual(['1', '2', '3', '4']);
    expect(step(step(s1, 'undo'), 'redo').present.map((x) => x.id)).toEqual(['1', '3']);
  });

  it('new action clears redo history', () => {
    const s0 = state([t('1', 'a')]);
    const a = ok(CREATE.add({ todos: s0.present, title: 'b' }));
    const s1 = commit(s0, a.next, a.action);
    const s2 = step(s1, 'undo');
    expect(MOVES.redo.can(s2)).toBe(true);
    const b = ok(CREATE.add({ todos: s2.present, title: 'c' }));
    const s3 = commit(s2, b.next, b.action);
    expect(MOVES.redo.can(s3)).toBe(false);
    expect(s3.present.map((x) => x.title)).toEqual(['c', 'a']);
  });

  it('no-op transactions do not commit', () => {
    const s0 = state([t('1', 'same')]);
    expect(commit(s0, s0.present, ok(CREATE.edit({ todos: s0.present, id: '1', title: 'same' })).action)).toBe(s0);
    expect(commit(s0, s0.present, ok(CREATE.remove({ todos: s0.present, id: 'missing' })).action)).toBe(s0);
    expect(commit(s0, s0.present, ok(CREATE['clear-completed']({ todos: s0.present })).action)).toBe(s0);
    expect(commit(state([]), [], ok(CREATE['clear-all']({ todos: [] })).action)).toEqual(state([]));
  });

  it('invalid actions return errors', () => {
    const s0 = state([t('1', 'same')]);
    expect(typeof CREATE.add({ todos: s0.present, title: '   ' })).toBe('string');
    expect(typeof CREATE.edit({ todos: s0.present, id: 'missing', title: 'x' })).toBe('string');
    expect(typeof CREATE.edit({ todos: s0.present, id: '1', title: '' })).toBe('string');
  });

  it('apply is symmetric for clear-completed', () => {
    const present = [t('1', 'a', false), t('2', 'b', true), t('3', 'c', false)];
    const { action } = ok(CREATE['clear-completed']({ todos: present }));
    expect(action).not.toBeNull();
    const clearAction = action as Extract<NonNullable<typeof action>, { type: 'clear-completed' }>;
    const next = APPLY.redo['clear-completed'](present, clearAction);
    expect(APPLY.undo['clear-completed'](next, clearAction)).toEqual(present);
  });
});
