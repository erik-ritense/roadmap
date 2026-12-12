import { createRoadmap, type RoadmapSummary } from './api'

/** Same limit as the backend */
const MAX_NAME_LENGTH = 100

/** Ask for a name and create an empty roadmap. Returns null if cancelled or it failed. */
export async function askAndCreateRoadmap(): Promise<RoadmapSummary | null> {
  const name = prompt('Name of the new roadmap:')?.trim()
  if (!name) return null
  if (name.length > MAX_NAME_LENGTH) {
    alert(`The name can be at most ${MAX_NAME_LENGTH} characters.`)
    return null
  }
  try {
    const created = await createRoadmap(name)
    return { id: created.id, name: created.name, updatedAt: created.updatedAt }
  } catch (error) {
    alert(`Could not create the roadmap:\n${(error as Error).message}`)
    return null
  }
}
