import { type ChangeEvent, useCallback, useRef } from 'react'
import { parseMarble, type MarbleEvent } from '../lib/marble-parser.js'
import styles from './MarbleLane.module.css'

interface MarbleLaneProps {
  label: string
  marble: string
  color: string
  editable?: boolean
  currentFrame?: number
  onChange?: (marble: string) => void
}

const PADDING = 12
const FRAME_SIZE = 10

function eventToPercent(event: MarbleEvent, totalWidth: number): number {
  const maxFrame = 150 // default total timeline length
  return PADDING + ((totalWidth - 2 * PADDING) * event.frame) / (maxFrame * FRAME_SIZE)
}

export function MarbleLane({
  label,
  marble,
  color,
  editable = false,
  currentFrame = -1,
  onChange,
}: MarbleLaneProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const events = parseMarble(marble)

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      onChange?.(e.target.value)
    },
    [onChange],
  )

  const trackWidth = trackRef.current?.offsetWidth ?? 600

  return (
    <div className={styles.lane}>
      <div className={styles.laneHeader}>
        <span className={styles.colorDot} style={{ backgroundColor: color }} />
        {label}
      </div>
      <div className={styles.timeline} ref={trackRef}>
        <div className={styles.timelineTrack} />
        {events.map((event, i) => {
          const left = eventToPercent(event, trackWidth)
          const isPast = currentFrame >= 0 && event.frame <= currentFrame * FRAME_SIZE

          if (event.type === 'complete') {
            return (
              <div
                key={i}
                className={styles.completionMark}
                style={{
                  left: `${left}px`,
                  backgroundColor: color,
                  opacity: isPast ? 1 : 0.4,
                }}
              />
            )
          }
          if (event.type === 'error') {
            return (
              <span
                key={i}
                className={styles.errorMark}
                style={{
                  left: `${left}px`,
                  color: '#e57373',
                  opacity: isPast ? 1 : 0.4,
                }}
              >
                X
              </span>
            )
          }
          return (
            <div
              key={i}
              className={styles.marble}
              style={{
                left: `${left}px`,
                backgroundColor: color,
                opacity: isPast ? 1 : 0.6,
              }}
            >
              {event.value}
            </div>
          )
        })}
      </div>
      {editable && (
        <input
          className={styles.marbleInput}
          value={marble}
          onChange={handleChange}
          placeholder="e.g. --a--b--c--|"
          spellCheck={false}
        />
      )}
    </div>
  )
}
