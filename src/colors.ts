/** Palette of item colors: a light background and a stronger accent */
export const palette = {
  blue: { bg: '#ddf4ff', accent: '#0969da' },
  green: { bg: '#dafbe1', accent: '#1a7f37' },
  orange: { bg: '#fff1e5', accent: '#bc4c00' },
  purple: { bg: '#fbefff', accent: '#8250df' },
  pink: { bg: '#ffeff7', accent: '#bf3989' },
  yellow: { bg: '#fff8c5', accent: '#9a6700' },
  teal: { bg: '#d8f7f3', accent: '#0f766e' },
  red: { bg: '#ffebe9', accent: '#cf222e' },
} as const

export type ItemColor = keyof typeof palette

const colorNames = Object.keys(palette) as ItemColor[]

/** First palette color not used yet; when all are used, cycle through them */
export function nextColor(usedColors: ItemColor[]): ItemColor {
  const unused = colorNames.find((c) => !usedColors.includes(c))
  return unused ?? colorNames[usedColors.length % colorNames.length]
}
