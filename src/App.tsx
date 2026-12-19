import { TodoForm } from './components/TodoForm';
import { TodoList } from './components/TodoList';
import { useTodos } from './hooks/useTodos';

function App() {
  const { todos, addTodo, updateTodo, toggleTodo, deleteTodo } = useTodos();
  const remaining = todos.filter((t) => !t.completed).length;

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
        <TodoForm onAdd={addTodo} />
        <TodoList
          todos={todos}
          onToggle={toggleTodo}
          onDelete={deleteTodo}
          onUpdate={updateTodo}
        />
      </section>
    </main>
  );
}

export default App;
