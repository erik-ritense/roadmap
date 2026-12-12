import type { RoadmapSummary } from './api'

/** Option value of the "New roadmap…" entry */
const NEW = 'new'

interface Props {
  roadmaps: RoadmapSummary[]
  selectedId: number
  onSelect: (id: number) => void
  onCreate: () => void
}

/**
 * The page title: a dropdown showing the current roadmap's name, to switch to another one
 * or create a new one.
 */
export function RoadmapSwitcher({ roadmaps, selectedId, onSelect, onCreate }: Props) {
  return (
    <select
      className="roadmap-switcher"
      aria-label="Roadmap"
      value={selectedId}
      onChange={(e) => {
        // Controlled select: picking "New roadmap…" doesn't change the value, so the
        // current roadmap stays selected in the dropdown
        if (e.target.value === NEW) onCreate()
        else onSelect(Number(e.target.value))
      }}
    >
      {roadmaps.map((r) => (
        <option key={r.id} value={r.id}>
          {r.name}
        </option>
      ))}
      <option disabled>──────────</option>
      <option value={NEW}>New roadmap…</option>
    </select>
  )
}
