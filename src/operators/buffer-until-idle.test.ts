import { describe, it, expect, vi } from 'vitest'
import { Subject } from 'rxjs'
import { bufferUntilIdle } from './buffer-until-idle.js'

describe('bufferUntilIdle', () => {
  it('buffers values and emits after idle period', async () => {
    vi.useFakeTimers()
    const subject = new Subject<number>()
    const results: number[][] = []

    subject.pipe(bufferUntilIdle(100)).subscribe((buf) => results.push(buf))

    subject.next(1)
    subject.next(2)
    subject.next(3)

    expect(results).toEqual([])

    await vi.advanceTimersByTimeAsync(100)

    expect(results).toEqual([[1, 2, 3]])

    vi.useRealTimers()
  })

  it('emits separate buffers for separate bursts', async () => {
    vi.useFakeTimers()
    const subject = new Subject<string>()
    const results: string[][] = []

    subject.pipe(bufferUntilIdle(50)).subscribe((buf) => results.push(buf))

    subject.next('a')
    subject.next('b')
    await vi.advanceTimersByTimeAsync(50)

    subject.next('c')
    await vi.advanceTimersByTimeAsync(50)

    expect(results).toEqual([['a', 'b'], ['c']])

    vi.useRealTimers()
  })

  it('flushes remaining buffer on complete', () => {
    const subject = new Subject<number>()
    const results: number[][] = []

    subject.pipe(bufferUntilIdle(1000)).subscribe((buf) => results.push(buf))

    subject.next(1)
    subject.next(2)
    subject.complete()

    expect(results).toEqual([[1, 2]])
  })

  it('propagates errors', () => {
    const subject = new Subject<number>()
    let error: Error | null = null

    subject
      .pipe(bufferUntilIdle(100))
      .subscribe({ error: (err) => { error = err } })

    subject.error(new Error('test error'))
    expect(error).toBeInstanceOf(Error)
  })
})
