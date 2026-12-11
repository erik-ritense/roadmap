import { useEffect, useState } from 'react'
import { AddItemForm } from './AddItemForm'
import { nextColor } from './colors'
import { RoadmapItemCard } from './RoadmapItemCard'
import { sampleRoadmap } from './sampleData'
import { loadRoadmap, saveRoadmap } from './storage'
import type { Roadmap, RoadmapItem, Size, SubItem } from './types'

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

  function addItem(title: string) {
    setRoadmap((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        title,
        color: nextColor(current.map((item) => item.color)),
        subItems: [],
      },
    ])
  }

  /** Apply a change to one roadmap item */
  function updateItem(itemId: string, change: (item: RoadmapItem) => RoadmapItem) {
    setRoadmap((current) =>
      current.map((item) => (item.id === itemId ? change(item) : item)),
    )
  }

  /** Apply a change to one sub-item of a roadmap item */
  function updateSubItem(
    itemId: string,
    subItemId: string,
    change: (sub: SubItem) => SubItem,
  ) {
    updateItem(itemId, (item) => ({
      ...item,
      subItems: item.subItems.map((sub) =>
        sub.id === subItemId ? change(sub) : sub,
      ),
    }))
  }

  function addSubItem(itemId: string, title: string, size: Size) {
    updateItem(itemId, (item) => ({
      ...item,
      subItems: [
        ...item.subItems,
        { id: crypto.randomUUID(), title, size, enabled: true },
      ],
    }))
  }

  return (
    <main className="app">
      <h1>Roadmap</h1>
      <ol className="roadmap">
        {roadmap.map((item) => (
          <RoadmapItemCard
            key={item.id}
            item={item}
            onToggleSubItem={(subItemId) =>
              updateSubItem(item.id, subItemId, (sub) => ({
                ...sub,
                enabled: !sub.enabled,
              }))
            }
            onSetSubItemSize={(subItemId, size) =>
              updateSubItem(item.id, subItemId, (sub) => ({ ...sub, size }))
            }
            onAddSubItem={(title, size) => addSubItem(item.id, title, size)}
          />
        ))}
      </ol>
      <AddItemForm onAdd={addItem} />
      <footer className="footer">
        <button className="link-button" onClick={resetToSample}>
          Reset to sample data
        </button>
      </footer>
    </main>
  )
}

export default App
