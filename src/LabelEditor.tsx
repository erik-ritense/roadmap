import { useId, useState } from 'react'

interface Props {
  labels: string[]
  /** All labels used anywhere on the roadmap, offered as suggestions */
  knownLabels: string[]
  onChange: (labels: string[]) => void
}

/** Label chips with a remove (×) button, plus a field to add a label */
export function LabelEditor({ labels, knownLabels, onChange }: Props) {
  const [text, setText] = useState('')
  const listId = useId()

  const hasLabel = (label: string) =>
    labels.some((l) => l.toLowerCase() === label.toLowerCase())

  function addLabel(event: React.FormEvent) {
    event.preventDefault()
    const trimmed = text.trim()
    if (!trimmed) return
    // Reuse the spelling of an existing label (e.g. "Q1" when typing "q1")
    const label =
      knownLabels.find((l) => l.toLowerCase() === trimmed.toLowerCase()) ?? trimmed
    if (!hasLabel(label)) onChange([...labels, label])
    setText('')
  }

  return (
    <div className="label-editor">
      {labels.map((label) => (
        <span key={label} className="label-chip">
          {label}
          <button
            onClick={() => onChange(labels.filter((l) => l !== label))}
            aria-label={`Remove label ${label}`}
            title="Remove label"
          >
            ×
          </button>
        </span>
      ))}
      <form onSubmit={addLabel}>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add label…"
          aria-label="Add label"
          list={listId}
        />
        <datalist id={listId}>
          {knownLabels
            .filter((l) => !hasLabel(l))
            .map((l) => (
              <option key={l} value={l} />
            ))}
        </datalist>
      </form>
    </div>
  )
}
