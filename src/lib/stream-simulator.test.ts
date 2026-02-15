import { describe, it, expect } from 'vitest'
import { simulateOperator } from './stream-simulator.js'

describe('simulateOperator', () => {
  it('applies map operator', () => {
    const result = simulateOperator(['--a--b--|'], 'map')
    const values = result.outputEvents
      .filter((e) => e.type === 'next')
      .map((e) => e.value)
    expect(values).toEqual(['A', 'B'])
  })

  it('applies take operator', () => {
    const result = simulateOperator(['--a--b--c--d--|'], 'take')
    const values = result.outputEvents
      .filter((e) => e.type === 'next')
      .map((e) => e.value)
    expect(values).toEqual(['a', 'b', 'c'])
  })

  it('applies startWith operator', () => {
    const result = simulateOperator(['--a--|'], 'startWith')
    const values = result.outputEvents
      .filter((e) => e.type === 'next')
      .map((e) => e.value)
    expect(values[0]).toBe('*')
    expect(values[1]).toBe('a')
  })

  it('simulates mergeMap with inner streams', () => {
    const result = simulateOperator(['--a--b--|'], 'mergeMap')
    expect(result.innerStreams.length).toBe(2)
    expect(result.innerStreams[0].sourceValue).toBe('a')
    expect(result.innerStreams[1].sourceValue).toBe('b')
    // mergeMap keeps all inner streams alive
    expect(result.innerStreams.every((s) => !s.cancelled)).toBe(true)
  })

  it('simulates switchMap — inner streams may be conceptually cancelled', () => {
    const result = simulateOperator(['--a--b--|'], 'switchMap')
    expect(result.innerStreams.length).toBe(2)
    // Both complete synchronously in our simulation, so check output
    expect(result.outputEvents.filter((e) => e.type === 'next').length).toBeGreaterThan(0)
  })

  it('handles empty input', () => {
    const result = simulateOperator(['|'], 'map')
    expect(result.outputEvents).toEqual([{ frame: 0, type: 'complete' }])
  })
})
