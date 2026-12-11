import { useState } from 'react'
import { AddSubItemForm } from './AddSubItemForm'
import { palette } from './colors'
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
}

export function RoadmapItemCard({
  item,
  onToggleSubItem,
  onSetSubItemSize,
  onAddSubItem,
  onMoveUp,
  onMoveDown,
}: Props) {
  const [expanded, setExpanded] = useState(false)
  const size = itemSize(item)
  const color = palette[item.color]

  return (
    <li className="roadmap-item">
      <div
        className="roadmap-item-header"
        style={{
          height: `${itemHeight(size)}px`,
          background: color.bg,
          borderLeftColor: color.accent,
        }}
      >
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
