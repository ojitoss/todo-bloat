import { useState } from 'react';
import { useActionsStore } from '../store/useActionsStore';
import type { Todo } from '../types';

type Props = {
  todo: Todo;
};

export function TodoItem({ todo }: Props) {
  const dispatch = useActionsStore((s) => s.dispatch);
  const clearError = useActionsStore((s) => s.clearError);
  const hasEditError = useActionsStore((s) => s.errorSource === 'Edit');
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(todo.title);

  const save = () => {
    const r = dispatch('Edit', { id: todo.id, title: draft });
    if (typeof r !== 'string') setEditing(false);
  };

  const cancel = () => {
    setDraft(todo.title);
    setEditing(false);
    clearError();
  };

  return (
    <li className={`todo-item ${todo.completed ? 'is-completed' : ''}`}>
      <label className="todo-check">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => { dispatch('Toggle', { id: todo.id }); }}
          aria-label={`Mark ${todo.title} as ${todo.completed ? 'not completed' : 'completed'}`}
        />
        <span className="check-ui" aria-hidden="true" />
      </label>

      {editing ? (
        <input
          className={`input input-inline ${hasEditError ? 'input-error' : ''}`}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            clearError();
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') save();
            if (e.key === 'Escape') cancel();
          }}
          aria-label="Edit todo title"
          aria-invalid={hasEditError || undefined}
          aria-describedby={hasEditError ? 'todo-error' : undefined}
          autoFocus
        />
      ) : (
        <span className="todo-title">{todo.title}</span>
      )}

      <div className="todo-actions">
        {editing ? (
          <>
            <button className="btn btn-ghost" type="button" onClick={save}>
              Save
            </button>
            <button className="btn btn-ghost" type="button" onClick={cancel}>
              Cancel
            </button>
          </>
        ) : (
          <>
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => {
                setDraft(todo.title);
                setEditing(true);
              }}
            >
              Edit
            </button>
            <button
              className="btn btn-ghost danger"
              type="button"
              onClick={() => { dispatch('Remove', { id: todo.id }); }}
            >
              Delete
            </button>
          </>
        )}
      </div>
    </li>
  );
}
