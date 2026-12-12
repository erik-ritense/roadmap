import type { ItemColor } from './colors'

/** Allowed sub-item sizes, 1 (small) to 5 (large) */
export const SIZES = [1, 2, 3, 4, 5] as const
export type Size = (typeof SIZES)[number]

export interface SubItem {
  id: string
  title: string
  size: Size
  enabled: boolean
}

export interface RoadmapItem {
  id: string
  title: string
  color: ItemColor
  /** Free-text labels, e.g. "Q1" or "Security" */
  labels: string[]
  subItems: SubItem[]
}

/** The array order is the roadmap order */
export type Roadmap = RoadmapItem[]
