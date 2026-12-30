import { useActionsStore } from '../store/useActionsStore';

type Props = {
  value: string;
  onDraftChange: (value: string) => void;
};

export function TodoForm({ value, onDraftChange }: Props) {
  const dispatch = useActionsStore((s) => s.dispatch);
  const clearError = useActionsStore((s) => s.clearError);
  const hasError = useActionsStore((s) => s.errorSource === 'add');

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
          clearError();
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
