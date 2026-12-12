import { getAccessToken } from './auth'
import { parseRoadmap } from './importExport'
import type { Roadmap } from './types'

/** A roadmap in the list of all roadmaps */
export interface RoadmapSummary {
  id: number
  name: string
  updatedAt: string
}

/** One roadmap as stored on the server */
export interface ServerRoadmap {
  id: number
  name: string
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

/** fetch() with the access token, throwing a readable error for failed requests */
async function apiFetch(path: string, action: string, init: RequestInit = {}): Promise<Response> {
  const response = await fetch(path, {
    ...init,
    headers: {
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      Authorization: `Bearer ${await getAccessToken()}`,
    },
  })
  if (response.status === 409) throw new ConflictError()
  if (!response.ok) {
    throw new Error(`${action} failed (${response.status} ${response.statusText})`)
  }
  return response
}

export async function fetchRoadmaps(): Promise<RoadmapSummary[]> {
  return (await apiFetch('/api/roadmaps', 'Loading roadmaps')).json()
}

export async function createRoadmap(name: string): Promise<ServerRoadmap> {
  const response = await apiFetch('/api/roadmaps', 'Creating roadmap', {
    method: 'POST',
    body: JSON.stringify({ name }),
  })
  return toServerRoadmap(await response.json())
}

export async function renameRoadmap(id: number, name: string): Promise<RoadmapSummary> {
  const response = await apiFetch(`/api/roadmaps/${id}`, 'Renaming', {
    method: 'PATCH',
    body: JSON.stringify({ name }),
  })
  return response.json()
}

export async function deleteRoadmap(id: number): Promise<void> {
  await apiFetch(`/api/roadmaps/${id}`, 'Deleting', { method: 'DELETE' })
}

export async function fetchRoadmap(id: number): Promise<ServerRoadmap> {
  return toServerRoadmap(await (await apiFetch(`/api/roadmaps/${id}`, 'Loading')).json())
}

/** Save a roadmap's items. [version] is the version our changes are based on. */
export async function saveRoadmap(
  id: number,
  version: number,
  items: Roadmap,
): Promise<ServerRoadmap> {
  const response = await apiFetch(`/api/roadmaps/${id}`, 'Saving', {
    method: 'PUT',
    body: JSON.stringify({ version, items }),
  })
  return toServerRoadmap(await response.json())
}

function toServerRoadmap(data: ServerRoadmap): ServerRoadmap {
  return { ...data, items: parseRoadmap(data.items) }
}
