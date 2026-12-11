import { SIZES, type Size } from './types'

interface Props {
  value: Size
  onChange: (size: Size) => void
  className?: string
  style?: React.CSSProperties
  label: string
}

/** Dropdown to pick a size from 1 to 5 */
export function SizeSelect({ value, onChange, className, style, label }: Props) {
  return (
    <select
      className={className}
      style={style}
      value={value}
      onChange={(e) => onChange(Number(e.target.value) as Size)}
      aria-label={label}
    >
      {SIZES.map((size) => (
        <option key={size} value={size}>
          {size}
        </option>
      ))}
    </select>
  )
}
