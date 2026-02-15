import type { OperatorType } from '../lib/playground-store.js'

export interface Preset {
  id: string
  name: string
  description: string
  category: 'transform' | 'filter' | 'higher-order' | 'combine' | 'error' | 'time'
  operator: OperatorType
  inputMarbles: string[]
  inputLabels: string[]
}

export const PRESETS: Preset[] = [
  {
    id: 'map-basic',
    name: 'map — Transform Values',
    description: 'Each emission is transformed through a projection function. Here: uppercase.',
    category: 'transform',
    operator: 'map',
    inputMarbles: ['--a--b--c--d--|'],
    inputLabels: ['Source'],
  },
  {
    id: 'filter-basic',
    name: 'filter — Conditional Pass',
    description: 'Only values matching the predicate are emitted.',
    category: 'filter',
    operator: 'filter',
    inputMarbles: ['--a--b--a--b--|'],
    inputLabels: ['Source'],
  },
  {
    id: 'take-three',
    name: 'take(3) — First N Values',
    description: 'Emits only the first 3 values, then completes.',
    category: 'filter',
    operator: 'take',
    inputMarbles: ['--a--b--c--d--e--|'],
    inputLabels: ['Source'],
  },
  {
    id: 'debounce-search',
    name: 'debounceTime — Wait for Pause',
    description: 'Simulates search-as-you-type: only emits after the user stops typing.',
    category: 'time',
    operator: 'debounceTime',
    inputMarbles: ['-ab---c-de---f--|'],
    inputLabels: ['Keystrokes'],
  },
  {
    id: 'throttle-scroll',
    name: 'throttleTime — Rate Limit',
    description: 'Like scroll event throttling: emit first, ignore subsequent for a window.',
    category: 'time',
    operator: 'throttleTime',
    inputMarbles: ['-abcdefgh----i--|'],
    inputLabels: ['Scroll events'],
  },
  {
    id: 'scan-counter',
    name: 'scan — Running Accumulator',
    description: 'Like Array.reduce but emits each intermediate result.',
    category: 'transform',
    operator: 'scan',
    inputMarbles: ['--a--b--c--|'],
    inputLabels: ['Source'],
  },
  {
    id: 'distinct',
    name: 'distinctUntilChanged',
    description: 'Suppress consecutive duplicates.',
    category: 'filter',
    operator: 'distinctUntilChanged',
    inputMarbles: ['--a--a--b--b--a--|'],
    inputLabels: ['Source'],
  },
  {
    id: 'mergemap-parallel',
    name: 'mergeMap — Parallel Inner Streams',
    description: 'Each outer value spawns an inner stream. All run concurrently.',
    category: 'higher-order',
    operator: 'mergeMap',
    inputMarbles: ['--a-----b-----c--|'],
    inputLabels: ['Outer'],
  },
  {
    id: 'switchmap-cancel',
    name: 'switchMap — Cancel Previous',
    description: 'New outer emission cancels the current inner stream. Used for search autocomplete.',
    category: 'higher-order',
    operator: 'switchMap',
    inputMarbles: ['--a--b--------c--|'],
    inputLabels: ['Outer'],
  },
  {
    id: 'concatmap-queue',
    name: 'concatMap — Queue Inner Streams',
    description: 'Inner streams are queued and processed one at a time, in order.',
    category: 'higher-order',
    operator: 'concatMap',
    inputMarbles: ['--a--b--c--|'],
    inputLabels: ['Outer'],
  },
  {
    id: 'exhaustmap-ignore',
    name: 'exhaustMap — Ignore While Busy',
    description: 'While an inner stream is active, new outer emissions are dropped. Used for "submit" buttons.',
    category: 'higher-order',
    operator: 'exhaustMap',
    inputMarbles: ['--a-bc-------d--|'],
    inputLabels: ['Outer'],
  },
  {
    id: 'combine-latest',
    name: 'combineLatestWith — Merge Latest',
    description: 'Emit combined value whenever either source emits (after both have emitted at least once).',
    category: 'combine',
    operator: 'combineLatestWith',
    inputMarbles: ['--a-----b-----c--|', '----1-----2------|'],
    inputLabels: ['Source A', 'Source B'],
  },
  {
    id: 'with-latest',
    name: 'withLatestFrom — Sample Other',
    description: 'On each primary emission, combine with the latest value from the secondary.',
    category: 'combine',
    operator: 'withLatestFrom',
    inputMarbles: ['--a-----b-----c--|', '----1-----2------|'],
    inputLabels: ['Primary', 'Secondary'],
  },
  {
    id: 'start-with',
    name: 'startWith — Initial Value',
    description: 'Emit a synchronous default value before the source starts.',
    category: 'transform',
    operator: 'startWith',
    inputMarbles: ['----a--b--|'],
    inputLabels: ['Source'],
  },
  {
    id: 'catch-error-fallback',
    name: 'catchError — Fallback on Error',
    description: 'Replace an error with a fallback emission instead of propagating.',
    category: 'error',
    operator: 'catchError',
    inputMarbles: ['--a--b--#'],
    inputLabels: ['Source'],
  },
]
