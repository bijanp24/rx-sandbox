import { Observable, type OperatorFunction } from 'rxjs'

/**
 * Buffers values and emits the buffer when the source goes idle
 * (no emission for `idleTime` ms). Like debounceTime but collects
 * all values during the active period.
 */
export function bufferUntilIdle<T>(
  idleTime: number,
): OperatorFunction<T, T[]> {
  return (source: Observable<T>) =>
    new Observable<T[]>((subscriber) => {
      let buffer: T[] = []
      let timeoutId: ReturnType<typeof setTimeout> | null = null

      const sub = source.subscribe({
        next(value) {
          buffer.push(value)
          if (timeoutId !== null) clearTimeout(timeoutId)
          timeoutId = setTimeout(() => {
            if (buffer.length > 0) {
              subscriber.next(buffer)
              buffer = []
            }
            timeoutId = null
          }, idleTime)
        },
        error(err) {
          subscriber.error(err)
        },
        complete() {
          if (buffer.length > 0) {
            subscriber.next(buffer)
            buffer = []
          }
          subscriber.complete()
        },
      })

      return () => {
        sub.unsubscribe()
        if (timeoutId !== null) clearTimeout(timeoutId)
      }
    })
}
