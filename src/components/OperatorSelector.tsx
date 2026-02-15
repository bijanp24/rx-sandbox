import type { ChangeEvent } from 'react'
import type { OperatorType } from '../lib/playground-store.js'
import styles from './OperatorSelector.module.css'

const OPERATOR_DESCRIPTIONS: Record<OperatorType, string> = {
  map: 'Transform each value with a projection function.',
  filter: 'Only emit values that pass a predicate.',
  take: 'Emit only the first N values, then complete.',
  delay: 'Delay each emission by a specified time.',
  debounceTime: 'Emit a value only after a pause in emissions.',
  throttleTime: 'Emit a value, then ignore for a duration.',
  mergeMap: 'Map to inner observable, merge all inner emissions.',
  switchMap: 'Map to inner observable, cancel previous inner on new outer.',
  concatMap: 'Map to inner observable, queue and process one at a time.',
  exhaustMap: 'Map to inner observable, ignore new outer while inner is active.',
  scan: 'Accumulate values over time (like reduce).',
  distinctUntilChanged: 'Only emit when the current value differs from the last.',
  retry: 'Re-subscribe on error up to N times.',
  catchError: 'Catch errors and replace with a fallback.',
  bufferCount: 'Collect N values, then emit as an array.',
  combineLatestWith: 'Combine latest values from multiple sources.',
  withLatestFrom: 'Combine with latest value from another source on each emission.',
  startWith: 'Emit an initial value before source values.',
}

const OPERATOR_GROUPS: Record<string, OperatorType[]> = {
  'Transform': ['map', 'scan'],
  'Filter': ['filter', 'take', 'debounceTime', 'throttleTime', 'distinctUntilChanged'],
  'Higher-Order': ['mergeMap', 'switchMap', 'concatMap', 'exhaustMap'],
  'Combine': ['combineLatestWith', 'withLatestFrom', 'startWith'],
  'Buffer': ['bufferCount'],
  'Error': ['retry', 'catchError'],
  'Time': ['delay'],
}

interface OperatorSelectorProps {
  value: OperatorType
  onChange: (op: OperatorType) => void
}

export function OperatorSelector({ value, onChange }: OperatorSelectorProps) {
  const handleChange = (e: ChangeEvent<HTMLSelectElement>) => {
    onChange(e.target.value as OperatorType)
  }

  return (
    <div className={styles.selector}>
      <span className={styles.label}>Operator</span>
      <select className={styles.select} value={value} onChange={handleChange}>
        {Object.entries(OPERATOR_GROUPS).map(([group, ops]) => (
          <optgroup key={group} label={group}>
            {ops.map((op) => (
              <option key={op} value={op}>
                {op}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      <p className={styles.description}>{OPERATOR_DESCRIPTIONS[value]}</p>
    </div>
  )
}
