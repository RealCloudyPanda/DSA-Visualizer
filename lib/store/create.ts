import { useSyncExternalStore } from 'react'
import { read, write } from './storage'

export type Store<T> = { get: () => T; set: (next: T | ((prev: T) => T)) => void; subscribe: (fn: () => void) => () => void; hydrate: () => void; use: () => T }

export function createStore<T>(key: string, initial: T, valid?: (v: unknown) => v is T): Store<T> {
  let state = initial
  let hydrated = false
  const subs = new Set<() => void>()
  const emit = () => subs.forEach(f => f())
  const hydrate = () => {
    if (hydrated || typeof window === 'undefined') return
    hydrated = true
    state = read(key, initial, valid)
    emit()
  }
  const store: Store<T> = {
    get: () => state,
    set: next => {
      hydrate()
      state = typeof next === 'function' ? (next as (p: T) => T)(state) : next
      write(key, state)
      emit()
    },
    subscribe: fn => {
      subs.add(fn)
      const onStorage = (e: StorageEvent) => { if (e.key === `ns:v1:${key}`) { hydrated = false; hydrate() } }
      window.addEventListener('storage', onStorage)
      queueMicrotask(hydrate)
      return () => { subs.delete(fn); window.removeEventListener('storage', onStorage) }
    },
    hydrate,
    use: () => useSyncExternalStore(store.subscribe, store.get, () => initial),
  }
  return store
}
