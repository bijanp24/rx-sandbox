# rx-sandbox

Interactive RxJS Stream Playground — visually compose streams, see marble diagrams animate, and experiment with operators.

## Architecture

```
src/
├── lib/
│   ├── store.ts              # Generic createStore<T> using BehaviorSubject
│   ├── playground-store.ts   # App-level store for playground state
│   ├── marble-parser.ts      # Parse/serialize marble diagram strings
│   ├── stream-simulator.ts   # Simulate RxJS operators on marble-defined streams
│   └── url-state.ts          # Encode/decode playground state to URL hash
├── operators/
│   ├── retry-with-backoff.ts # Custom: exponential backoff retry
│   ├── buffer-until-idle.ts  # Custom: buffer until source goes idle
│   └── rate-limit.ts         # Custom: hard rate limit (drop excess)
├── components/
│   ├── MarbleLane.tsx        # Marble diagram renderer with editable input
│   ├── OperatorSelector.tsx  # Grouped operator dropdown
│   ├── PlaybackControls.tsx  # Play/pause/reset/speed controls
│   ├── HigherOrderVisualizer.tsx  # mergeMap/switchMap/concatMap/exhaustMap visualizer
│   ├── PresetGallery.tsx     # 15 preset demo cards
│   └── CodeEditor.tsx        # Read-only code view with "copy as marble test"
├── hooks/
│   ├── use-store.ts          # React hook to subscribe to Store<T>
│   └── use-playback.ts       # RxJS-driven animation loop
├── demos/
│   └── presets.ts            # 15 preset configurations
└── App.tsx                   # Main app layout
```

## Key Features

- **BehaviorSubject Store**: Generic `createStore<T>` factory — reused across all portfolio projects
- **3 Custom Operators**: `retryWithBackoff`, `bufferUntilIdle`, `rateLimit` — all tested
- **Marble Parser**: Parse and serialize marble diagram strings (`--a--b--|`)
- **Stream Simulator**: Apply any RxJS operator to marble-defined input streams
- **Higher-Order Visualizer**: See inner streams spawn/cancel for mergeMap, switchMap, concatMap, exhaustMap
- **15 Preset Demos**: Covering transform, filter, higher-order, combine, error, and time categories
- **Shareable URL State**: Encode operator + marble strings in URL hash
- **Copy as Marble Test**: Generate RxJS TestScheduler test code from current state

## Setup

```bash
npm install
npm run dev     # Start dev server
npm test        # Run all tests
npm run build   # Production build
```

## Tech Stack

- React 19, Vite 7, TypeScript 5.9, RxJS 7.8, Vitest 4
- CSS Modules for component styling
- Zero runtime dependencies beyond React + RxJS

## Part of the Polyglot Portfolio

**Project 1 of 4**: rx-sandbox → stream-forge → event-mesh → qubit-sim
