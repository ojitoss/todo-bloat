import { useState } from 'react';

type Props = {
  onAdd: (title: string) => boolean;
  onDraftChange: (value: string) => void;
  hasError: boolean;
};

export function TodoForm({ onAdd, onDraftChange, hasError }: Props) {
  const [title, setTitle] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onAdd(title)) {
      setTitle('');
      onDraftChange('');
    }
  };

  return (
    <form className="todo-form" onSubmit={submit}>
      <label className="sr-only" htmlFor="new-todo">
        New todo
      </label>
      <input
        id="new-todo"
        className={`input ${hasError ? 'input-error' : ''}`}
        value={title}
        onChange={(e) => {
          setTitle(e.target.value);
          onDraftChange(e.target.value);
        }}
        placeholder="Add a task..."
        autoComplete="off"
        aria-invalid={hasError || undefined}
        aria-describedby={hasError ? 'todo-error' : undefined}
      />
      <button className="btn btn-primary" type="submit">
        Add
      </button>
    </form>
  );
}
