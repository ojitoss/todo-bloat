type Mod = 'Mod' | 'Shift' | 'Alt';

const MOD: Record<Mod, (e: KeyboardEvent) => boolean> = {
  Mod: (e) => e.metaKey || e.ctrlKey,
  Shift: (e) => e.shiftKey,
  Alt: (e) => e.altKey,
};

const MODS = Object.keys(MOD) as Mod[];

export function matchShortcut<T>(e: KeyboardEvent, bindings: Record<string, T>): T | null {
  for (const [combo, action] of Object.entries(bindings) as [string, T][]) {
    const parts = combo.split('+');
    const key = parts.find((p) => !(p in MOD));
    const modsOk = MODS.every((m) => MOD[m](e) === parts.includes(m));
    if (modsOk && key?.toLowerCase() === e.key.toLowerCase()) return action;
  }
  return null;
}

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
