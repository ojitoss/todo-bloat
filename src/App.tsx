import { useEffect, useState } from 'react';
import { TodoForm } from './components/TodoForm';
import { TodoList } from './components/TodoList';
import { useTodos, type Input } from './hooks/useTodos';
import { MOVES, type Dir } from './utils/history';
import { isTextEntryTarget, matchShortcut } from './utils/input';

const ERROR_EMPTY = "Task can't be empty.";
type ErrorSource = 'add' | 'edit' | null;
type ErrorTx = 'add' | 'edit';

function App() {
  const { todos, history, mutate, toggleTodo, deleteTodo, clearCompleted, clearAll, move } = useTodos();
  const [error, setError] = useState<string | null>(null);
  const [errorSource, setErrorSource] = useState<ErrorSource>(null);
  const [newTodoValue, setNewTodoValue] = useState('');
  const remaining = todos.filter((t) => !t.completed).length;
  const completedCount = todos.length - remaining;

  const clearError = () => {
    setError(null);
    setErrorSource(null);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const action = matchShortcut(e, {
        'Mod+z': 'undo',
        'Mod+y': 'redo',
        'Mod+Shift+z': 'redo',
      } as const);
      if (action === null || isTextEntryTarget(e.target, newTodoValue.trim().length === 0)) return;

      e.preventDefault();
      if (move(action)) clearError();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [move, newTodoValue]);

  const handleMutationError = <K extends ErrorTx>(type: K, input: Input<K>) => {
    const ok = mutate(type, input);
    if (!ok) {
      setError(ERROR_EMPTY);
      setErrorSource(type);
      return false;
    }
    clearError();
    return true;
  };

  const runMutation = (fn: () => boolean | void) => {
    const result = fn();
    if (result !== false) clearError();
  };

  return (
    <main className="app">
      <header className="header">
        <p className="eyebrow">Personal</p>
        <h1>Todos</h1>
        <p className="subtle">
          {todos.length === 0
            ? 'A clean slate.'
            : `${remaining} remaining · ${todos.length} total`}
        </p>
      </header>

      <section className="panel">
        <div className="toolbar" aria-label="Todo actions">
          <div className="toolbar-group">
            {(['undo', 'redo'] as Dir[]).map((dir) => (
              <button
                key={dir}
                type="button"
                className="btn btn-tool btn-tool-muted"
                onClick={() => runMutation(() => move(dir))}
                disabled={!MOVES[dir].can(history)}
                title={`${dir} (Ctrl+${dir === 'undo' ? 'Z' : 'Y'})`}
              >
                {dir}
              </button>
            ))}
          </div>
          <div className="toolbar-group toolbar-group-actions">
            {([
              {
                name: 'clear-completed',
                action: clearCompleted,
                disabled: completedCount === 0,
                tone: 'success',
                title: 'Clear completed tasks',
              },
              {
                name: 'clear-all',
                action: clearAll,
                disabled: todos.length === 0,
                tone: 'danger',
                title: 'Clear all tasks',
              },
            ] as const).map(({ name, action, disabled, tone, title }) => (
              <button
                key={name}
                type="button"
                className={`btn btn-tool btn-tool-${tone}`}
                onClick={() => runMutation(action)}
                disabled={disabled}
                title={title}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        {error ? (
          <div className="error-slot" aria-live="polite">
            <p id="todo-error" className="error-text" role="status">{error}</p>
          </div>
        ) : null}

        <TodoForm
          onAdd={(title) => handleMutationError('add', { title })}
          onDraftChange={(value) => {
            setNewTodoValue(value);
            if (error) clearError();
          }}
          hasError={errorSource === 'add'}
        />
        <TodoList
          todos={todos}
          onToggle={(id) => runMutation(() => toggleTodo(id))}
          onDelete={(id) => runMutation(() => deleteTodo(id))}
          onUpdate={(id, title) => handleMutationError('edit', { id, title })}
          onEditDraftChange={() => {
            if (error) clearError();
          }}
          hasEditError={errorSource === 'edit'}
        />
      </section>
    </main>
  );
}

export default App;
