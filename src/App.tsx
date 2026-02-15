import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  playgroundStore,
  createLane,
  type OperatorType,
} from './lib/playground-store.js'
import { simulateOperator } from './lib/stream-simulator.js'
import { serializeMarble } from './lib/marble-parser.js'
import { generateMarbleTestCode, setUrlHash, getUrlHash } from './lib/url-state.js'
import { useStore } from './hooks/use-store.js'
import { usePlayback } from './hooks/use-playback.js'
import { MarbleLane } from './components/MarbleLane.js'
import { OperatorSelector } from './components/OperatorSelector.js'
import { PlaybackControls } from './components/PlaybackControls.js'
import { HigherOrderVisualizer } from './components/HigherOrderVisualizer.js'
import { PresetGallery } from './components/PresetGallery.js'
import { CodeEditor } from './components/CodeEditor.js'
import type { Preset } from './demos/presets.js'
import './App.css'

const HIGHER_ORDER_OPS = new Set<OperatorType>([
  'mergeMap', 'switchMap', 'concatMap', 'exhaustMap',
])

function App() {
  usePlayback()

  const inputLanes = useStore(playgroundStore, (s) => s.inputLanes)
  const selectedOperator = useStore(playgroundStore, (s) => s.selectedOperator)
  const currentFrame = useStore(playgroundStore, (s) => s.currentFrame)
  const [activePresetId, setActivePresetId] = useState<string | null>(null)
  const [showPresets, setShowPresets] = useState(false)

  // Restore state from URL on mount
  useEffect(() => {
    const urlState = getUrlHash()
    if (urlState) {
      playgroundStore.update({
        selectedOperator: urlState.operator,
        inputLanes: urlState.marbles.map((m, i) =>
          createLane(`input-${i + 1}`, `Source ${String.fromCharCode(65 + i)}`, m, i),
        ),
      })
    }
  }, [])

  // Compute output via simulation
  const simulation = useMemo(
    () => simulateOperator(
      inputLanes.map((l) => l.marble),
      selectedOperator,
    ),
    [inputLanes, selectedOperator],
  )

  const outputMarble = useMemo(
    () => serializeMarble(simulation.outputEvents),
    [simulation],
  )

  const testCode = useMemo(
    () => generateMarbleTestCode(
      selectedOperator,
      inputLanes.map((l) => l.marble),
      outputMarble,
    ),
    [selectedOperator, inputLanes, outputMarble],
  )

  const isHigherOrder = HIGHER_ORDER_OPS.has(selectedOperator)

  const handleOperatorChange = useCallback((op: OperatorType) => {
    playgroundStore.update({ selectedOperator: op })
  }, [])

  const handleLaneMarbleChange = useCallback((laneId: string, marble: string) => {
    playgroundStore.update((prev) => ({
      inputLanes: prev.inputLanes.map((lane) =>
        lane.id === laneId ? { ...lane, marble } : lane,
      ),
    }))
  }, [])

  const handlePresetSelect = useCallback((preset: Preset) => {
    setActivePresetId(preset.id)
    playgroundStore.update({
      selectedOperator: preset.operator,
      inputLanes: preset.inputMarbles.map((m, i) =>
        createLane(`input-${i + 1}`, preset.inputLabels[i], m, i),
      ),
      currentFrame: 0,
      isPlaying: false,
    })
  }, [])

  const handleShareUrl = useCallback(() => {
    setUrlHash({
      operator: selectedOperator,
      marbles: inputLanes.map((l) => l.marble),
    })
    navigator.clipboard.writeText(window.location.href)
  }, [selectedOperator, inputLanes])

  return (
    <div className="app">
      <div className="header">
        <h1>rx-sandbox</h1>
        <span>Interactive RxJS Stream Playground</span>
      </div>

      <div className="section">
        <PlaybackControls />
      </div>

      <div className="section">
        <div className="sectionTitle">Input Streams</div>
        {inputLanes.map((lane) => (
          <MarbleLane
            key={lane.id}
            label={lane.label}
            marble={lane.marble}
            color={lane.color}
            editable
            currentFrame={currentFrame}
            onChange={(m) => handleLaneMarbleChange(lane.id, m)}
          />
        ))}
      </div>

      <div className="operatorDivider">
        <OperatorSelector
          value={selectedOperator}
          onChange={handleOperatorChange}
        />
      </div>

      {isHigherOrder ? (
        <div className="section">
          <HigherOrderVisualizer sourceMarble={inputLanes[0]?.marble ?? '---|'} />
        </div>
      ) : (
        <div className="section outputSection">
          <div className="sectionTitle">Output Stream</div>
          <MarbleLane
            label="Output"
            marble={outputMarble || '---'}
            color="#80cbc4"
            currentFrame={currentFrame}
          />
        </div>
      )}

      <div className="section">
        <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
          <button
            className="shareBtn"
            onClick={handleShareUrl}
            style={{
              padding: '6px 14px',
              background: '#2a2a3e',
              border: '1px solid #444',
              borderRadius: '6px',
              color: '#ccc',
              cursor: 'pointer',
              fontSize: '0.85rem',
            }}
          >
            Share URL
          </button>
          <button
            onClick={() => setShowPresets(!showPresets)}
            style={{
              padding: '6px 14px',
              background: showPresets ? '#646cff' : '#2a2a3e',
              border: '1px solid',
              borderColor: showPresets ? '#646cff' : '#444',
              borderRadius: '6px',
              color: showPresets ? '#fff' : '#ccc',
              cursor: 'pointer',
              fontSize: '0.85rem',
            }}
          >
            {showPresets ? 'Hide Presets' : 'Show Presets'}
          </button>
        </div>

        {showPresets && (
          <PresetGallery
            activePresetId={activePresetId}
            onSelect={handlePresetSelect}
          />
        )}
      </div>

      <div className="section">
        <CodeEditor code={testCode} readOnly />
      </div>
    </div>
  )
}

export default App
