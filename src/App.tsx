import { useEffect, useState } from 'react';
import { TodoForm } from './components/TodoForm';
import { TodoList } from './components/TodoList';
import { Toolbar } from './components/Toolbar';
import { useActions } from './hooks/useActions';
import { MOVES } from './utils/actions';
import { isTextEntryTarget, matchShortcut } from './utils/input';

function App() {
  const { todos, history, dispatch, move, error, errorSource, clearError } = useActions();
  const [newTodoValue, setNewTodoValue] = useState('');
  const remaining = todos.filter((t) => !t.completed).length;
  const completedCount = todos.length - remaining;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const action = matchShortcut(e, {
        'Mod+z': 'undo',
        'Mod+y': 'redo',
        'Mod+Shift+z': 'redo',
      } as const);
      if (action === null || isTextEntryTarget(e.target, newTodoValue.trim().length === 0)) return;

      e.preventDefault();
      move(action);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [move, newTodoValue]);

  return (
    <main className="app">
      <header className="header">
        <p className="eyebrow">Personal</p>
        <h1>Todos</h1>
        <p className="subtle">
          {todos.length === 0
            ? 'A clean slate.'
            : `${remaining} remaining / ${todos.length} total`}
        </p>
      </header>

      <section className="panel">
        <div className="toolbar" aria-label="Todo actions">
          <Toolbar
            tools={[{ name: 'undo' }, { name: 'redo' }]}
            resolve={(name) => ({
              disabled: !MOVES[name].can(history),
              onClick: () => { move(name); },
              title: `${name} (Ctrl+${name === 'undo' ? 'Z' : 'Y'})`,
            })}
          />
          <Toolbar
            className="toolbar-group toolbar-group-actions"
            tools={[
              {
                name: 'clear-completed',
                disabled: completedCount === 0,
                tone: 'success',
                title: 'Clear completed tasks',
              },
              {
                name: 'clear-all',
                disabled: todos.length === 0,
                tone: 'danger',
                title: 'Clear all tasks',
              },
            ]}
            resolve={(name) => ({ onClick: () => { dispatch(name, {} as never); } })}
          />
        </div>

        {error ? (
          <div className="error-slot" aria-live="polite">
            <p id="todo-error" className="error-text" role="status">{error}</p>
          </div>
        ) : null}

        <TodoForm
          value={newTodoValue}
          hasError={errorSource === 'add'}
          onDraftChange={(value) => {
            setNewTodoValue(value);
            if (error) clearError();
          }}
          dispatch={dispatch}
        />
        <TodoList
          todos={todos}
          dispatch={dispatch}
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
