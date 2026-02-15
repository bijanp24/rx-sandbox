import type { OperatorType } from './playground-store.js'

interface UrlState {
  operator: OperatorType
  marbles: string[]
}

export function encodeUrlState(state: UrlState): string {
  const json = JSON.stringify(state)
  return btoa(json)
}

export function decodeUrlState(hash: string): UrlState | null {
  try {
    const json = atob(hash)
    const parsed = JSON.parse(json)
    if (parsed && typeof parsed.operator === 'string' && Array.isArray(parsed.marbles)) {
      return parsed as UrlState
    }
    return null
  } catch {
    return null
  }
}

export function setUrlHash(state: UrlState): void {
  const encoded = encodeUrlState(state)
  window.history.replaceState(null, '', `#${encoded}`)
}

export function getUrlHash(): UrlState | null {
  const hash = window.location.hash.slice(1)
  if (!hash) return null
  return decodeUrlState(hash)
}

export function generateMarbleTestCode(
  operator: OperatorType,
  inputMarbles: string[],
  outputMarble: string,
): string {
  const inputs = inputMarbles.map((m, i) => `  const source${i + 1} = cold('${m}')`).join('\n')
  return `import { TestScheduler } from 'rxjs/testing'
import { ${operator} } from 'rxjs'

const scheduler = new TestScheduler((actual, expected) => {
  expect(actual).toEqual(expected)
})

scheduler.run(({ cold, expectObservable }) => {
${inputs}
  const expected = '${outputMarble}'

  const result = source1.pipe(
    ${operator}(/* your transform */)
  )

  expectObservable(result).toBe(expected)
})
`
}
