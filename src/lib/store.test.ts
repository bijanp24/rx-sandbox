import { describe, it, expect } from 'vitest'
import { firstValueFrom, take, toArray } from 'rxjs'
import { createStore } from './store.js'

interface TestState {
  count: number
  label: string
}

const initial: TestState = { count: 0, label: 'hello' }

describe('createStore', () => {
  it('returns initial state via getValue()', () => {
    const store = createStore(initial)
    expect(store.getValue()).toEqual(initial)
    store.destroy()
  })

  it('emits initial state on subscription', async () => {
    const store = createStore(initial)
    const val = await firstValueFrom(store.state$)
    expect(val).toEqual(initial)
    store.destroy()
  })

  it('update() merges partial state', () => {
    const store = createStore(initial)
    store.update({ count: 5 })
    expect(store.getValue()).toEqual({ count: 5, label: 'hello' })
    store.destroy()
  })

  it('update() accepts an updater function', () => {
    const store = createStore(initial)
    store.update((prev) => ({ count: prev.count + 1 }))
    expect(store.getValue()).toEqual({ count: 1, label: 'hello' })
    store.destroy()
  })

  it('reset() restores initial state', () => {
    const store = createStore(initial)
    store.update({ count: 99, label: 'changed' })
    store.reset()
    expect(store.getValue()).toEqual(initial)
    store.destroy()
  })

  it('select() emits distinct slices', async () => {
    const store = createStore(initial)
    const counts$ = store.select((s) => s.count).pipe(take(3), toArray())
    const promise = firstValueFrom(counts$)

    store.update({ count: 1 })
    store.update({ label: 'ignored' }) // count unchanged — should not emit
    store.update({ count: 2 })

    const result = await promise
    expect(result).toEqual([0, 1, 2])
    store.destroy()
  })

  it('destroy() completes the observable', async () => {
    const store = createStore(initial)
    let completed = false
    store.state$.subscribe({ complete: () => { completed = true } })
    store.destroy()
    expect(completed).toBe(true)
  })
})
