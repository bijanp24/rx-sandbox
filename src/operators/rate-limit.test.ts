import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { Subject } from 'rxjs'
import { rateLimit } from './rate-limit.js'

describe('rateLimit', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('allows values within the limit', () => {
    const subject = new Subject<string>()
    const results: string[] = []

    subject.pipe(rateLimit(3, 1000)).subscribe((v) => results.push(v))

    subject.next('a')
    subject.next('b')
    subject.next('c')

    expect(results).toEqual(['a', 'b', 'c'])
  })

  it('drops values exceeding the limit', () => {
    const subject = new Subject<string>()
    const results: string[] = []

    subject.pipe(rateLimit(2, 1000)).subscribe((v) => results.push(v))

    subject.next('a')
    subject.next('b')
    subject.next('c') // should be dropped
    subject.next('d') // should be dropped

    expect(results).toEqual(['a', 'b'])
  })

  it('allows new values after window expires', () => {
    const subject = new Subject<string>()
    const results: string[] = []

    subject.pipe(rateLimit(2, 1000)).subscribe((v) => results.push(v))

    subject.next('a')
    subject.next('b')
    subject.next('c') // dropped

    vi.advanceTimersByTime(1001)

    subject.next('d') // allowed — window expired
    subject.next('e') // allowed

    expect(results).toEqual(['a', 'b', 'd', 'e'])
  })

  it('propagates completion', () => {
    const subject = new Subject<string>()
    let completed = false

    subject.pipe(rateLimit(5, 1000)).subscribe({ complete: () => { completed = true } })

    subject.complete()
    expect(completed).toBe(true)
  })

  it('propagates errors', () => {
    const subject = new Subject<string>()
    let error: Error | null = null

    subject.pipe(rateLimit(5, 1000)).subscribe({ error: (e) => { error = e } })

    subject.error(new Error('test'))
    expect(error).toBeInstanceOf(Error)
  })
})
