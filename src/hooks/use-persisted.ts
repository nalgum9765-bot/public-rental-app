import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

/**
 * 기기에 저장되는 상태. update(fn)은 항상 최신 값 기준으로 바꾸고 저장해요.
 * 처음 불러오기 전에는 initial 값이 보여요.
 */
export function usePersisted<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  useEffect(() => {
    AsyncStorage.getItem(key)
      .then((raw) => raw && setValue(JSON.parse(raw)))
      .catch(() => {});
  }, [key]);
  const update = useCallback(
    (fn: (prev: T) => T) =>
      setValue((prev) => {
        const next = fn(prev);
        AsyncStorage.setItem(key, JSON.stringify(next)).catch(() => {});
        return next;
      }),
    [key],
  );
  return [value, update] as const;
}
