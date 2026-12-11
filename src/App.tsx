import { useEffect, useState } from 'react'
import { RoadmapItemCard } from './RoadmapItemCard'
import { sampleRoadmap } from './sampleData'
import { loadRoadmap, saveRoadmap } from './storage'
import type { Roadmap } from './types'

function App() {
  const [roadmap, setRoadmap] = useState<Roadmap>(loadRoadmap)

  // Save on every change
  useEffect(() => {
    saveRoadmap(roadmap)
  }, [roadmap])

  function resetToSample() {
    if (confirm('Replace your roadmap with the sample data?')) {
      setRoadmap(sampleRoadmap)
    }
  }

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
      <footer className="footer">
        <button className="link-button" onClick={resetToSample}>
          Reset to sample data
        </button>
      </footer>
    </main>
  )
}

export default App
