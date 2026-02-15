import { BehaviorSubject, Observable, distinctUntilChanged, map } from 'rxjs'

export interface Store<T> {
  /** Current snapshot of state */
  getValue(): T
  /** Observable of full state */
  state$: Observable<T>
  /** Select a slice of state */
  select<R>(selector: (state: T) => R): Observable<R>
  /** Update state with a partial or updater function */
  update(updater: Partial<T> | ((prev: T) => Partial<T>)): void
  /** Reset to initial state */
  reset(): void
  /** Complete the underlying subject (cleanup) */
  destroy(): void
}

export function createStore<T extends object>(
  initialState: T,
): Store<T> {
  const subject = new BehaviorSubject<T>(initialState)

  return {
    getValue: () => subject.getValue(),

    state$: subject.asObservable(),

    select<R>(selector: (state: T) => R): Observable<R> {
      return subject.pipe(
        map(selector),
        distinctUntilChanged(),
      )
    },

    update(updater: Partial<T> | ((prev: T) => Partial<T>)): void {
      const current = subject.getValue()
      const partial =
        typeof updater === 'function' ? updater(current) : updater
      subject.next({ ...current, ...partial })
    },

    reset(): void {
      subject.next(initialState)
    },

    destroy(): void {
      subject.complete()
    },
  }
}
