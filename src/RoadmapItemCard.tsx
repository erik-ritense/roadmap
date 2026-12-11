import { useState } from 'react'
import { itemSize } from './size'
import type { RoadmapItem } from './types'

interface Props {
  item: RoadmapItem
  /** Size of the largest item on the roadmap, used to scale the bar */
  maxSize: number
}

export function RoadmapItemCard({ item, maxSize }: Props) {
  const [expanded, setExpanded] = useState(false)
  const size = itemSize(item)

  return (
    <li className="roadmap-item">
      <button
        className="roadmap-item-header"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
      >
        <span className="chevron">{expanded ? '▾' : '▸'}</span>
        <span className="item-title">{item.title}</span>
        <span className="size-bar-track">
          <span
            className="size-bar"
            style={{ width: `${(size / maxSize) * 100}%` }}
          />
        </span>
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
