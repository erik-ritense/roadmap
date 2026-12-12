import { createRoadmap, deleteRoadmap, renameRoadmap, type RoadmapSummary } from './api'

/** Same limit as the backend */
const MAX_NAME_LENGTH = 100

/** Ask for a roadmap name (prefilled with [current]); null if cancelled or invalid */
function askName(question: string, current = ''): string | null {
  const name = prompt(question, current)?.trim()
  if (!name) return null
  if (name.length > MAX_NAME_LENGTH) {
    alert(`The name can be at most ${MAX_NAME_LENGTH} characters.`)
    return null
  }
  return name
}

/** Ask for a name and create an empty roadmap. Returns null if cancelled or it failed. */
export async function askAndCreateRoadmap(): Promise<RoadmapSummary | null> {
  const name = askName('Name of the new roadmap:')
  if (!name) return null
  try {
    const created = await createRoadmap(name)
    return { id: created.id, name: created.name, updatedAt: created.updatedAt }
  } catch (error) {
    alert(`Could not create the roadmap:\n${(error as Error).message}`)
    return null
  }
}

/** Ask for a new name and rename the roadmap. Returns null if cancelled, unchanged or it failed. */
export async function askAndRenameRoadmap(roadmap: RoadmapSummary): Promise<RoadmapSummary | null> {
  const name = askName('New name for this roadmap:', roadmap.name)
  if (!name || name === roadmap.name) return null
  try {
    return await renameRoadmap(roadmap.id, name)
  } catch (error) {
    alert(`Could not rename the roadmap:\n${(error as Error).message}`)
    return null
  }
}

/** Ask for confirmation and delete the roadmap. Returns true if it was deleted. */
export async function confirmAndDeleteRoadmap(roadmap: RoadmapSummary): Promise<boolean> {
  if (
    !confirm(
      `Delete the roadmap "${roadmap.name}" for everyone?\n\nAll its items are deleted too. This can't be undone (tip: Export JSON first).`,
    )
  ) {
    return false
  }
  try {
    await deleteRoadmap(roadmap.id)
    return true
  } catch (error) {
    alert(`Could not delete the roadmap:\n${(error as Error).message}`)
    return false
  }
}
