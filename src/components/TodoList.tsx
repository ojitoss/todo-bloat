import { useActionsStore } from '../store/useActionsStore';
import { TodoItem } from './TodoItem';

export function TodoList() {
  const todos = useActionsStore((s) => s.history.present);

  if (todos.length === 0) {
    return <p className="empty">No todos yet. Add one above.</p>;
  }

  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <TodoItem key={todo.id} todo={todo} />
      ))}
    </ul>
  );
}
