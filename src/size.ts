import type { RoadmapItem } from './types'

/** Size of a roadmap item: sum of the sizes of its enabled sub-items */
export function itemSize(item: RoadmapItem): number {
  return item.subItems
    .filter((sub) => sub.enabled)
    .reduce((total, sub) => total + sub.size, 0)
}

/** Vertical scale: each size point adds this many pixels of height */
export const PX_PER_POINT = 16

/** Minimum block height so the title always fits (also used for size 0) */
export const MIN_HEIGHT_PX = 44

/** Height in pixels of a roadmap item's block */
export function itemHeight(size: number): number {
  return Math.max(MIN_HEIGHT_PX, size * PX_PER_POINT)
}
