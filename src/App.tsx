import { RoadmapItemCard } from './RoadmapItemCard'
import { sampleRoadmap } from './sampleData'

function App() {
  return (
    <main className="app">
      <h1>Roadmap</h1>
      <ol className="roadmap">
        {sampleRoadmap.map((item) => (
          <RoadmapItemCard key={item.id} item={item} />
        ))}
      </ol>
    </main>
  )
}

export default App
