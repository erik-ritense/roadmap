/** Drag-and-drop data type for roadmap items (sub-items get their own in step 10) */
export const ITEM_DRAG_TYPE = 'application/x-roadmap-item'

export type DropPosition = 'before' | 'after'

/** Is the pointer in the top or bottom half of the element? */
export function dropPositionFor(event: React.DragEvent<HTMLElement>): DropPosition {
  const rect = event.currentTarget.getBoundingClientRect()
  return event.clientY < rect.top + rect.height / 2 ? 'before' : 'after'
}
