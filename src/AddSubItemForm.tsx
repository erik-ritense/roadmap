import { useState } from 'react'
import { SizeSelect } from './SizeSelect'
import type { Size } from './types'

interface Props {
  onAdd: (title: string, size: Size) => void
}

export function AddSubItemForm({ onAdd }: Props) {
  const [title, setTitle] = useState('')
  const [size, setSize] = useState<Size>(3)

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return
    onAdd(trimmed, size)
    setTitle('')
    setSize(3)
  }

  return (
    <form className="add-sub-item-form" onSubmit={handleSubmit}>
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="New sub-item…"
        aria-label="New sub-item title"
      />
      <SizeSelect value={size} onChange={setSize} label="New sub-item size" />
      <button className="btn" type="submit" disabled={!title.trim()}>
        Add
      </button>
    </form>
  )
}
