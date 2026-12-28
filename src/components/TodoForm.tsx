import type { ActionType, CreateResult } from '../utils/actions';
import type { Input } from '../hooks/useActions';

type Props = {
  value: string;
  hasError: boolean;
  onDraftChange: (value: string) => void;
  dispatch: <K extends ActionType>(type: K, input: Input<K>) => CreateResult;
};

export function TodoForm({ value, hasError, onDraftChange, dispatch }: Props) {
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = dispatch('add', { title: value });
    if (typeof r !== 'string') onDraftChange('');
  };

  return (
    <form className="todo-form" onSubmit={submit}>
      <label className="sr-only" htmlFor="new-todo">
        New todo
      </label>
      <input
        id="new-todo"
        className={`input ${hasError ? 'input-error' : ''}`}
        value={value}
        onChange={(e) => {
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
