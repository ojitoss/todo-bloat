import { useEffect, useState } from 'react';
import { TodoForm } from './components/TodoForm';
import { TodoList } from './components/TodoList';
import { Toolbar } from './components/Toolbar';
import { useStorage } from './hooks/useStorage';
import { useActionsStore } from './store/useActionsStore';
import { MOVES } from './utils/actions';
import type { Todo } from './types';
import { isTextEntryTarget, matchShortcut } from './utils/input';
import { parseTodos, STORAGE_KEY } from './utils/todos';

function App() {
  const history = useActionsStore((s) => s.history);
  const dispatch = useActionsStore((s) => s.dispatch);
  const move = useActionsStore((s) => s.move);
  const error = useActionsStore((s) => s.error);
  const [newTodoValue, setNewTodoValue] = useState('');
  const todos = history.present;
  const remaining = todos.filter((t) => !t.completed).length;
  const completedCount = todos.length - remaining;
  const [, setTodos] = useStorage<Todo[]>(STORAGE_KEY, [], parseTodos);

  useEffect(() => {
    setTodos(history.present);
  }, [history.present, setTodos]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const action = matchShortcut(e, {
        'Mod+z': 'Undo',
        'Mod+y': 'Redo',
        'Mod+Shift+z': 'Redo',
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
            tools={[{ name: 'Undo' }, { name: 'Redo' }]}
            resolve={(name) => ({
              disabled: !MOVES[name].can(history),
              onClick: () => { move(name); },
              title: `${name} (Ctrl+${name === 'Undo' ? 'Z' : 'Y'})`,
            })}
          />
          <Toolbar
            className="toolbar-group toolbar-group-actions"
            tools={[
              {
                name: 'Clear completed',
                disabled: completedCount === 0,
                tone: 'success',
                title: 'Clear completed tasks',
              },
              {
                name: 'Clear all',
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

        <TodoForm value={newTodoValue} onDraftChange={setNewTodoValue} />
        <TodoList />
      </section>
    </main>
  );
}

export default App;
