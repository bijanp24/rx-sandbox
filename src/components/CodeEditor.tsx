import { useCallback, useState } from 'react'
import styles from './CodeEditor.module.css'

interface CodeEditorProps {
  code: string
  onChange?: (code: string) => void
  readOnly?: boolean
}

export function CodeEditor({ code, onChange, readOnly = false }: CodeEditorProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }, [code])

  return (
    <div className={styles.editor}>
      <div className={styles.header}>
        <span className={styles.title}>Marble Test Code</span>
        <button className={styles.copyBtn} onClick={handleCopy}>
          {copied ? 'Copied!' : 'Copy as Marble Test'}
        </button>
      </div>
      <textarea
        className={styles.textarea}
        value={code}
        onChange={(e) => onChange?.(e.target.value)}
        readOnly={readOnly}
        spellCheck={false}
      />
    </div>
  )
}
