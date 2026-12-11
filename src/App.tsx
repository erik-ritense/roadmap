import { RoadmapItemCard } from './RoadmapItemCard'
import { sampleRoadmap } from './sampleData'
import { itemSize } from './size'

function App() {
  // The largest item fills the full bar width; others scale relative to it
  const maxSize = Math.max(1, ...sampleRoadmap.map(itemSize))

  return (
    <main className="app">
      <h1>Roadmap</h1>
      <ol className="roadmap">
        {sampleRoadmap.map((item) => (
          <RoadmapItemCard key={item.id} item={item} maxSize={maxSize} />
        ))}
      </ol>
    </main>
  )
}

export default App
