import type { RoadmapItem } from './types'

/** Size of a roadmap item: sum of the sizes of its enabled sub-items */
export function itemSize(item: RoadmapItem): number {
  return item.subItems
    .filter((sub) => sub.enabled)
    .reduce((total, sub) => total + sub.size, 0)
}

/**
 * Height of a size 1 item: exactly one title row.
 * Must match the header's height for one row in index.css (.roadmap-item-header).
 */
export const ROW_HEIGHT_PX = 36

/**
 * Each point above 1 adds half a row: big items stay clearly bigger without getting huge
 * (1 → 36px, 3 → 72px, 8 → 162px).
 */
export const PX_PER_EXTRA_POINT = ROW_HEIGHT_PX / 2

/** Height in pixels of a roadmap item's block (size 0 still gets one row) */
export function itemHeight(size: number): number {
  return ROW_HEIGHT_PX + Math.max(0, size - 1) * PX_PER_EXTRA_POINT
}
