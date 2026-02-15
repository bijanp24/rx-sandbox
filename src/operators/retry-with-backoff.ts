import { Observable, timer, retry, type MonoTypeOperatorFunction } from 'rxjs'

export interface RetryWithBackoffConfig {
  maxRetries: number
  initialDelay: number
  maxDelay?: number
  scalingFactor?: number
}

/**
 * Retries a failed observable with exponential backoff.
 * Delay = min(initialDelay * scalingFactor^attempt, maxDelay)
 */
export function retryWithBackoff<T>(
  config: RetryWithBackoffConfig,
): MonoTypeOperatorFunction<T> {
  const {
    maxRetries,
    initialDelay,
    maxDelay = 30_000,
    scalingFactor = 2,
  } = config

  return (source: Observable<T>) =>
    source.pipe(
      retry({
        count: maxRetries,
        delay: (_error, retryCount) => {
          const delay = Math.min(
            initialDelay * Math.pow(scalingFactor, retryCount - 1),
            maxDelay,
          )
          return timer(delay)
        },
      }),
    )
}
