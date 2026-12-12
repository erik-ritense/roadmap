/** Drag-and-drop data types; each kind of drag only reacts to its own type */
export const ITEM_DRAG_TYPE = 'application/x-roadmap-item'
export const SUB_ITEM_DRAG_TYPE = 'application/x-roadmap-sub-item'

export type DropPosition = 'before' | 'after'

/** Identifies a sub-item being dragged: which item it comes from, and which sub-item */
export interface SubItemRef {
  itemId: string
  subItemId: string
}

/** Where a dragged sub-item should land; undefined target means "at the end" */
export interface SubItemDropTarget {
  subItemId: string
  position: DropPosition
}

/** Is the pointer in the top or bottom half of the element? */
export function dropPositionFor(event: React.DragEvent<HTMLElement>): DropPosition {
  const rect = event.currentTarget.getBoundingClientRect()
  return event.clientY < rect.top + rect.height / 2 ? 'before' : 'after'
}

export function hasDragType(event: React.DragEvent, type: string): boolean {
  return event.dataTransfer.types.includes(type)
}

/** Read the dragged sub-item from a drop event, or null if it isn't one */
export function readSubItemRef(event: React.DragEvent): SubItemRef | null {
  const raw = event.dataTransfer.getData(SUB_ITEM_DRAG_TYPE)
  if (!raw) return null
  try {
    return JSON.parse(raw) as SubItemRef
  } catch {
    return null
  }
}
