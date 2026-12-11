import { useState } from 'react'
import type { RoadmapItem } from './types'

interface Props {
  item: RoadmapItem
}

export function RoadmapItemCard({ item }: Props) {
  const [expanded, setExpanded] = useState(false)

  return (
    <li className="roadmap-item">
      <button
        className="roadmap-item-header"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
      >
        <span className="chevron">{expanded ? '▾' : '▸'}</span>
        {item.title}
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
