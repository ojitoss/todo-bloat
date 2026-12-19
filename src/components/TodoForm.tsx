import { useState } from 'react';

type Props = {
  onAdd: (title: string) => boolean;
};

export function TodoForm({ onAdd }: Props) {
  const [title, setTitle] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onAdd(title)) setTitle('');
  };

  return (
    <form className="todo-form" onSubmit={submit}>
      <label className="sr-only" htmlFor="new-todo">
        New todo
      </label>
      <input
        id="new-todo"
        className="input"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Add a task..."
        autoComplete="off"
      />
      <button className="btn btn-primary" type="submit">
        Add
      </button>
    </form>
  );
}
