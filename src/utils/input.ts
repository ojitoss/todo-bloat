export function isTextEntryTarget(target: EventTarget | null, newTodoEmpty: boolean) {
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
