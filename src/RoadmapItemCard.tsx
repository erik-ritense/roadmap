import { useState } from 'react'
import { palette } from './colors'
import { itemHeight, itemSize } from './size'
import type { RoadmapItem } from './types'

interface Props {
  item: RoadmapItem
  onToggleSubItem: (subItemId: string) => void
}

export function RoadmapItemCard({ item, onToggleSubItem }: Props) {
  const [expanded, setExpanded] = useState(false)
  const size = itemSize(item)
  const color = palette[item.color]

  return (
    <li className="roadmap-item">
      <button
        className="roadmap-item-header"
        style={{
          height: `${itemHeight(size)}px`,
          background: color.bg,
          borderLeftColor: color.accent,
        }}
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
      >
        <span className="chevron">{expanded ? '▾' : '▸'}</span>
        <span className="item-title">{item.title}</span>
        <span className="item-size" style={{ color: color.accent }}>
          {size}
        </span>
      </button>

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
              <span
                className="size-badge"
                style={{ background: color.bg, color: color.accent }}
              >
                {sub.size}
              </span>
            </li>
          ))}
        </ul>
      )}
    </li>
  )
}
