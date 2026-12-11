import { useState } from 'react'
import { palette } from './colors'
import { itemHeight, itemSize } from './size'
import type { RoadmapItem } from './types'

interface Props {
  item: RoadmapItem
}

export function RoadmapItemCard({ item }: Props) {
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
        <span className="item-size" style={{ color: color.accent }}>{size}</span>
      </button>

      {expanded && (
        <ul className="sub-items">
          {item.subItems.map((sub) => (
            <li key={sub.id} className="sub-item">
              <span>{sub.title}</span>
              <span
                className="size-badge"
                style={{ background: color.bg, color: color.accent }}
              >{sub.size}</span>
            </li>
          ))}
        </ul>
      )}
    </li>
  )
}
