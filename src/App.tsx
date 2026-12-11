import { useEffect, useState } from 'react'
import { AddItemForm } from './AddItemForm'
import { nextColor } from './colors'
import { RoadmapItemCard } from './RoadmapItemCard'
import { sampleRoadmap } from './sampleData'
import { loadRoadmap, saveRoadmap } from './storage'
import type { DropPosition } from './dnd'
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

  /** Move an item one place up (-1) or down (+1) */
  function moveItemBy(itemId: string, delta: -1 | 1) {
    setRoadmap((current) => {
      const from = current.findIndex((item) => item.id === itemId)
      const to = from + delta
      if (from < 0 || to < 0 || to >= current.length) return current
      const next = [...current]
      ;[next[from], next[to]] = [next[to], next[from]]
      return next
    })
  }

  /** Move an item to just before/after another item (drag and drop) */
  function moveItemTo(
    draggedId: string,
    targetId: string,
    position: DropPosition,
  ) {
    setRoadmap((current) => {
      const dragged = current.find((item) => item.id === draggedId)
      if (!dragged) return current
      const rest = current.filter((item) => item.id !== draggedId)
      const targetIndex = rest.findIndex((item) => item.id === targetId)
      if (targetIndex < 0) return current
      const insertAt = position === 'before' ? targetIndex : targetIndex + 1
      return [...rest.slice(0, insertAt), dragged, ...rest.slice(insertAt)]
    })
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
        {roadmap.map((item, index) => (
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
            onMoveUp={index > 0 ? () => moveItemBy(item.id, -1) : undefined}
            onMoveDown={
              index < roadmap.length - 1
                ? () => moveItemBy(item.id, 1)
                : undefined
            }
            onDropItem={(draggedId, position) =>
              moveItemTo(draggedId, item.id, position)
            }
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
