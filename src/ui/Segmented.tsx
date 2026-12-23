import { useId } from 'react'

interface SegmentedProps<T extends string> {
  options: readonly T[]
  labels: Record<T, string>
  /** Longer explanations, shown on hover. */
  titles?: Record<T, string>
  value: T
  onChange(value: T): void
  /** Names the group for screen readers: the id of a visible label, or the text itself. */
  labelledBy?: string
  label?: string
}

/** A compact switch between a few options, one of which is always on. */
export function Segmented<T extends string>({
  options,
  labels,
  titles,
  value,
  onChange,
  labelledBy,
  label,
}: SegmentedProps<T>) {
  const name = useId()
  return (
    <div className="segmented segmented--compact" role="radiogroup" aria-labelledby={labelledBy} aria-label={label}>
      {options.map((option) => (
        <label key={option} className="segmented__option" title={titles?.[option]}>
          <input type="radio" name={name} checked={value === option} onChange={() => onChange(option)} />
          <span>{labels[option]}</span>
        </label>
      ))}
    </div>
  )
}
