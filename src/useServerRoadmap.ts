import { useCallback, useEffect, useRef, useState } from 'react'
import { ConflictError, fetchRoadmap, fetchRoadmaps, saveRoadmap, type ServerRoadmap } from './api'
import type { Roadmap } from './types'

/** Wait this long after the last change before saving, so quick edits are saved together */
const SAVE_DELAY_MS = 400
/** After a failed save (e.g. server down), try again after this long */
const RETRY_DELAY_MS = 5000

export type SyncStatus =
  | { kind: 'loading' }
  | { kind: 'loadFailed'; message: string }
  | { kind: 'saved' }
  | { kind: 'saving' }
  | { kind: 'saveFailed'; message: string }
  /** Someone else saved first. Saving is paused until the user picks a version. */
  | { kind: 'conflict'; theirs: ServerRoadmap }

/**
 * The shared roadmap: loaded from the server, and saved back shortly after every change.
 * `setRoadmap` works like a normal state setter (it is ignored while still loading).
 * After a conflict, `takeTheirs` or `keepMine` resolves it.
 */
export function useServerRoadmap() {
  const [roadmap, setRoadmapState] = useState<Roadmap | null>(null)
  const [status, setStatus] = useState<SyncStatus>({ kind: 'loading' })

  /** Which roadmap we're working on (for now: the first one) */
  const idRef = useRef(0)
  /** Server version our current state is based on */
  const versionRef = useRef(0)
  /** The roadmap as last loaded from / saved to the server */
  const savedRef = useRef<Roadmap | null>(null)
  const savingRef = useRef(false)
  /** Bumped after each successful save, to check whether more changes came in meanwhile */
  const [saveCount, setSaveCount] = useState(0)

  const load = useCallback(
    () =>
      fetchRoadmaps()
        .then((list) => {
          if (list.length === 0) throw new Error('There are no roadmaps')
          idRef.current = list[0].id
          return fetchRoadmap(idRef.current)
        })
        .then(
          (server) => {
            versionRef.current = server.version
            savedRef.current = server.items
            setRoadmapState(server.items)
            setStatus({ kind: 'saved' })
          },
          (error: Error) => setStatus({ kind: 'loadFailed', message: error.message }),
        ),
    [],
  )

  useEffect(() => {
    void load()
  }, [load])

  // Save shortly after a change
  useEffect(() => {
    if (roadmap === null || roadmap === savedRef.current) return
    if (savingRef.current || status.kind === 'conflict') return
    const timer = setTimeout(async () => {
      savingRef.current = true
      setStatus({ kind: 'saving' })
      try {
        const saved = await saveRoadmap(idRef.current, versionRef.current, roadmap)
        versionRef.current = saved.version
        savedRef.current = roadmap
        setStatus({ kind: 'saved' })
        setSaveCount((n) => n + 1)
      } catch (error) {
        if (error instanceof ConflictError) {
          try {
            setStatus({ kind: 'conflict', theirs: await fetchRoadmap(idRef.current) })
          } catch (fetchError) {
            // Can't show their version now; retrying the save will run into the conflict again
            setStatus({ kind: 'saveFailed', message: (fetchError as Error).message })
          }
        } else {
          setStatus({ kind: 'saveFailed', message: (error as Error).message })
        }
      } finally {
        savingRef.current = false
      }
    }, status.kind === 'saveFailed' ? RETRY_DELAY_MS : SAVE_DELAY_MS)
    return () => clearTimeout(timer)
    // status.kind is a dependency so a change made during a save is picked up afterwards
  }, [roadmap, saveCount, status.kind])

  // Warn before closing the tab while changes are not saved yet
  useEffect(() => {
    function warn(event: BeforeUnloadEvent) {
      if (roadmap !== null && roadmap !== savedRef.current) event.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [roadmap])

  const setRoadmap = useCallback(
    (action: Roadmap | ((current: Roadmap) => Roadmap)) =>
      setRoadmapState((current) =>
        current === null ? current : typeof action === 'function' ? action(current) : action,
      ),
    [],
  )

  const reload = useCallback(() => {
    setStatus({ kind: 'loading' })
    void load()
  }, [load])

  /** Conflict: drop our unsaved changes and show the latest roadmap from the server */
  const takeTheirs = useCallback(() => {
    if (status.kind !== 'conflict') return
    versionRef.current = status.theirs.version
    savedRef.current = status.theirs.items
    setRoadmapState(status.theirs.items)
    setStatus({ kind: 'saved' })
  }, [status])

  /** Conflict: save our roadmap over theirs */
  const keepMine = useCallback(() => {
    if (status.kind !== 'conflict') return
    // Base our save on their version, so the server accepts it; the save effect then runs
    versionRef.current = status.theirs.version
    savedRef.current = status.theirs.items
    setStatus({ kind: 'saved' })
  }, [status])

  return { roadmap, setRoadmap, status, reload, takeTheirs, keepMine }
}
