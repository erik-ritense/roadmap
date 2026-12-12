import { useState } from 'react'
import type { palette } from './colors'
import {
  dropPositionFor,
  hasDragType,
  readSubItemRef,
  SUB_ITEM_DRAG_TYPE,
  type DropPosition,
  type SubItemRef,
} from './dnd'
import { SizeSelect } from './SizeSelect'
import { TitleEditor } from './TitleEditor'
import type { Size, SubItem } from './types'

interface Props {
  itemId: string
  sub: SubItem
  color: (typeof palette)[keyof typeof palette]
  onToggle: () => void
  onSetSize: (size: Size) => void
  onRemove: () => void
  onRename: (title: string) => void
  /** A sub-item was dropped just before/after this one */
  onDropSubItem: (from: SubItemRef, position: DropPosition) => void
}

export function SubItemRow({
  itemId,
  sub,
  color,
  onToggle,
  onSetSize,
  onRemove,
  onRename,
  onDropSubItem,
}: Props) {
  const [dragging, setDragging] = useState(false)
  const [editing, setEditing] = useState(false)
  const [dropPosition, setDropPosition] = useState<DropPosition | null>(null)

  function handleDragOver(event: React.DragEvent<HTMLLIElement>) {
    if (!hasDragType(event, SUB_ITEM_DRAG_TYPE)) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
    setDropPosition(dropPositionFor(event))
  }

  function handleDragLeave(event: React.DragEvent<HTMLLIElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node)) {
      setDropPosition(null)
    }
  }

  function handleDrop(event: React.DragEvent<HTMLLIElement>) {
    const from = readSubItemRef(event)
    if (!from) return
    event.preventDefault() // tells the item card this drop is handled
    const position = dropPositionFor(event)
    setDropPosition(null)
    if (from.subItemId !== sub.id) onDropSubItem(from, position)
  }

  const classNames = [
    'sub-item',
    !sub.enabled && 'disabled',
    dragging && 'dragging',
    dropPosition && `drop-${dropPosition}`,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <li
      className={classNames}
      draggable={!editing} // otherwise selecting text in the field starts a drag
      onDragStart={(event) => {
        const ref: SubItemRef = { itemId, subItemId: sub.id }
        event.dataTransfer.setData(SUB_ITEM_DRAG_TYPE, JSON.stringify(ref))
        event.dataTransfer.effectAllowed = 'move'
        setDragging(true)
      }}
      onDragEnd={() => setDragging(false)}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <span className="drag-handle" aria-hidden="true">
        ⠿
      </span>
      {editing ? (
        <span className="sub-item-label">
          <input
            type="checkbox"
            checked={sub.enabled}
            onChange={onToggle}
            style={{ accentColor: color.accent }}
            aria-label={`Include ${sub.title}`}
          />
          <TitleEditor
            initialTitle={sub.title}
            onSave={(title) => {
              onRename(title)
              setEditing(false)
            }}
            onCancel={() => setEditing(false)}
            label={`New title for ${sub.title}`}
          />
        </span>
      ) : (
        <label className="sub-item-label">
          <input
            type="checkbox"
            checked={sub.enabled}
            onChange={onToggle}
            style={{ accentColor: color.accent }}
          />
          <span
            className="sub-item-title"
            onDoubleClick={(e) => {
              e.preventDefault()
              setEditing(true)
            }}
          >
            {sub.title}
          </span>
        </label>
      )}
      <SizeSelect
        className="size-badge"
        style={{ background: color.bg, color: color.accent }}
        value={sub.size}
        onChange={onSetSize}
        label={`Size of ${sub.title}`}
      />
      <button
        className="icon-button small row-action"
        onClick={() => setEditing(true)}
        disabled={editing}
        aria-label={`Rename ${sub.title}`}
        title="Rename sub-item"
      >
        ✎
      </button>
      <button
        className="icon-button small danger row-action"
        onClick={onRemove}
        aria-label={`Remove ${sub.title}`}
        title="Remove sub-item"
      >
        ×
      </button>
    </li>
  )
}
