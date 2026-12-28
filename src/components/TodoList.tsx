import type { ActionType, CreateResult } from '../utils/actions';
import type { Input } from '../hooks/useActions';
import type { Todo } from '../types';
import { TodoItem } from './TodoItem';

type Props = {
  todos: Todo[];
  dispatch: <K extends ActionType>(type: K, input: Input<K>) => CreateResult;
  onEditDraftChange: () => void;
  hasEditError: boolean;
};

export function TodoList({ todos, dispatch, onEditDraftChange, hasEditError }: Props) {
  if (todos.length === 0) {
    return <p className="empty">No todos yet. Add one above.</p>;
  }

  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          dispatch={dispatch}
          onEditDraftChange={onEditDraftChange}
          hasEditError={hasEditError}
        />
      ))}
    </ul>
  );
}
