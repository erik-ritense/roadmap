import type { RoadmapSummary } from './api'

interface Props {
  roadmaps: RoadmapSummary[]
  selectedId: number
  onSelect: (id: number) => void
}

/** The page title: a dropdown showing the current roadmap's name, to switch to another one */
export function RoadmapSwitcher({ roadmaps, selectedId, onSelect }: Props) {
  return (
    <select
      className="roadmap-switcher"
      aria-label="Roadmap"
      value={selectedId}
      onChange={(e) => onSelect(Number(e.target.value))}
    >
      {roadmaps.map((r) => (
        <option key={r.id} value={r.id}>
          {r.name}
        </option>
      ))}
    </select>
  )
}
