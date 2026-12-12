import { useEffect, useRef, useState } from 'react'
import { AddItemForm } from './AddItemForm'
import { currentUserName, logout } from './auth'
import { nextColor } from './colors'
import { exportRoadmap, readRoadmapFile } from './importExport'
import { UndoToast } from './UndoToast'
import { RoadmapItemCard } from './RoadmapItemCard'
import { RoadmapSwitcher } from './RoadmapSwitcher'
import { SyncStatusBar } from './SyncStatusBar'
import { useRoadmaps } from './useRoadmaps'
import { useServerRoadmap } from './useServerRoadmap'
import {
  askAndCreateRoadmap,
  askAndRenameRoadmap,
  confirmAndDeleteRoadmap,
} from './roadmapActions'
import { RoadmapMenu } from './RoadmapMenu'
import type { RoadmapSummary } from './api'
import type { DropPosition, SubItemDropTarget, SubItemRef } from './dnd'
import type { Roadmap, RoadmapItem, Size, SubItem } from './types'

/** How long the undo option stays visible after removing something */
const UNDO_SECONDS = 8

type Removal =
  | { kind: 'item'; item: RoadmapItem; index: number }
  | { kind: 'subItem'; itemId: string; sub: SubItem; index: number }

/** Copy of list with value inserted at index (or at the end if index is too big) */
function insertAt<T>(list: T[], index: number, value: T): T[] {
  const at = Math.min(index, list.length)
  return [...list.slice(0, at), value, ...list.slice(at)]
}

function App() {
  const { roadmaps, selected, select, addAndSelect, updateInList, removeFromList, error, retry } =
    useRoadmaps()

  async function createRoadmap() {
    const created = await askAndCreateRoadmap()
    if (created) addAndSelect(created)
  }

  async function renameRoadmap(roadmap: RoadmapSummary) {
    const renamed = await askAndRenameRoadmap(roadmap)
    if (renamed) updateInList(renamed)
  }

  async function deleteRoadmap(roadmap: RoadmapSummary) {
    if (await confirmAndDeleteRoadmap(roadmap)) removeFromList(roadmap.id)
  }

  if (error) {
    return (
      <main className="app">
        <Header
          status={
            <p className="sync-status sync-error">
              Could not load the roadmaps: {error}.{' '}
              <button className="link-button" onClick={retry}>
                Try again
              </button>
            </p>
          }
        />
      </main>
    )
  }
  if (!roadmaps) {
    return (
      <main className="app">
        <Header status={<p className="sync-status">Loading…</p>} />
      </main>
    )
  }
  if (!selected) {
    return (
      <main className="app">
        <Header
          status={
            <p className="sync-status">
              There are no roadmaps yet.{' '}
              <button className="link-button" onClick={createRoadmap}>
                Create one
              </button>
            </p>
          }
        />
      </main>
    )
  }
  // key: switching roadmaps starts with a fresh page (no leftover undo, save state, etc.)
  return (
    <RoadmapPage
      key={selected.id}
      roadmap={selected}
      roadmaps={roadmaps}
      onSelect={select}
      onCreate={createRoadmap}
      onRename={() => renameRoadmap(selected)}
      onDelete={() => deleteRoadmap(selected)}
    />
  )
}

interface RoadmapPageProps {
  /** The roadmap to show */
  roadmap: RoadmapSummary
  /** All roadmaps, to switch between */
  roadmaps: RoadmapSummary[]
  onSelect: (id: number) => void
  /** Ask for a name, create a new roadmap and switch to it */
  onCreate: () => void
  /** Ask for a new name for this roadmap */
  onRename: () => void
  /** Ask for confirmation and delete this roadmap */
  onDelete: () => void
}

/** One roadmap: loads it, saves changes, and shows the editor */
function RoadmapPage({
  roadmap: summary,
  roadmaps,
  onSelect,
  onCreate,
  onRename,
  onDelete,
}: RoadmapPageProps) {
  const { roadmap, setRoadmap, status, reload, takeTheirs, keepMine, hasUnsavedChanges } =
    useServerRoadmap(summary.id)

  useEffect(() => {
    document.title = `${summary.name} – Roadmap`
  }, [summary.name])

  /** Before leaving this roadmap: true if it's fine to go (nothing unsaved, or the user agrees) */
  function canLeave() {
    return (
      !hasUnsavedChanges() ||
      confirm('Your latest changes are not saved yet. Switch roadmap anyway and lose them?')
    )
  }

  const switcher = (
    <span className="roadmap-title">
      <RoadmapSwitcher
        roadmaps={roadmaps}
        selectedId={summary.id}
        onSelect={(id) => canLeave() && onSelect(id)}
        onCreate={() => canLeave() && onCreate()}
      />
      <RoadmapMenu roadmapName={summary.name} onRename={onRename} onDelete={onDelete} />
    </span>
  )
  const bar = (
    <SyncStatusBar
      status={status}
      onReload={reload}
      onTakeTheirs={takeTheirs}
      onKeepMine={keepMine}
    />
  )
  // A conflict is shown at the bottom, below the add item form; everything else under the title
  const isConflict = status.kind === 'conflict'
  const statusBar = isConflict ? null : bar
  const conflictBar = isConflict ? bar : null

  if (roadmap === null) {
    return (
      <main className="app">
        <Header title={switcher} status={statusBar} />
      </main>
    )
  }
  return (
    <RoadmapEditor
      roadmap={roadmap}
      setRoadmap={setRoadmap}
      header={<Header title={switcher} status={statusBar} />}
      conflictBar={conflictBar}
    />
  )
}

interface HeaderProps {
  /** Defaults to the app name */
  title?: React.ReactNode
  status: React.ReactNode
}

/** Top bar: title (the roadmap switcher), save status, and the logged-in user with a logout link */
function Header({ title = 'Roadmap', status }: HeaderProps) {
  return (
    <header className="app-header">
      <h1>{title}</h1>
      <div className="app-header-meta">
        {status}
        <span className="user">
          {currentUserName()} ·{' '}
          <button className="link-button" onClick={logout}>
            Log out
          </button>
        </span>
      </div>
    </header>
  )
}

interface RoadmapEditorProps {
  roadmap: Roadmap
  setRoadmap: (action: Roadmap | ((current: Roadmap) => Roadmap)) => void
  header: React.ReactNode
  conflictBar: React.ReactNode
}

function RoadmapEditor({ roadmap, setRoadmap, header, conflictBar }: RoadmapEditorProps) {

  /** The most recent removal, kept for a few seconds so it can be undone */
  const [lastRemoval, setLastRemoval] = useState<Removal | null>(null)

  // Hide the undo option after a while
  useEffect(() => {
    if (!lastRemoval) return
    const timer = setTimeout(() => setLastRemoval(null), UNDO_SECONDS * 1000)
    return () => clearTimeout(timer)
  }, [lastRemoval])

  const fileInputRef = useRef<HTMLInputElement>(null)

  async function handleImportFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = '' // so choosing the same file again still triggers
    if (!file) return
    try {
      const imported = await readRoadmapFile(file)
      if (
        confirm(
          `Replace your current roadmap with "${file.name}" (${imported.length} items)?`,
        )
      ) {
        setRoadmap(imported)
      }
    } catch (error) {
      alert(`Could not import "${file.name}":\n${(error as Error).message}`)
    }
  }

  /** Every label used on the roadmap, sorted, for suggestions */
  const knownLabels = [...new Set(roadmap.flatMap((item) => item.labels))].sort(
    (a, b) => a.localeCompare(b),
  )

  function addItem(title: string) {
    setRoadmap((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        title,
        color: nextColor(current.map((item) => item.color)),
        labels: [],
        subItems: [],
      },
    ])
  }

  /** Apply a change to one roadmap item */
  function updateItem(itemId: string, change: (item: RoadmapItem) => RoadmapItem) {
    setRoadmap((current) =>
      current.map((item) => (item.id === itemId ? change(item) : item)),
    )
  }

  /** Apply a change to one sub-item of a roadmap item */
  function updateSubItem(
    itemId: string,
    subItemId: string,
    change: (sub: SubItem) => SubItem,
  ) {
    updateItem(itemId, (item) => ({
      ...item,
      subItems: item.subItems.map((sub) =>
        sub.id === subItemId ? change(sub) : sub,
      ),
    }))
  }

  /** Move an item one place up (-1) or down (+1) */
  function moveItemBy(itemId: string, delta: -1 | 1) {
    setRoadmap((current) => {
      const from = current.findIndex((item) => item.id === itemId)
      const to = from + delta
      if (from < 0 || to < 0 || to >= current.length) return current
      const next = [...current]
      ;[next[from], next[to]] = [next[to], next[from]]
      return next
    })
  }

  /** Move an item to just before/after another item (drag and drop) */
  function moveItemTo(
    draggedId: string,
    targetId: string,
    position: DropPosition,
  ) {
    setRoadmap((current) => {
      const dragged = current.find((item) => item.id === draggedId)
      if (!dragged) return current
      const rest = current.filter((item) => item.id !== draggedId)
      const targetIndex = rest.findIndex((item) => item.id === targetId)
      if (targetIndex < 0) return current
      const insertAt = position === 'before' ? targetIndex : targetIndex + 1
      return [...rest.slice(0, insertAt), dragged, ...rest.slice(insertAt)]
    })
  }

  /** Move a sub-item to another (or the same) item, at the end or next to a target sub-item */
  function moveSubItem(
    from: SubItemRef,
    toItemId: string,
    target?: SubItemDropTarget,
  ) {
    if (target?.subItemId === from.subItemId) return
    setRoadmap((current) => {
      const sub = current
        .find((item) => item.id === from.itemId)
        ?.subItems.find((s) => s.id === from.subItemId)
      if (!sub) return current

      // 1. Remove it from where it was
      const removed = current.map((item) =>
        item.id === from.itemId
          ? { ...item, subItems: item.subItems.filter((s) => s.id !== sub.id) }
          : item,
      )

      // 2. Insert it into the target item
      return removed.map((item) => {
        if (item.id !== toItemId) return item
        const subItems = [...item.subItems]
        let insertAt = subItems.length
        if (target) {
          const targetIndex = subItems.findIndex((s) => s.id === target.subItemId)
          if (targetIndex >= 0) {
            insertAt = target.position === 'before' ? targetIndex : targetIndex + 1
          }
        }
        subItems.splice(insertAt, 0, sub)
        return { ...item, subItems }
      })
    })
  }

  function removeItem(itemId: string) {
    const index = roadmap.findIndex((item) => item.id === itemId)
    if (index < 0) return
    setLastRemoval({ kind: 'item', item: roadmap[index], index })
    setRoadmap((current) => current.filter((item) => item.id !== itemId))
  }

  function removeSubItem(itemId: string, subItemId: string) {
    const index =
      roadmap
        .find((item) => item.id === itemId)
        ?.subItems.findIndex((sub) => sub.id === subItemId) ?? -1
    if (index < 0) return
    const sub = roadmap.find((item) => item.id === itemId)!.subItems[index]
    setLastRemoval({ kind: 'subItem', itemId, sub, index })
    updateItem(itemId, (item) => ({
      ...item,
      subItems: item.subItems.filter((s) => s.id !== subItemId),
    }))
  }

  /** Put the last removed item or sub-item back where it was */
  function undoRemoval() {
    const removal = lastRemoval
    if (!removal) return
    setLastRemoval(null)
    if (removal.kind === 'item') {
      setRoadmap((current) => insertAt(current, removal.index, removal.item))
    } else {
      // If its roadmap item was removed in the meantime, there's nowhere to put it back
      updateItem(removal.itemId, (item) => ({
        ...item,
        subItems: insertAt(item.subItems, removal.index, removal.sub),
      }))
    }
  }

  function addSubItem(itemId: string, title: string, size: Size) {
    updateItem(itemId, (item) => ({
      ...item,
      subItems: [
        ...item.subItems,
        { id: crypto.randomUUID(), title, size, enabled: true },
      ],
    }))
  }

  return (
    <main className="app">
      {header}
      <ol className="roadmap">
        {roadmap.map((item, index) => (
          <RoadmapItemCard
            key={item.id}
            item={item}
            knownLabels={knownLabels}
            onSetLabels={(labels) => updateItem(item.id, (it) => ({ ...it, labels }))}
            onToggleSubItem={(subItemId) =>
              updateSubItem(item.id, subItemId, (sub) => ({
                ...sub,
                enabled: !sub.enabled,
              }))
            }
            onSetSubItemSize={(subItemId, size) =>
              updateSubItem(item.id, subItemId, (sub) => ({ ...sub, size }))
            }
            onAddSubItem={(title, size) => addSubItem(item.id, title, size)}
            onMoveUp={index > 0 ? () => moveItemBy(item.id, -1) : undefined}
            onMoveDown={
              index < roadmap.length - 1
                ? () => moveItemBy(item.id, 1)
                : undefined
            }
            onDropItem={(draggedId, position) =>
              moveItemTo(draggedId, item.id, position)
            }
            onDropSubItem={(from, target) => moveSubItem(from, item.id, target)}
            onRemove={() => removeItem(item.id)}
            onRename={(title) => updateItem(item.id, (it) => ({ ...it, title }))}
            onSetColor={(color) => updateItem(item.id, (it) => ({ ...it, color }))}
            onRemoveSubItem={(subItemId) => removeSubItem(item.id, subItemId)}
            onRenameSubItem={(subItemId, title) =>
              updateSubItem(item.id, subItemId, (sub) => ({ ...sub, title }))
            }
          />
        ))}
      </ol>
      <AddItemForm onAdd={addItem} />
      {conflictBar}
      <footer className="footer">
        <button className="link-button" onClick={() => exportRoadmap(roadmap)}>
          Export JSON
        </button>
        <button
          className="link-button"
          onClick={() => fileInputRef.current?.click()}
        >
          Import JSON
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          onChange={handleImportFile}
          hidden
        />
      </footer>
      {lastRemoval && (
        <UndoToast
          key={lastRemoval.kind === 'item' ? lastRemoval.item.id : lastRemoval.sub.id}
          message={`Removed "${
            lastRemoval.kind === 'item' ? lastRemoval.item.title : lastRemoval.sub.title
          }"`}
          onUndo={undoRemoval}
          onDismiss={() => setLastRemoval(null)}
        />
      )}
    </main>
  )
}

export default App
