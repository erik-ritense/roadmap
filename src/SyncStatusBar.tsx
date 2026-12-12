import type { SyncStatus } from './useServerRoadmap'

interface Props {
  status: SyncStatus
  onReload: () => void
}

/** One line under the title telling whether the roadmap is saved on the server */
export function SyncStatusBar({ status, onReload }: Props) {
  switch (status.kind) {
    case 'loading':
      return <p className="sync-status">Loading…</p>
    case 'saving':
      return <p className="sync-status">Saving…</p>
    case 'saved':
      return <p className="sync-status">All changes saved</p>
    case 'loadFailed':
      return (
        <p className="sync-status sync-error">
          Could not load the roadmap: {status.message}.{' '}
          <button className="link-button" onClick={onReload}>
            Try again
          </button>
        </p>
      )
    case 'saveFailed':
      return (
        <p className="sync-status sync-error">
          Could not save: {status.message}. Retrying in a few seconds…
        </p>
      )
    case 'conflict':
      return (
        <p className="sync-status sync-error">
          Someone else changed the roadmap, so your latest change was not saved.{' '}
          <button className="link-button" onClick={onReload}>
            Reload
          </button>
        </p>
      )
  }
}
