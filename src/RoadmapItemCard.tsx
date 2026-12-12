import { useState } from 'react'
import { AddSubItemForm } from './AddSubItemForm'
import { ColorPicker } from './ColorPicker'
import { palette, type ItemColor } from './colors'
import { LabelEditor } from './LabelEditor'
import {
  dropPositionFor,
  hasDragType,
  ITEM_DRAG_TYPE,
  readSubItemRef,
  SUB_ITEM_DRAG_TYPE,
  type DropPosition,
  type SubItemDropTarget,
  type SubItemRef,
} from './dnd'
import { itemHeight, itemSize } from './size'
import { SubItemRow } from './SubItemRow'
import { TitleEditor } from './TitleEditor'
import type { RoadmapItem, Size } from './types'

interface Props {
  item: RoadmapItem
  knownLabels: string[]
  onSetLabels: (labels: string[]) => void
  onToggleSubItem: (subItemId: string) => void
  onSetSubItemSize: (subItemId: string, size: Size) => void
  onAddSubItem: (title: string, size: Size) => void
  /** Move this item one place up/down; undefined when it can't move */
  onMoveUp?: () => void
  onMoveDown?: () => void
  /** Another item was dropped on this one */
  onDropItem: (draggedItemId: string, position: DropPosition) => void
  /** A sub-item was dropped into this item (target undefined = at the end) */
  onDropSubItem: (from: SubItemRef, target?: SubItemDropTarget) => void
  onRemove: () => void
  onRename: (title: string) => void
  onSetColor: (color: ItemColor) => void
  onRemoveSubItem: (subItemId: string) => void
  onRenameSubItem: (subItemId: string, title: string) => void
}

export function RoadmapItemCard({
  item,
  knownLabels,
  onSetLabels,
  onToggleSubItem,
  onSetSubItemSize,
  onAddSubItem,
  onMoveUp,
  onMoveDown,
  onDropItem,
  onDropSubItem,
  onRemove,
  onRename,
  onSetColor,
  onRemoveSubItem,
  onRenameSubItem,
}: Props) {
  const [expanded, setExpanded] = useState(false)
  const [editing, setEditing] = useState(false)
  /** Bumped by the "+ label" button to put the cursor in the label field */
  const [labelFocusRequest, setLabelFocusRequest] = useState(0)
  const size = itemSize(item)
  const color = palette[item.color]
  const [dragging, setDragging] = useState(false)
  const [dropPosition, setDropPosition] = useState<DropPosition | null>(null)
  /** A sub-item is dragged over this item (and would be appended to it) */
  const [subItemOver, setSubItemOver] = useState(false)

  function handleDragOver(event: React.DragEvent<HTMLLIElement>) {
    if (hasDragType(event, ITEM_DRAG_TYPE)) {
      event.preventDefault() // allow dropping here
      event.dataTransfer.dropEffect = 'move'
      setDropPosition(dropPositionFor(event))
    } else if (hasDragType(event, SUB_ITEM_DRAG_TYPE)) {
      event.preventDefault()
      event.dataTransfer.dropEffect = 'move'
      setSubItemOver(true)
    }
  }

  function handleDragLeave(event: React.DragEvent<HTMLLIElement>) {
    // Ignore leave events caused by moving over child elements
    if (!event.currentTarget.contains(event.relatedTarget as Node)) {
      setDropPosition(null)
      setSubItemOver(false)
    }
  }

  function handleDrop(event: React.DragEvent<HTMLLIElement>) {
    setSubItemOver(false)
    if (event.defaultPrevented) return // already handled by a sub-item row
    const from = readSubItemRef(event)
    if (from) {
      // Dropped on the item itself (header or empty space): append to the end
      event.preventDefault()
      onDropSubItem(from)
      return
    }
    const draggedId = event.dataTransfer.getData(ITEM_DRAG_TYPE)
    if (!draggedId) return
    event.preventDefault()
    const position = dropPositionFor(event)
    setDropPosition(null)
    if (draggedId !== item.id) onDropItem(draggedId, position)
  }

  function handleRemove() {
    const count = item.subItems.length
    if (
      count === 0 ||
      confirm(`Remove "${item.title}" and its ${count} sub-item${count === 1 ? '' : 's'}?`)
    ) {
      onRemove()
    }
  }

  const classNames = [
    'roadmap-item',
    dragging && 'dragging',
    dropPosition && `drop-${dropPosition}`,
    subItemOver && 'sub-item-over',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <li
      className={classNames}
      style={subItemOver ? { outlineColor: color.accent } : undefined}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div
        className="roadmap-item-header"
        draggable={!editing} // otherwise selecting text in the field starts a drag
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
        {editing ? (
          <TitleEditor
            initialTitle={item.title}
            onSave={(title) => {
              onRename(title)
              setEditing(false)
            }}
            onCancel={() => setEditing(false)}
            label={`New title for ${item.title}`}
          />
        ) : (
          <button
            className="item-toggle"
            onClick={() => setExpanded(!expanded)}
            onDoubleClick={() => setEditing(true)}
            aria-expanded={expanded}
          >
            <span className="chevron">{expanded ? '▾' : '▸'}</span>
            <span className="item-title">{item.title}</span>
          </button>
        )}
        <span className="item-labels">
          {item.labels.map((label) => (
            <span key={label} className="label-chip">
              {label}
            </span>
          ))}
          <button
            className="label-chip add-label-chip"
            onClick={() => {
              setExpanded(true)
              setLabelFocusRequest((n) => n + 1)
            }}
            aria-label={`Add label to ${item.title}`}
          >
            + label
          </button>
        </span>
        {/* Empty space in the header also opens/closes the item */}
        <span
          className="header-spacer"
          onClick={() => !editing && setExpanded(!expanded)}
        />
        <span className="item-size" style={{ color: color.accent }}>
          {size}
        </span>
        <span className="item-actions">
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
          <ColorPicker
            value={item.color}
            onChange={onSetColor}
            itemTitle={item.title}
          />
          <button
            onClick={() => setEditing(true)}
            disabled={editing}
            aria-label={`Rename ${item.title}`}
            title="Rename item"
          >
            ✎
          </button>
          <button
            className="remove-button"
            onClick={handleRemove}
            aria-label={`Remove ${item.title}`}
            title="Remove item"
          >
            ×
          </button>
        </span>
      </div>

      {expanded && (
        <LabelEditor
          focusRequest={labelFocusRequest}
          labels={item.labels}
          knownLabels={knownLabels}
          onChange={onSetLabels}
        />
      )}

      {expanded && (
        <ul className="sub-items">
          {item.subItems.map((sub) => (
            <SubItemRow
              key={sub.id}
              itemId={item.id}
              sub={sub}
              color={color}
              onToggle={() => onToggleSubItem(sub.id)}
              onSetSize={(size) => onSetSubItemSize(sub.id, size)}
              onRemove={() => onRemoveSubItem(sub.id)}
              onRename={(title) => onRenameSubItem(sub.id, title)}
              onDropSubItem={(from, position) =>
                onDropSubItem(from, { subItemId: sub.id, position })
              }
            />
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
