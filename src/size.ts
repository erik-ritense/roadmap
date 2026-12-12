import type { RoadmapItem } from './types'

/** Size of a roadmap item: sum of the sizes of its enabled sub-items */
export function itemSize(item: RoadmapItem): number {
  return item.subItems
    .filter((sub) => sub.enabled)
    .reduce((total, sub) => total + sub.size, 0)
}

/**
 * Height of one size point: exactly one title row, so a size 1 item fits its title
 * and every item's height is proportional to its size (size 3 is 3 times size 1).
 * Must match the header's height for one row in index.css (.roadmap-item-header).
 */
export const PX_PER_POINT = 36

/** Height in pixels of a roadmap item's block (size 0 still gets one row) */
export function itemHeight(size: number): number {
  return Math.max(1, size) * PX_PER_POINT
}
