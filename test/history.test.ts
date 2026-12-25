import { describe, expect, it } from 'vitest';
import type { Todo } from '../src/types';
import { APPLY, commit, CREATE, MOVES, step, type HistoryState } from '../src/utils/history';

const t = (id: string, title: string, completed = false, createdAt = Number(id.replace(/\D/g, '')) || 1): Todo => ({
  id,
  title,
  completed,
  createdAt,
});

const state = (present: Todo[]): HistoryState => ({ history: [], index: -1, present });

describe('history transactions', () => {
  it('add undo/redo', () => {
    const s0 = state([t('2', 'old')]);
    const { next, tx } = CREATE.add({ todos: s0.present, title: 'new' });
    const s1 = commit(s0, next, tx);
    expect(s1.present.map((x) => x.title)).toEqual(['new', 'old']);
    expect(tx?.type).toBe('add');
    if (tx?.type === 'add') {
      expect(tx.todo.title).toBe('new');
      expect(tx.todo.completed).toBe(false);
      expect(typeof tx.todo.id).toBe('string');
      expect(typeof tx.todo.createdAt).toBe('number');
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
    const { next, tx } = CREATE.remove({ todos: s0.present, id: '2' });
    const s1 = commit(s0, next, tx);
    expect(s1.present.map((x) => x.id)).toEqual(['1', '3']);
    expect(step(s1, 'undo').present.map((x) => x.id)).toEqual(['1', '2', '3']);
  });

  it('edit undo/redo', () => {
    const s0 = state([t('1', 'before')]);
    const { next, tx } = CREATE.edit({ todos: s0.present, id: '1', title: 'after' });
    const s1 = commit(s0, next, tx);
    expect(s1.present[0].title).toBe('after');
    expect(step(s1, 'undo').present[0].title).toBe('before');
    expect(step(step(s1, 'undo'), 'redo').present[0].title).toBe('after');
  });

  it('toggle undo/redo', () => {
    const s0 = state([t('1', 'a', false)]);
    const { next, tx } = CREATE.toggle({ todos: s0.present, id: '1' });
    const s1 = commit(s0, next, tx);
    expect(s1.present[0].completed).toBe(true);
    expect(step(s1, 'undo').present[0].completed).toBe(false);
  });

  it('clear-all undo restores all items in order', () => {
    const s0 = state([t('1', 'a'), t('2', 'b'), t('3', 'c', true)]);
    const { next, tx } = CREATE['clear-all']({ todos: s0.present });
    const s1 = commit(s0, next, tx);
    expect(s1.present).toEqual([]);
    expect(step(s1, 'undo').present).toEqual(s0.present);
  });

  it('clear-completed undo restores original positions', () => {
    const s0 = state([t('1', 'a', false), t('2', 'b', true), t('3', 'c', false), t('4', 'd', true)]);
    const { next, tx } = CREATE['clear-completed']({ todos: s0.present });
    const s1 = commit(s0, next, tx);
    expect(s1.present.map((x) => x.id)).toEqual(['1', '3']);
    expect(step(s1, 'undo').present.map((x) => x.id)).toEqual(['1', '2', '3', '4']);
    expect(step(step(s1, 'undo'), 'redo').present.map((x) => x.id)).toEqual(['1', '3']);
  });

  it('new action clears redo history', () => {
    const s0 = state([t('1', 'a')]);
    const a = CREATE.add({ todos: s0.present, title: 'b' });
    const s1 = commit(s0, a.next, a.tx);
    const s2 = step(s1, 'undo');
    expect(MOVES.redo.can(s2)).toBe(true);
    const b = CREATE.add({ todos: s2.present, title: 'c' });
    const s3 = commit(s2, b.next, b.tx);
    expect(MOVES.redo.can(s3)).toBe(false);
    expect(s3.present.map((x) => x.title)).toEqual(['c', 'a']);
  });

  it('no-op transactions do not commit', () => {
    const s0 = state([t('1', 'same')]);
    expect(commit(s0, s0.present, CREATE.edit({ todos: s0.present, id: '1', title: 'same' }).tx)).toBe(s0);
    expect(commit(s0, s0.present, CREATE.remove({ todos: s0.present, id: 'missing' }).tx)).toBe(s0);
    expect(commit(s0, s0.present, CREATE['clear-completed']({ todos: s0.present }).tx)).toBe(s0);
    expect(commit(state([]), [], CREATE['clear-all']({ todos: [] }).tx)).toEqual(state([]));
    expect(CREATE.add({ todos: s0.present, title: '   ' }).tx).toBeNull();
  });

  it('apply is symmetric for clear-completed', () => {
    const present = [t('1', 'a', false), t('2', 'b', true), t('3', 'c', false)];
    const { tx } = CREATE['clear-completed']({ todos: present });
    expect(tx).not.toBeNull();
    const clearTx = tx as Extract<NonNullable<typeof tx>, { type: 'clear-completed' }>;
    const next = APPLY.redo['clear-completed'](present, clearTx);
    expect(APPLY.undo['clear-completed'](next, clearTx)).toEqual(present);
  });
});
