import { useState } from 'react'
import { AddSubItemForm } from './AddSubItemForm'
import { palette } from './colors'
import { dropPositionFor, ITEM_DRAG_TYPE, type DropPosition } from './dnd'
import { itemHeight, itemSize } from './size'
import { SizeSelect } from './SizeSelect'
import type { RoadmapItem, Size } from './types'

interface Props {
  item: RoadmapItem
  onToggleSubItem: (subItemId: string) => void
  onSetSubItemSize: (subItemId: string, size: Size) => void
  onAddSubItem: (title: string, size: Size) => void
  /** Move this item one place up/down; undefined when it can't move */
  onMoveUp?: () => void
  onMoveDown?: () => void
  /** Another item was dropped on this one */
  onDropItem: (draggedItemId: string, position: DropPosition) => void
}

export function RoadmapItemCard({
  item,
  onToggleSubItem,
  onSetSubItemSize,
  onAddSubItem,
  onMoveUp,
  onMoveDown,
  onDropItem,
}: Props) {
  const [expanded, setExpanded] = useState(false)
  const size = itemSize(item)
  const color = palette[item.color]
  const [dragging, setDragging] = useState(false)
  const [dropPosition, setDropPosition] = useState<DropPosition | null>(null)

  function handleDragOver(event: React.DragEvent<HTMLLIElement>) {
    if (!event.dataTransfer.types.includes(ITEM_DRAG_TYPE)) return
    event.preventDefault() // allow dropping here
    event.dataTransfer.dropEffect = 'move'
    setDropPosition(dropPositionFor(event))
  }

  function handleDragLeave(event: React.DragEvent<HTMLLIElement>) {
    // Ignore leave events caused by moving over child elements
    if (!event.currentTarget.contains(event.relatedTarget as Node)) {
      setDropPosition(null)
    }
  }

  function handleDrop(event: React.DragEvent<HTMLLIElement>) {
    const draggedId = event.dataTransfer.getData(ITEM_DRAG_TYPE)
    if (!draggedId) return
    event.preventDefault()
    const position = dropPositionFor(event)
    setDropPosition(null)
    if (draggedId !== item.id) onDropItem(draggedId, position)
  }

  const classNames = [
    'roadmap-item',
    dragging && 'dragging',
    dropPosition && `drop-${dropPosition}`,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <li
      className={classNames}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div
        className="roadmap-item-header"
        draggable
        onDragStart={(event) => {
          event.dataTransfer.setData(ITEM_DRAG_TYPE, item.id)
          event.dataTransfer.effectAllowed = 'move'
          setDragging(true)
        }}
        onDragEnd={() => setDragging(false)}
        style={{
          height: `${itemHeight(size)}px`,
          background: color.bg,
          borderLeftColor: color.accent,
        }}
      >
        <span className="drag-handle" aria-hidden="true">
          ⠿
        </span>
        <button
          className="item-toggle"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
        >
          <span className="chevron">{expanded ? '▾' : '▸'}</span>
          <span className="item-title">{item.title}</span>
        </button>
        <span className="item-size" style={{ color: color.accent }}>
          {size}
        </span>
        <span className="move-buttons">
          <button
            onClick={onMoveUp}
            disabled={!onMoveUp}
            aria-label={`Move ${item.title} up`}
          >
            ↑
          </button>
          <button
            onClick={onMoveDown}
            disabled={!onMoveDown}
            aria-label={`Move ${item.title} down`}
          >
            ↓
          </button>
        </span>
      </div>

      {expanded && (
        <ul className="sub-items">
          {item.subItems.map((sub) => (
            <li
              key={sub.id}
              className={sub.enabled ? 'sub-item' : 'sub-item disabled'}
            >
              <label className="sub-item-label">
                <input
                  type="checkbox"
                  checked={sub.enabled}
                  onChange={() => onToggleSubItem(sub.id)}
                  style={{ accentColor: color.accent }}
                />
                <span className="sub-item-title">{sub.title}</span>
              </label>
              <SizeSelect
                className="size-badge"
                style={{ background: color.bg, color: color.accent }}
                value={sub.size}
                onChange={(size) => onSetSubItemSize(sub.id, size)}
                label={`Size of ${sub.title}`}
              />
            </li>
          ))}
          {item.subItems.length === 0 && (
            <li className="sub-items-empty">No sub-items yet</li>
          )}
          <li>
            <AddSubItemForm onAdd={onAddSubItem} />
          </li>
        </ul>
      )}
    </li>
  )
}
