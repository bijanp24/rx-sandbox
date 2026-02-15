import { Observable, type MonoTypeOperatorFunction } from 'rxjs'

/**
 * Allows at most `count` emissions per `windowMs`. Excess values are dropped.
 * Unlike throttle/debounce, this enforces a hard rate limit over a sliding window.
 */
export function rateLimit<T>(
  count: number,
  windowMs: number,
): MonoTypeOperatorFunction<T> {
  return (source: Observable<T>) =>
    new Observable<T>((subscriber) => {
      const timestamps: number[] = []

      const sub = source.subscribe({
        next(value) {
          const now = Date.now()
          // Remove timestamps outside the window
          while (timestamps.length > 0 && timestamps[0] <= now - windowMs) {
            timestamps.shift()
          }
          if (timestamps.length < count) {
            timestamps.push(now)
            subscriber.next(value)
          }
          // else: drop the value (rate limited)
        },
        error(err) {
          subscriber.error(err)
        },
        complete() {
          subscriber.complete()
        },
      })

      return () => sub.unsubscribe()
    })
}
