import { useEffect, useRef, useState } from 'react'

interface Props {
  roadmapName: string
  onRename: () => void
  onDelete: () => void
}

/** "⋯" button next to the roadmap dropdown, with Rename… and Delete… */
export function RoadmapMenu({ roadmapName, onRename, onDelete }: Props) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLSpanElement>(null)

  // Close on a click outside the menu or on Escape
  useEffect(() => {
    if (!open) return
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  function choose(action: () => void) {
    setOpen(false)
    action()
  }

  return (
    <span className="roadmap-menu" ref={rootRef}>
      <button
        className="icon-button"
        onClick={() => setOpen(!open)}
        aria-label={`Actions for ${roadmapName}`}
        aria-expanded={open}
        title="Rename or delete this roadmap"
      >
        ⋯
      </button>
      {open && (
        <span className="roadmap-menu-popup" role="menu">
          <button role="menuitem" onClick={() => choose(onRename)}>
            Rename…
          </button>
          <button role="menuitem" className="danger" onClick={() => choose(onDelete)}>
            Delete…
          </button>
        </span>
      )}
    </span>
  )
}
