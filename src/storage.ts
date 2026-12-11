import { sampleRoadmap } from './sampleData'
import type { Roadmap } from './types'

/** Versioned key, so a future change to the data shape can use a new key */
const STORAGE_KEY = 'roadmap.v1'

/** Load the saved roadmap, or the sample data if nothing (valid) is saved */
export function loadRoadmap(): Roadmap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed: unknown = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed as Roadmap
    }
  } catch (error) {
    console.warn('Could not load saved roadmap, using sample data', error)
  }
  return sampleRoadmap
}

export function saveRoadmap(roadmap: Roadmap): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(roadmap))
}
