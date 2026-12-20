import type { Todo } from '../types';
import { TodoItem } from './TodoItem';

type Props = {
  todos: Todo[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, title: string) => boolean;
  onEditDraftChange: () => void;
  hasEditError: boolean;
};

export function TodoList({ todos, onToggle, onDelete, onUpdate, onEditDraftChange, hasEditError }: Props) {
  if (todos.length === 0) {
    return <p className="empty">No todos yet. Add one above.</p>;
  }

  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={onToggle}
          onDelete={onDelete}
          onUpdate={onUpdate}
          onEditDraftChange={onEditDraftChange}
          hasEditError={hasEditError}
        />
      ))}
    </ul>
  );
}
