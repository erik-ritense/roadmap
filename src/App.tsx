import { useState } from 'react'
import { RoadmapItemCard } from './RoadmapItemCard'
import { sampleRoadmap } from './sampleData'
import type { Roadmap } from './types'

function App() {
  const [roadmap, setRoadmap] = useState<Roadmap>(sampleRoadmap)

  function toggleSubItem(itemId: string, subItemId: string) {
    setRoadmap((current) =>
      current.map((item) =>
        item.id !== itemId
          ? item
          : {
              ...item,
              subItems: item.subItems.map((sub) =>
                sub.id === subItemId ? { ...sub, enabled: !sub.enabled } : sub,
              ),
            },
      ),
    )
  }

  return (
    <main className="app">
      <h1>Roadmap</h1>
      <ol className="roadmap">
        {roadmap.map((item) => (
          <RoadmapItemCard
            key={item.id}
            item={item}
            onToggleSubItem={(subItemId) => toggleSubItem(item.id, subItemId)}
          />
        ))}
      </ol>
    </main>
  )
}

export default App
