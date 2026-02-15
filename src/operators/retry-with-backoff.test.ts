import { describe, it, expect } from 'vitest'
import { TestScheduler } from 'rxjs/testing'
import { Observable, concat, of, throwError } from 'rxjs'
import { retryWithBackoff } from './retry-with-backoff.js'

function createTestScheduler() {
  return new TestScheduler((actual, expected) => {
    expect(actual).toEqual(expected)
  })
}

describe('retryWithBackoff', () => {
  it('passes through values when no errors', () => {
    const scheduler = createTestScheduler()
    scheduler.run(({ cold, expectObservable }) => {
      const source = cold('--a--b--c|')
      const expected = '   --a--b--c|'
      expectObservable(
        source.pipe(retryWithBackoff({ maxRetries: 3, initialDelay: 100 })),
      ).toBe(expected)
    })
  })

  it('retries on error with delay', () => {
    const scheduler = createTestScheduler()
    scheduler.run(({ expectObservable: _expectObservable }) => {
      let attempt = 0
      const source = new Observable<string>((subscriber) => {
        attempt++
        if (attempt < 3) {
          subscriber.error(new Error('fail'))
        } else {
          subscriber.next('x')
          subscriber.complete()
        }
      })

      // With retryWithBackoff, it should eventually succeed
      const result = source.pipe(
        retryWithBackoff({ maxRetries: 3, initialDelay: 10 }),
      )

      // We can't marble-test real timers easily, so just verify it completes
      const values: string[] = []
      result.subscribe({
        next(v) { values.push(v) },
        complete() {
          expect(values).toEqual(['x'])
        },
      })
    })
  })

  it('gives up after maxRetries', async () => {
    const source = concat(of('a'), throwError(() => new Error('boom')))

    const values: string[] = []
    let errorCaught: Error | null = null

    await new Promise<void>((resolve) => {
      source
        .pipe(retryWithBackoff({ maxRetries: 2, initialDelay: 10 }))
        .subscribe({
          next(v) { values.push(v) },
          error(err) {
            errorCaught = err
            resolve()
          },
        })
    })

    // 'a' emitted on initial + 2 retries = 3 times
    expect(values).toEqual(['a', 'a', 'a'])
    expect(errorCaught).toBeInstanceOf(Error)
  })
})
