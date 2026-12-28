import { useEffect, useState } from 'react';
import { loadStorage, saveStorage } from '../utils/storage';

export function useStorage<T>(key: string, defaultValue: T, parser: (value: T) => T) {
  const [value, setValue] = useState<T>(() => loadStorage(key, defaultValue, parser));

  useEffect(() => {
    saveStorage(key, value);
  }, [key, value]);

  return [value, setValue] as const;
}
