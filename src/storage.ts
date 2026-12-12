import { parseRoadmap } from './importExport'
import { sampleRoadmap } from './sampleData'
import type { Roadmap } from './types'

/** Versioned key, so a future change to the data shape can use a new key */
const STORAGE_KEY = 'roadmap.v1'

/** Load the saved roadmap, or the sample data if nothing (valid) is saved */
export function loadRoadmap(): Roadmap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      return parseRoadmap(JSON.parse(raw))
    }
  } catch (error) {
    // Keep the unreadable data so it isn't lost when the sample data gets saved
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) localStorage.setItem(`${STORAGE_KEY}.backup`, raw)
    console.warn(
      `Could not load saved roadmap, using sample data. The old data is kept in "${STORAGE_KEY}.backup".`,
      error,
    )
  }
  return sampleRoadmap
}

export function saveRoadmap(roadmap: Roadmap): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(roadmap))
}
