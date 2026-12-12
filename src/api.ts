import { getAccessToken } from './auth'
import { parseRoadmap } from './importExport'
import type { Roadmap } from './types'

/** The shared roadmap as stored on the server */
export interface ServerRoadmap {
  /** Bumped by the server on every save */
  version: number
  updatedAt: string
  items: Roadmap
}

/** Thrown when someone else saved the roadmap after we loaded it */
export class ConflictError extends Error {
  constructor() {
    super('The roadmap was changed by someone else.')
  }
}

export async function fetchRoadmap(): Promise<ServerRoadmap> {
  const response = await fetch('/api/roadmap', {
    headers: { Authorization: `Bearer ${await getAccessToken()}` },
  })
  if (!response.ok) {
    throw new Error(`Loading failed (${response.status} ${response.statusText})`)
  }
  return toServerRoadmap(await response.json())
}

/** Save the whole roadmap. [version] is the version our changes are based on. */
export async function saveRoadmap(version: number, items: Roadmap): Promise<ServerRoadmap> {
  const response = await fetch('/api/roadmap', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${await getAccessToken()}`,
    },
    body: JSON.stringify({ version, items }),
  })
  if (response.status === 409) throw new ConflictError()
  if (!response.ok) {
    throw new Error(`Saving failed (${response.status} ${response.statusText})`)
  }
  return toServerRoadmap(await response.json())
}

function toServerRoadmap(data: ServerRoadmap): ServerRoadmap {
  return { ...data, items: parseRoadmap(data.items) }
}
