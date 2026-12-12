import { useCallback, useEffect, useState } from 'react'
import { fetchRoadmaps, type RoadmapSummary } from './api'

/** The roadmap id in the URL (?roadmap=2), if any */
function idFromUrl(): number | null {
  const id = Number(new URLSearchParams(window.location.search).get('roadmap'))
  return Number.isInteger(id) && id > 0 ? id : null
}

function setUrlId(id: number, mode: 'push' | 'replace') {
  const url = new URL(window.location.href)
  url.searchParams.set('roadmap', String(id))
  if (mode === 'push') window.history.pushState(null, '', url)
  else window.history.replaceState(null, '', url)
}

/**
 * The list of all roadmaps and which one is selected.
 * The selection lives in the URL, so reloading keeps it and links can be shared;
 * the browser's back/forward buttons switch back too.
 */
export function useRoadmaps() {
  const [roadmaps, setRoadmaps] = useState<RoadmapSummary[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [requestedId, setRequestedId] = useState(idFromUrl)

  const load = useCallback(
    () =>
      fetchRoadmaps().then(
        (list) => setRoadmaps(list),
        (e: Error) => setError(e.message),
      ),
    [],
  )

  useEffect(() => {
    void load()
  }, [load])

  // Back/forward buttons
  useEffect(() => {
    const onPopState = () => setRequestedId(idFromUrl())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  // The requested roadmap, or the first one if it doesn't exist (or none was requested)
  const selected = roadmaps?.find((r) => r.id === requestedId) ?? roadmaps?.[0] ?? null

  // Keep the URL in line with what's shown
  useEffect(() => {
    if (selected && selected.id !== idFromUrl()) setUrlId(selected.id, 'replace')
  }, [selected])

  const select = useCallback((id: number) => {
    setUrlId(id, 'push')
    setRequestedId(id)
  }, [])

  /** Add a just-created roadmap to the list and switch to it */
  const addAndSelect = useCallback(
    (roadmap: RoadmapSummary) => {
      setRoadmaps((list) => [...(list ?? []), roadmap])
      select(roadmap.id)
    },
    [select],
  )

  /** Show a new name for a roadmap that was renamed */
  const updateInList = useCallback((roadmap: RoadmapSummary) => {
    setRoadmaps((list) => list?.map((r) => (r.id === roadmap.id ? roadmap : r)) ?? null)
  }, [])

  /** Drop a deleted roadmap; if it was the selected one, the first remaining one is shown */
  const removeFromList = useCallback((id: number) => {
    setRoadmaps((list) => list?.filter((r) => r.id !== id) ?? null)
  }, [])

  const retry = useCallback(() => {
    setError(null)
    void load()
  }, [load])

  return { roadmaps, selected, select, addAndSelect, updateInList, removeFromList, error, retry }
}
