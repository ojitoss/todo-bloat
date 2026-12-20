import { useEffect, useState } from 'react';
import { TodoForm } from './components/TodoForm';
import { TodoList } from './components/TodoList';
import { useTodos } from './hooks/useTodos';

const ERROR_EMPTY = "Task can't be empty.";
type ErrorSource = 'add' | 'edit' | null;

function isTextEntryTarget(target: EventTarget | null, newTodoEmpty: boolean) {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  if (target instanceof HTMLTextAreaElement) return true;
  if (target instanceof HTMLInputElement) {
    const nonText = new Set(['checkbox', 'radio', 'button', 'submit', 'reset', 'range', 'color', 'file']);
    if (nonText.has(target.type)) return false;
    if (target.id === 'new-todo' && newTodoEmpty) return false;
    return true;
  }
  return false;
}

function App() {
  const { todos, addTodo, updateTodo, toggleTodo, deleteTodo, clearCompleted, clearAll, undo, redo, canUndo, canRedo } = useTodos();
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
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      const key = e.key.toLowerCase();
      const isUndo = key === 'z' && !e.shiftKey;
      const isRedo = key === 'y' || (key === 'z' && e.shiftKey);
      if (!isUndo && !isRedo) return;
      if (isTextEntryTarget(e.target, newTodoValue.trim().length === 0)) return;
      if (isUndo && canUndo) {
        e.preventDefault();
        if (undo()) {
          setError(null);
          setErrorSource(null);
        }
      } else if (isRedo && canRedo) {
        e.preventDefault();
        if (redo()) {
          setError(null);
          setErrorSource(null);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [canUndo, canRedo, undo, redo, newTodoValue]);

  const handleAdd = (title: string) => {
    const ok = addTodo(title);
    if (!ok) {
      setError(ERROR_EMPTY);
      setErrorSource('add');
      return false;
    }
    clearError();
    return true;
  };

  const handleUpdate = (id: string, title: string) => {
    const ok = updateTodo(id, title);
    if (!ok) {
      setError(ERROR_EMPTY);
      setErrorSource('edit');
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
            <button className="btn btn-tool btn-tool-muted" type="button" onClick={() => runMutation(undo)} disabled={!canUndo} title="Undo (Ctrl+Z)">
              Undo
            </button>
            <button className="btn btn-tool btn-tool-muted" type="button" onClick={() => runMutation(redo)} disabled={!canRedo} title="Redo (Ctrl+Y)">
              Redo
            </button>
          </div>
          <div className="toolbar-group toolbar-group-actions">
            <button className="btn btn-tool btn-tool-success" type="button" onClick={() => runMutation(clearCompleted)} disabled={completedCount === 0} title="Clear completed tasks">
              Clear completed
            </button>
            <button className="btn btn-tool btn-tool-danger" type="button" onClick={() => runMutation(clearAll)} disabled={todos.length === 0} title="Clear all tasks">
              Clear all
            </button>
          </div>
        </div>

        {error ? (
          <div className="error-slot" aria-live="polite">
            <p id="todo-error" className="error-text" role="status">{error}</p>
          </div>
        ) : null}

        <TodoForm
          onAdd={handleAdd}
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
          onUpdate={handleUpdate}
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
