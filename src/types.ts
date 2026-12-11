import type { ItemColor } from './colors'

export interface SubItem {
  id: string
  title: string
  /** Effort size, 1 (small) to 5 (large) */
  size: 1 | 2 | 3 | 4 | 5
  enabled: boolean
}

export interface RoadmapItem {
  id: string
  title: string
  color: ItemColor
  subItems: SubItem[]
}

/** The array order is the roadmap order */
export type Roadmap = RoadmapItem[]
