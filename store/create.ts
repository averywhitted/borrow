import { useSyncExternalStore } from 'react';

export interface Store<T> {
  get: () => T;
  set: (change: (state: T) => T) => void;
  /** Reads the state in a component and re-renders when it changes. */
  use: () => T;
}

/** A small in-memory store. State is replaced, never edited in place. */
export function createStore<T>(initial: T): Store<T> {
  let state = initial;
  const listeners = new Set<() => void>();
  const get = () => state;
  const subscribe = (fn: () => void) => {
    listeners.add(fn);
    return () => { listeners.delete(fn); };
  };
  return {
    get,
    set: (change) => { state = change(state); listeners.forEach((fn) => fn()); },
    use: () => useSyncExternalStore(subscribe, get, get),
  };
}

let count = 0;
export const newId = (kind: string) => `${kind}-${Date.now().toString(36)}-${++count}`;
