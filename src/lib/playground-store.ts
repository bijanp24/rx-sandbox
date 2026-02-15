import { createStore } from './store.js'
import type { MarbleEvent } from './marble-parser.js'

export type OperatorType =
  | 'map'
  | 'filter'
  | 'take'
  | 'delay'
  | 'debounceTime'
  | 'throttleTime'
  | 'mergeMap'
  | 'switchMap'
  | 'concatMap'
  | 'exhaustMap'
  | 'scan'
  | 'distinctUntilChanged'
  | 'retry'
  | 'catchError'
  | 'bufferCount'
  | 'combineLatestWith'
  | 'withLatestFrom'
  | 'startWith'

export interface StreamLane {
  id: string
  label: string
  marble: string
  events: MarbleEvent[]
  color: string
}

export interface PlaygroundState {
  inputLanes: StreamLane[]
  outputLane: StreamLane | null
  selectedOperator: OperatorType
  isPlaying: boolean
  playbackSpeed: number
  currentFrame: number
  totalFrames: number
}

const COLORS = ['#4fc3f7', '#81c784', '#ffb74d', '#e57373', '#ba68c8', '#4dd0e1']

export function createLane(
  id: string,
  label: string,
  marble: string,
  colorIndex: number,
): StreamLane {
  return {
    id,
    label,
    marble,
    events: [],
    color: COLORS[colorIndex % COLORS.length],
  }
}

const initialState: PlaygroundState = {
  inputLanes: [
    createLane('input-1', 'Source A', '--a--b--c--d--|', 0),
    createLane('input-2', 'Source B', '---1---2---3--|', 1),
  ],
  outputLane: null,
  selectedOperator: 'map',
  isPlaying: false,
  playbackSpeed: 1,
  currentFrame: 0,
  totalFrames: 150,
}

export const playgroundStore = createStore(initialState)
