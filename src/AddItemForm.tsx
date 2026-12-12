import { useState } from 'react'

interface Props {
  onAdd: (title: string) => void
}

export function AddItemForm({ onAdd }: Props) {
  const [title, setTitle] = useState('')

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return
    onAdd(trimmed)
    setTitle('')
  }

  return (
    <form className="add-item-form" onSubmit={handleSubmit}>
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="New roadmap item…"
        aria-label="New roadmap item title"
      />
      <button className="btn btn-primary" type="submit" disabled={!title.trim()}>
        Add item
      </button>
    </form>
  )
}
