import { useState } from 'react';
import type { Todo } from '../types';

type Props = {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, title: string) => boolean;
  onEditDraftChange: () => void;
  hasEditError: boolean;
};

export function TodoItem({ todo, onToggle, onDelete, onUpdate, onEditDraftChange, hasEditError }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(todo.title);

  const save = () => {
    if (onUpdate(todo.id, draft)) {
      setEditing(false);
    }
  };

  const cancel = () => {
    setDraft(todo.title);
    setEditing(false);
    onEditDraftChange();
  };

  return (
    <li className={`todo-item ${todo.completed ? 'is-completed' : ''}`}>
      <label className="todo-check">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => onToggle(todo.id)}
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
            onEditDraftChange();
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
              onClick={() => onDelete(todo.id)}
            >
              Delete
            </button>
          </>
        )}
      </div>
    </li>
  );
}
