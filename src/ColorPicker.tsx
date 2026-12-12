import { useEffect, useRef, useState } from 'react'
import { palette, type ItemColor } from './colors'

interface Props {
  value: ItemColor
  onChange: (color: ItemColor) => void
  itemTitle: string
}

const colorNames = Object.keys(palette) as ItemColor[]

/** A dot in the item's color; clicking it shows the palette to choose from */
export function ColorPicker({ value, onChange, itemTitle }: Props) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLSpanElement>(null)

  // Close on a click outside the picker or on Escape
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

  return (
    <span className="color-picker" ref={rootRef}>
      <button
        className="icon-button color-picker-button"
        onClick={() => setOpen(!open)}
        aria-label={`Change color of ${itemTitle}`}
        aria-expanded={open}
        title="Change color"
      >
        <span
          className="color-dot"
          style={{ background: palette[value].accent }}
        />
      </button>
      {open && (
        <span className="color-picker-popup" role="listbox" aria-label="Colors">
          {colorNames.map((name) => (
            <button
              key={name}
              role="option"
              aria-selected={name === value}
              className={name === value ? 'swatch selected' : 'swatch'}
              style={{
                background: palette[name].bg,
                borderColor: palette[name].accent,
              }}
              onClick={() => {
                onChange(name)
                setOpen(false)
              }}
              aria-label={name}
              title={name}
            >
              {name === value && (
                <span style={{ color: palette[name].accent }}>✓</span>
              )}
            </button>
          ))}
        </span>
      )}
    </span>
  )
}
