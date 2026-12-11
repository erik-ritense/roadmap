import type { RoadmapItem } from './types'

/** Size of a roadmap item: sum of the sizes of its enabled sub-items */
export function itemSize(item: RoadmapItem): number {
  return item.subItems
    .filter((sub) => sub.enabled)
    .reduce((total, sub) => total + sub.size, 0)
}
