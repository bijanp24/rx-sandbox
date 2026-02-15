import { useState, useMemo } from 'react'
import { simulateOperator, type SimulationResult } from '../lib/stream-simulator.js'
import { parseMarble, type MarbleEvent } from '../lib/marble-parser.js'
import styles from './HigherOrderVisualizer.module.css'

const STRATEGIES = ['mergeMap', 'switchMap', 'concatMap', 'exhaustMap'] as const
type Strategy = (typeof STRATEGIES)[number]

const INNER_COLORS = ['#4fc3f7', '#81c784', '#ffb74d', '#e57373', '#ba68c8']
const OUTER_COLOR = '#ffd54f'
const OUTPUT_COLOR = '#80cbc4'

const TRACK_WIDTH = 600
const PADDING = 12

function frameToX(frame: number, maxFrame: number): number {
  return PADDING + ((TRACK_WIDTH - 2 * PADDING) * frame) / maxFrame
}

interface HigherOrderVisualizerProps {
  sourceMarble: string
}

export function HigherOrderVisualizer({ sourceMarble }: HigherOrderVisualizerProps) {
  const [strategy, setStrategy] = useState<Strategy>('mergeMap')

  const result: SimulationResult = useMemo(
    () => simulateOperator([sourceMarble], strategy),
    [sourceMarble, strategy],
  )

  const maxFrame = Math.max(
    ...result.outputEvents.map((e) => e.frame),
    ...result.innerStreams.flatMap((s) => s.events.map((e) => e.frame)),
    100,
  )

  const outerEvents: MarbleEvent[] = useMemo(
    () => parseMarble(sourceMarble),
    [sourceMarble],
  )

  return (
    <div className={styles.container}>
      <div className={styles.title}>Higher-Order Observable Visualizer</div>

      <div className={styles.strategyTabs}>
        {STRATEGIES.map((s) => (
          <button
            key={s}
            className={`${styles.tab} ${s === strategy ? styles.tabActive : ''}`}
            onClick={() => setStrategy(s)}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Outer stream */}
      <div className={styles.outerTrack} style={{ width: TRACK_WIDTH }}>
        <div className={styles.trackLine} />
        {outerEvents
          .filter((e) => e.type === 'next')
          .map((e, i) => (
            <div
              key={i}
              className={styles.outerMarble}
              style={{
                left: frameToX(e.frame, maxFrame),
                backgroundColor: OUTER_COLOR,
              }}
            >
              {e.value}
            </div>
          ))}
      </div>

      {/* Inner streams */}
      <div className={styles.innerStreamGroup}>
        {result.innerStreams.map((stream, idx) => (
          <div key={stream.id}>
            <div className={styles.innerLabel}>
              inner({stream.sourceValue})
              {stream.cancelled && ' [cancelled]'}
            </div>
            <div className={styles.innerTrack} style={{ width: TRACK_WIDTH - 36 }}>
              <div className={styles.trackLine} />
              {stream.events.map((ev, j) => (
                <div
                  key={j}
                  className={styles.innerMarble}
                  style={{
                    left: frameToX(ev.frame, maxFrame),
                    backgroundColor: INNER_COLORS[idx % INNER_COLORS.length],
                  }}
                >
                  {ev.value}
                </div>
              ))}
              {stream.cancelled && (
                <span className={styles.cancelledLabel}>cancelled</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Output stream */}
      <div className={styles.outputTrack} style={{ width: TRACK_WIDTH }}>
        <div className={styles.trackLine} />
        {result.outputEvents
          .filter((e) => e.type === 'next')
          .map((e, i) => (
            <div
              key={i}
              className={styles.innerMarble}
              style={{
                left: frameToX(e.frame, maxFrame),
                backgroundColor: OUTPUT_COLOR,
              }}
            >
              {e.value}
            </div>
          ))}
      </div>

      <div className={styles.legend}>
        <span className={styles.legendItem}>
          <span className={styles.legendDot} style={{ backgroundColor: OUTER_COLOR }} />
          Outer emission
        </span>
        <span className={styles.legendItem}>
          <span className={styles.legendDot} style={{ backgroundColor: INNER_COLORS[0] }} />
          Inner stream
        </span>
        <span className={styles.legendItem}>
          <span className={styles.legendDot} style={{ backgroundColor: OUTPUT_COLOR }} />
          Output
        </span>
      </div>
    </div>
  )
}
