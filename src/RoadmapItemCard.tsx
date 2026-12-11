import { useState } from 'react'
import { itemHeight, itemSize } from './size'
import type { RoadmapItem } from './types'

interface Props {
  item: RoadmapItem
}

export function RoadmapItemCard({ item }: Props) {
  const [expanded, setExpanded] = useState(false)
  const size = itemSize(item)

  return (
    <li className="roadmap-item">
      <button
        className="roadmap-item-header"
        style={{ height: `${itemHeight(size)}px` }}
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
      >
        <span className="chevron">{expanded ? '▾' : '▸'}</span>
        <span className="item-title">{item.title}</span>
        <span className="item-size">{size}</span>
      </button>

      {expanded && (
        <ul className="sub-items">
          {item.subItems.map((sub) => (
            <li key={sub.id} className="sub-item">
              <span>{sub.title}</span>
              <span className="size-badge">{sub.size}</span>
            </li>
          ))}
        </ul>
      )}
    </li>
  )
}
