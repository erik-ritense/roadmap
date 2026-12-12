import { nextColor, palette, type ItemColor } from './colors'
import { SIZES, type Roadmap, type RoadmapItem, type Size, type SubItem } from './types'

/** Format version of exported files, so future changes can stay compatible */
const EXPORT_VERSION = 1

interface ExportFile {
  version: number
  exportedAt: string
  roadmap: Roadmap
}

/** Download the roadmap as a JSON file, e.g. roadmap-2026-12-12.json */
export function exportRoadmap(roadmap: Roadmap): void {
  const file: ExportFile = {
    version: EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    roadmap,
  }
  const blob = new Blob([JSON.stringify(file, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `roadmap-${new Date().toISOString().slice(0, 10)}.json`
  link.click()
  URL.revokeObjectURL(url)
}

/** Read and validate a roadmap JSON file chosen by the user */
export async function readRoadmapFile(file: File): Promise<Roadmap> {
  let data: unknown
  try {
    data = JSON.parse(await file.text())
  } catch {
    throw new Error('This file is not valid JSON.')
  }
  // Accept both our export format and a bare array of items
  const items = isObject(data) && 'roadmap' in data ? data.roadmap : data
  return parseRoadmap(items)
}

/**
 * Check that data looks like a roadmap and return a clean copy.
 * Throws an Error with a readable message when it doesn't.
 * Missing or duplicate ids are replaced, unknown colors get a palette color.
 */
export function parseRoadmap(data: unknown): Roadmap {
  if (!Array.isArray(data)) {
    throw new Error('Expected a list of roadmap items.')
  }
  const seenIds = new Set<string>()
  const uniqueId = (id: unknown): string => {
    const value = typeof id === 'string' && id && !seenIds.has(id) ? id : crypto.randomUUID()
    seenIds.add(value)
    return value
  }

  const usedColors: ItemColor[] = []
  return data.map((raw, i): RoadmapItem => {
    const where = `Item ${i + 1}`
    if (!isObject(raw)) throw new Error(`${where} is not an object.`)
    if (typeof raw.title !== 'string' || !raw.title.trim()) {
      throw new Error(`${where} has no title.`)
    }
    if (!Array.isArray(raw.subItems)) {
      throw new Error(`${where} ("${raw.title}") has no list of sub-items.`)
    }
    const color =
      typeof raw.color === 'string' && raw.color in palette
        ? (raw.color as ItemColor)
        : nextColor(usedColors)
    usedColors.push(color)

    return {
      id: uniqueId(raw.id),
      title: raw.title.trim(),
      color,
      labels: parseLabels(raw.labels),
      subItems: raw.subItems.map((rawSub, j): SubItem => {
        const subWhere = `Sub-item ${j + 1} of "${raw.title}"`
        if (!isObject(rawSub)) throw new Error(`${subWhere} is not an object.`)
        if (typeof rawSub.title !== 'string' || !rawSub.title.trim()) {
          throw new Error(`${subWhere} has no title.`)
        }
        if (!SIZES.includes(rawSub.size as Size)) {
          throw new Error(`${subWhere} has size ${String(rawSub.size)}; it must be 1 to 5.`)
        }
        return {
          id: uniqueId(rawSub.id),
          title: rawSub.title.trim(),
          size: rawSub.size as Size,
          enabled: rawSub.enabled !== false, // missing means enabled
        }
      }),
    }
  })
}

/** Labels are optional: keep non-empty strings, trimmed, without duplicates */
function parseLabels(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  const labels: string[] = []
  for (const raw of value) {
    if (typeof raw !== 'string') continue
    const label = raw.trim()
    if (label && !labels.some((l) => l.toLowerCase() === label.toLowerCase())) {
      labels.push(label)
    }
  }
  return labels
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
