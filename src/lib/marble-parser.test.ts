import { describe, it, expect } from 'vitest'
import { parseMarble, serializeMarble, type MarbleEvent } from './marble-parser.js'

describe('parseMarble', () => {
  it('parses simple emissions', () => {
    const events = parseMarble('--a--b--|')
    expect(events).toEqual([
      { frame: 20, type: 'next', value: 'a' },
      { frame: 50, type: 'next', value: 'b' },
      { frame: 80, type: 'complete' },
    ])
  })

  it('parses error termination', () => {
    const events = parseMarble('-a-#')
    expect(events).toEqual([
      { frame: 10, type: 'next', value: 'a' },
      { frame: 30, type: 'error' },
    ])
  })

  it('parses synchronous groups', () => {
    const events = parseMarble('-(ab)--c|')
    expect(events).toEqual([
      { frame: 10, type: 'next', value: 'a' },
      { frame: 10, type: 'next', value: 'b' },
      { frame: 40, type: 'next', value: 'c' },
      { frame: 50, type: 'complete' },
    ])
  })

  it('parses empty marble string', () => {
    expect(parseMarble('')).toEqual([])
  })

  it('ignores spaces', () => {
    const events = parseMarble('- a - b |')
    expect(events).toEqual([
      { frame: 10, type: 'next', value: 'a' },
      { frame: 30, type: 'next', value: 'b' },
      { frame: 40, type: 'complete' },
    ])
  })
})

describe('serializeMarble', () => {
  it('serializes simple events', () => {
    const events: MarbleEvent[] = [
      { frame: 20, type: 'next', value: 'a' },
      { frame: 50, type: 'next', value: 'b' },
      { frame: 80, type: 'complete' },
    ]
    expect(serializeMarble(events)).toBe('--a--b--|')
  })

  it('serializes synchronous groups', () => {
    const events: MarbleEvent[] = [
      { frame: 10, type: 'next', value: 'a' },
      { frame: 10, type: 'next', value: 'b' },
    ]
    expect(serializeMarble(events)).toBe('-(ab)')
  })

  it('handles empty events', () => {
    expect(serializeMarble([])).toBe('')
  })

  it('roundtrips simple marble', () => {
    const original = '--a--b--|'
    const result = serializeMarble(parseMarble(original))
    expect(result).toBe(original)
  })
})
