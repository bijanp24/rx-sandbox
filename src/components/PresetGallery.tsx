import { PRESETS, type Preset } from '../demos/presets.js'
import styles from './PresetGallery.module.css'

interface PresetGalleryProps {
  activePresetId: string | null
  onSelect: (preset: Preset) => void
}

export function PresetGallery({ activePresetId, onSelect }: PresetGalleryProps) {
  return (
    <div className={styles.gallery}>
      {PRESETS.map((preset) => (
        <div
          key={preset.id}
          className={`${styles.card} ${preset.id === activePresetId ? styles.cardActive : ''}`}
          onClick={() => onSelect(preset)}
        >
          <span className={styles.cardCategory}>{preset.category}</span>
          <div className={styles.cardName}>{preset.name}</div>
          <div className={styles.cardDesc}>{preset.description}</div>
        </div>
      ))}
    </div>
  )
}
