import {
  Observable,
  Subject,
  type OperatorFunction,
  map,
  filter,
  take,
  delay,
  debounceTime,
  throttleTime,
  mergeMap,
  switchMap,
  concatMap,
  exhaustMap,
  scan,
  distinctUntilChanged,
  retry,
  catchError,
  bufferCount,
  combineLatestWith,
  withLatestFrom,
  startWith,
  of,
} from 'rxjs'
import { parseMarble, type MarbleEvent } from './marble-parser.js'
import type { OperatorType } from './playground-store.js'

export interface SimulationEvent {
  frame: number
  type: 'next' | 'error' | 'complete'
  value?: string
  /** For higher-order operators: which inner stream this came from */
  innerStreamId?: string
}

export interface InnerStreamTrace {
  id: string
  sourceValue: string
  startFrame: number
  endFrame: number
  events: SimulationEvent[]
  cancelled: boolean
}

export interface SimulationResult {
  outputEvents: SimulationEvent[]
  innerStreams: InnerStreamTrace[]
}

/**
 * Simulate applying an operator to marble-defined source streams.
 * For higher-order operators, tracks inner stream lifecycle.
 */
export function simulateOperator(
  inputMarbles: string[],
  operator: OperatorType,
  frameSize = 10,
): SimulationResult {
  const inputEvents = inputMarbles.map((m) => parseMarble(m, frameSize))
  const outputEvents: SimulationEvent[] = []
  const innerStreams: InnerStreamTrace[] = []

  const primaryEvents = inputEvents[0] ?? []
  const secondaryEvents = inputEvents[1]

  const isHigherOrder = ['mergeMap', 'switchMap', 'concatMap', 'exhaustMap'].includes(operator)

  if (isHigherOrder) {
    return simulateHigherOrder(primaryEvents, operator as 'mergeMap' | 'switchMap' | 'concatMap' | 'exhaustMap', frameSize)
  }

  // For simple operators, replay through RxJS
  const source$ = replayEvents(primaryEvents)
  const secondary$ = secondaryEvents ? replayEvents(secondaryEvents) : undefined

  let op$: Observable<unknown>

  switch (operator) {
    case 'map':
      op$ = source$.pipe(map((v) => String(v).toUpperCase()))
      break
    case 'filter':
      op$ = source$.pipe(filter((v) => v !== undefined))
      break
    case 'take':
      op$ = source$.pipe(take(3))
      break
    case 'delay':
      op$ = source$.pipe(delay(20))
      break
    case 'debounceTime':
      op$ = source$.pipe(debounceTime(20))
      break
    case 'throttleTime':
      op$ = source$.pipe(throttleTime(20))
      break
    case 'scan':
      op$ = source$.pipe(scan((acc: string, val) => acc + String(val), ''))
      break
    case 'distinctUntilChanged':
      op$ = source$.pipe(distinctUntilChanged())
      break
    case 'retry':
      op$ = source$.pipe(retry(2))
      break
    case 'catchError':
      op$ = source$.pipe(catchError(() => of('!')))
      break
    case 'bufferCount':
      op$ = source$.pipe(bufferCount(2))
      break
    case 'combineLatestWith':
      op$ = secondary$
        ? source$.pipe(combineLatestWith(secondary$))
        : source$
      break
    case 'withLatestFrom':
      op$ = secondary$
        ? source$.pipe(withLatestFrom(secondary$))
        : source$
      break
    case 'startWith':
      op$ = source$.pipe(startWith('*'))
      break
    default:
      op$ = source$
  }

  let frame = 0
  op$.subscribe({
    next(v) {
      outputEvents.push({ frame, type: 'next', value: String(v) })
      frame += frameSize
    },
    error() {
      outputEvents.push({ frame, type: 'error' })
    },
    complete() {
      outputEvents.push({ frame, type: 'complete' })
    },
  })

  return { outputEvents, innerStreams }
}

function replayEvents(events: MarbleEvent[]): Observable<string> {
  return new Observable((subscriber) => {
    for (const ev of events) {
      if (ev.type === 'next') subscriber.next(ev.value ?? '')
      else if (ev.type === 'error') subscriber.error(new Error('marble error'))
      else subscriber.complete()
    }
  })
}

/**
 * Simulate higher-order operators with inner stream tracking.
 */
function simulateHigherOrder(
  outerEvents: MarbleEvent[],
  strategy: 'mergeMap' | 'switchMap' | 'concatMap' | 'exhaustMap',
  frameSize: number,
): SimulationResult {
  const outputEvents: SimulationEvent[] = []
  const innerStreams: InnerStreamTrace[] = []

  // Each outer emission spawns an inner stream that emits 3 values
  const innerDuration = 3
  let nextInnerId = 0

  // Build the operator pipeline
  const outer$ = new Subject<{ value: string; frame: number }>()

  function createInner(sourceValue: string, startFrame: number): Observable<SimulationEvent> {
    const id = `inner-${nextInnerId++}`
    const trace: InnerStreamTrace = {
      id,
      sourceValue,
      startFrame,
      endFrame: startFrame + innerDuration * frameSize,
      events: [],
      cancelled: false,
    }
    innerStreams.push(trace)

    return new Observable<SimulationEvent>((subscriber) => {
      for (let i = 0; i < innerDuration; i++) {
        const frame = startFrame + (i + 1) * frameSize
        const ev: SimulationEvent = {
          frame,
          type: 'next',
          value: `${sourceValue}${i}`,
          innerStreamId: id,
        }
        trace.events.push(ev)
        subscriber.next(ev)
      }
      trace.endFrame = startFrame + innerDuration * frameSize
      subscriber.complete()
      return () => {
        if (trace.events.length < innerDuration) {
          trace.cancelled = true
        }
      }
    })
  }

  type FlatMapOp = OperatorFunction<
    { value: string; frame: number },
    SimulationEvent
  >

  let flatOp: FlatMapOp
  switch (strategy) {
    case 'mergeMap':
      flatOp = mergeMap(({ value, frame }) => createInner(value, frame))
      break
    case 'switchMap':
      flatOp = switchMap(({ value, frame }) => createInner(value, frame))
      break
    case 'concatMap':
      flatOp = concatMap(({ value, frame }) => createInner(value, frame))
      break
    case 'exhaustMap':
      flatOp = exhaustMap(({ value, frame }) => createInner(value, frame))
      break
  }

  outer$.pipe(flatOp).subscribe({
    next(ev) {
      outputEvents.push(ev)
    },
    complete() {
      outputEvents.push({
        frame: outputEvents.length > 0
          ? outputEvents[outputEvents.length - 1].frame + frameSize
          : 0,
        type: 'complete',
      })
    },
  })

  // Replay outer events
  for (const ev of outerEvents) {
    if (ev.type === 'next') {
      outer$.next({ value: ev.value ?? '', frame: ev.frame })
    }
  }
  outer$.complete()

  return { outputEvents, innerStreams }
}
