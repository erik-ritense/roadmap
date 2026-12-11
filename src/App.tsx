import { sampleRoadmap } from './sampleData'

function App() {
  return (
    <main className="app">
      <h1>Roadmap</h1>
      <ol className="roadmap">
        {sampleRoadmap.map((item) => (
          <li key={item.id} className="roadmap-item">
            {item.title}
          </li>
        ))}
      </ol>
    </main>
  )
}

export default App
