import { describe, expect, it } from 'vitest';
import type { Todo } from '../src/types';
import {
  applyInverseTx,
  applyTx,
  commit,
  createAddTx,
  createClearAllTx,
  createClearCompletedTx,
  createEditTx,
  createRemoveTx,
  createToggleTx,
  redo,
  undo,
  cursor,
  type CursorState,
  type HistoryState,
} from '../src/utils/history';

const t = (id: string, title: string, completed = false, createdAt = Number(id.replace(/\D/g, '')) || 1): Todo => ({
  id,
  title,
  completed,
  createdAt,
});

const state = (present: Todo[]): HistoryState => ({ past: [], present, future: [] });

describe('history transactions', () => {
  it('add undo/redo', () => {
    const s0 = state([t('2', 'old')]);
    const todo = t('1', 'new');
    const { next, tx } = createAddTx(s0.present, todo);
    const s1 = commit(s0, next, tx);
    expect(s1.present.map((x) => x.id)).toEqual(['1', '2']);
    expect(undo(s1).present.map((x) => x.id)).toEqual(['2']);
    expect(redo(s1).present.map((x) => x.id)).toEqual(['1', '2']);
  });

  it('remove undo restores original index', () => {
    const s0 = state([t('1', 'a'), t('2', 'b'), t('3', 'c')]);
    const { next, tx } = createRemoveTx(s0.present, '2');
    const s1 = commit(s0, next, tx);
    expect(s1.present.map((x) => x.id)).toEqual(['1', '3']);
    expect(undo(s1).present.map((x) => x.id)).toEqual(['1', '2', '3']);
  });

  it('edit undo/redo', () => {
    const s0 = state([t('1', 'before')]);
    const { next, tx } = createEditTx(s0.present, '1', 'after');
    const s1 = commit(s0, next, tx);
    expect(s1.present[0].title).toBe('after');
    expect(undo(s1).present[0].title).toBe('before');
    expect(redo(undo(s1)).present[0].title).toBe('after');
  });

  it('toggle undo/redo', () => {
    const s0 = state([t('1', 'a', false)]);
    const { next, tx } = createToggleTx(s0.present, '1');
    const s1 = commit(s0, next, tx);
    expect(s1.present[0].completed).toBe(true);
    expect(undo(s1).present[0].completed).toBe(false);
  });

  it('clear-all undo restores all items in order', () => {
    const s0 = state([t('1', 'a'), t('2', 'b'), t('3', 'c', true)]);
    const { next, tx } = createClearAllTx(s0.present);
    const s1 = commit(s0, next, tx);
    expect(s1.present).toEqual([]);
    expect(undo(s1).present).toEqual(s0.present);
  });

  it('clear-completed undo restores original positions', () => {
    const s0 = state([t('1', 'a', false), t('2', 'b', true), t('3', 'c', false), t('4', 'd', true)]);
    const { next, tx } = createClearCompletedTx(s0.present);
    const s1 = commit(s0, next, tx);
    expect(s1.present.map((x) => x.id)).toEqual(['1', '3']);
    expect(undo(s1).present.map((x) => x.id)).toEqual(['1', '2', '3', '4']);
    expect(redo(undo(s1)).present.map((x) => x.id)).toEqual(['1', '3']);
  });

  it('new action clears redo history', () => {
    const s0 = state([t('1', 'a')]);
    const a = createAddTx(s0.present, t('2', 'b'));
    const s1 = commit(s0, a.next, a.tx);
    const s2 = undo(s1);
    expect(s2.future).toHaveLength(1);
    const b = createAddTx(s2.present, t('3', 'c'));
    const s3 = commit(s2, b.next, b.tx);
    expect(s3.future).toEqual([]);
    expect(s3.present.map((x) => x.id)).toEqual(['3', '1']);
  });

  it('no-op transactions do not commit', () => {
    const s0 = state([t('1', 'same')]);
    expect(commit(s0, s0.present, createEditTx(s0.present, '1', 'same').tx)).toBe(s0);
    expect(commit(s0, s0.present, createRemoveTx(s0.present, 'missing').tx)).toBe(s0);
    expect(commit(s0, s0.present, createClearCompletedTx(s0.present).tx)).toBe(s0);
    expect(commit(state([]), [], createClearAllTx([]).tx)).toEqual(state([]));
  });

  it('apply/applyInverse are symmetric for clear-completed', () => {
    const present = [t('1', 'a', false), t('2', 'b', true), t('3', 'c', false)];
    const { tx } = createClearCompletedTx(present);
    expect(tx).not.toBeNull();
    const next = applyTx(present, tx!);
    expect(applyInverseTx(next, tx!)).toEqual(present);
  });
});

describe('cursor history', () => {
  const cursorState = (present: Todo[]): CursorState => ({ history: [], index: -1, present });

  it('add undo/redo', () => {
    const s0 = cursorState([t('2', 'old')]);
    const { next, tx } = cursor.createTx({ type: 'add', todos: s0.present, todo: t('1', 'new') });
    const s1 = cursor.commit(s0, next, tx);
    expect(s1.present.map((x) => x.id)).toEqual(['1', '2']);
    expect(s1.index).toBe(0);
    expect(cursor.MOVES.redo.can(s1)).toBe(false);
    const s2 = cursor.step(s1, 'undo');
    expect(s2.present.map((x) => x.id)).toEqual(['2']);
    expect(s2.index).toBe(-1);
    expect(cursor.MOVES.undo.can(s2)).toBe(false);
    expect(cursor.MOVES.redo.can(s2)).toBe(true);
    expect(cursor.step(s2, 'redo').present.map((x) => x.id)).toEqual(['1', '2']);
  });

  it('remove undo restores original index', () => {
    const s0 = cursorState([t('1', 'a'), t('2', 'b'), t('3', 'c')]);
    const { next, tx } = cursor.createTx({ type: 'remove', todos: s0.present, id: '2' });
    const s1 = cursor.commit(s0, next, tx);
    expect(s1.present.map((x) => x.id)).toEqual(['1', '3']);
    expect(cursor.step(s1, 'undo').present.map((x) => x.id)).toEqual(['1', '2', '3']);
  });

  it('edit undo/redo', () => {
    const s0 = cursorState([t('1', 'before')]);
    const { next, tx } = cursor.createTx({ type: 'edit', todos: s0.present, id: '1', title: 'after' });
    const s1 = cursor.commit(s0, next, tx);
    expect(s1.present[0].title).toBe('after');
    expect(cursor.step(s1, 'undo').present[0].title).toBe('before');
    expect(cursor.step(cursor.step(s1, 'undo'), 'redo').present[0].title).toBe('after');
  });

  it('toggle undo/redo', () => {
    const s0 = cursorState([t('1', 'a', false)]);
    const { next, tx } = cursor.createTx({ type: 'toggle', todos: s0.present, id: '1' });
    const s1 = cursor.commit(s0, next, tx);
    expect(s1.present[0].completed).toBe(true);
    expect(cursor.step(s1, 'undo').present[0].completed).toBe(false);
  });

  it('clear-all undo restores all items in order', () => {
    const s0 = cursorState([t('1', 'a'), t('2', 'b'), t('3', 'c', true)]);
    const { next, tx } = cursor.createTx({ type: 'clear-all', todos: s0.present });
    const s1 = cursor.commit(s0, next, tx);
    expect(s1.present).toEqual([]);
    expect(cursor.step(s1, 'undo').present).toEqual(s0.present);
  });

  it('clear-completed undo restores original positions', () => {
    const s0 = cursorState([t('1', 'a', false), t('2', 'b', true), t('3', 'c', false), t('4', 'd', true)]);
    const { next, tx } = cursor.createTx({ type: 'clear-completed', todos: s0.present });
    const s1 = cursor.commit(s0, next, tx);
    expect(s1.present.map((x) => x.id)).toEqual(['1', '3']);
    expect(cursor.step(s1, 'undo').present.map((x) => x.id)).toEqual(['1', '2', '3', '4']);
    expect(cursor.step(cursor.step(s1, 'undo'), 'redo').present.map((x) => x.id)).toEqual(['1', '3']);
  });

  it('new action clears redo history', () => {
    const s0 = cursorState([t('1', 'a')]);
    const a = cursor.createTx({ type: 'add', todos: s0.present, todo: t('2', 'b') });
    const s1 = cursor.commit(s0, a.next, a.tx);
    const s2 = cursor.step(s1, 'undo');
    expect(cursor.MOVES.redo.can(s2)).toBe(true);
    const b = cursor.createTx({ type: 'add', todos: s2.present, todo: t('3', 'c') });
    const s3 = cursor.commit(s2, b.next, b.tx);
    expect(cursor.MOVES.redo.can(s3)).toBe(false);
    expect(s3.present.map((x) => x.id)).toEqual(['3', '1']);
  });

  it('no-op transactions do not commit', () => {
    const s0 = cursorState([t('1', 'same')]);
    expect(cursor.commit(s0, s0.present, cursor.createTx({ type: 'edit', todos: s0.present, id: '1', title: 'same' }).tx)).toBe(s0);
    expect(cursor.commit(s0, s0.present, cursor.createTx({ type: 'remove', todos: s0.present, id: 'missing' }).tx)).toBe(s0);
    expect(cursor.commit(s0, s0.present, cursor.createTx({ type: 'clear-completed', todos: s0.present }).tx)).toBe(s0);
    expect(cursor.commit(cursorState([]), [], cursor.createTx({ type: 'clear-all', todos: [] }).tx)).toEqual(cursorState([]));
  });

  it('apply is symmetric for clear-completed', () => {
    const present = [t('1', 'a', false), t('2', 'b', true), t('3', 'c', false)];
    const { tx } = cursor.createTx({ type: 'clear-completed', todos: present });
    expect(tx).not.toBeNull();
    const next = cursor.apply(present, tx!, 'redo');
    expect(cursor.apply(next, tx!, 'undo')).toEqual(present);
  });
});
