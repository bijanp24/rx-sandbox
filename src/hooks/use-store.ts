import { useState, useEffect, useRef } from 'react'
import type { Store } from '../lib/store.js'

/**
 * React hook that subscribes to a Store and returns the current state.
 * Optionally accepts a selector for derived state.
 */
export function useStore<T extends object>(store: Store<T>): T
export function useStore<T extends object, R>(
  store: Store<T>,
  selector: (state: T) => R,
): R
export function useStore<T extends object, R = T>(
  store: Store<T>,
  selector?: (state: T) => R,
): T | R {
  const selectorRef = useRef(selector)

  const [state, setState] = useState<T | R>(() =>
    selectorRef.current
      ? selectorRef.current(store.getValue())
      : store.getValue(),
  )

  useEffect(() => {
    const sel = selectorRef.current
    if (sel) {
      const sub = store.select(sel).subscribe((val) => setState(val))
      return () => sub.unsubscribe()
    } else {
      const sub = store.state$.subscribe((val) => setState(val))
      return () => sub.unsubscribe()
    }
  }, [store])

  return state
}
