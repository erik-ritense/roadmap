import { useEffect, useRef, useState } from 'react'

interface Props {
  initialTitle: string
  /** Called with the new (trimmed, non-empty) title */
  onSave: (title: string) => void
  /** Called when editing ends without a change */
  onCancel: () => void
  label: string
}

/**
 * Inline text field for renaming.
 * Enter or clicking elsewhere saves; Escape cancels; an empty title is ignored.
 */
export function TitleEditor({ initialTitle, onSave, onCancel, label }: Props) {
  const [title, setTitle] = useState(initialTitle)
  const inputRef = useRef<HTMLInputElement>(null)
  // Escape triggers a blur too; this stops that blur from saving
  const cancelled = useRef(false)

  useEffect(() => {
    inputRef.current?.focus()
    inputRef.current?.select()
  }, [])

  function finish() {
    if (cancelled.current) return
    const trimmed = title.trim()
    if (trimmed && trimmed !== initialTitle) onSave(trimmed)
    else onCancel()
  }

  return (
    <input
      ref={inputRef}
      className="title-editor"
      type="text"
      value={title}
      onChange={(e) => setTitle(e.target.value)}
      onBlur={finish}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault()
          inputRef.current?.blur() // saves via onBlur
        } else if (e.key === 'Escape') {
          cancelled.current = true
          onCancel()
        }
      }}
      aria-label={label}
    />
  )
}
