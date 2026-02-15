import { useEffect } from 'react'
import {
  interval,
  filter,
  withLatestFrom,
  map,
  switchMap,
  EMPTY,
} from 'rxjs'
import { playgroundStore } from '../lib/playground-store.js'

/**
 * Drives the playback animation loop via RxJS.
 * Advances currentFrame while isPlaying is true.
 */
export function usePlayback() {
  useEffect(() => {
    const sub = playgroundStore
      .select((s) => ({ isPlaying: s.isPlaying, speed: s.playbackSpeed }))
      .pipe(
        switchMap(({ isPlaying, speed }) =>
          isPlaying ? interval(100 / speed) : EMPTY,
        ),
        withLatestFrom(playgroundStore.select((s) => s.totalFrames)),
        map(([, totalFrames]) => {
          const current = playgroundStore.getValue().currentFrame
          return { current, totalFrames }
        }),
        filter(({ current, totalFrames }) => current < totalFrames),
      )
      .subscribe(({ current }) => {
        playgroundStore.update({ currentFrame: current + 1 })
      })

    // Auto-stop when reaching end
    const stopSub = playgroundStore
      .select((s) => ({ current: s.currentFrame, total: s.totalFrames }))
      .pipe(filter(({ current, total }) => current >= total))
      .subscribe(() => {
        playgroundStore.update({ isPlaying: false })
      })

    return () => {
      sub.unsubscribe()
      stopSub.unsubscribe()
    }
  }, [])
}
