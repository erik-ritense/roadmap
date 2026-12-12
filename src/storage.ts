import { parseRoadmap } from './importExport'
import type { Roadmap } from './types'

/** Where the roadmap was kept before it moved to the server */
const STORAGE_KEY = 'roadmap.v1'

/**
 * The roadmap saved in this browser before the server existed, if any.
 * Used once to fill an empty server roadmap, so nobody loses their work.
 */
export function loadLocalRoadmap(): Roadmap | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const roadmap = parseRoadmap(JSON.parse(raw))
    return roadmap.length > 0 ? roadmap : null
  } catch {
    return null
  }
}
