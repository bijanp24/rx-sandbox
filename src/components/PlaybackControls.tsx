import { playgroundStore } from '../lib/playground-store.js'
import { useStore } from '../hooks/use-store.js'
import styles from './PlaybackControls.module.css'

export function PlaybackControls() {
  const isPlaying = useStore(playgroundStore, (s) => s.isPlaying)
  const currentFrame = useStore(playgroundStore, (s) => s.currentFrame)
  const totalFrames = useStore(playgroundStore, (s) => s.totalFrames)
  const speed = useStore(playgroundStore, (s) => s.playbackSpeed)

  const togglePlay = () => {
    playgroundStore.update({ isPlaying: !isPlaying })
  }

  const reset = () => {
    playgroundStore.update({ isPlaying: false, currentFrame: 0 })
  }

  const setSpeed = (s: number) => {
    playgroundStore.update({ playbackSpeed: s })
  }

  return (
    <div className={styles.controls}>
      <button
        className={`${styles.btn} ${isPlaying ? styles.btnActive : ''}`}
        onClick={togglePlay}
      >
        {isPlaying ? 'Pause' : 'Play'}
      </button>
      <button className={styles.btn} onClick={reset}>
        Reset
      </button>
      <span className={styles.speedLabel}>Speed:</span>
      {[0.5, 1, 2, 4].map((s) => (
        <button
          key={s}
          className={`${styles.btn} ${speed === s ? styles.btnActive : ''}`}
          onClick={() => setSpeed(s)}
        >
          {s}x
        </button>
      ))}
      <span className={styles.frameCounter}>
        Frame {currentFrame} / {totalFrames}
      </span>
    </div>
  )
}
