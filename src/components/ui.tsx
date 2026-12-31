import { useId, useLayoutEffect, useState, type ReactNode } from 'react'
import { label } from '../lib/bottles'
import { MINERALS } from '../lib/minerals'
import { parseInRange, type Range } from '../lib/numbers'
import { afterPress } from '../lib/press'

const ICONS = {
  arrow: 'M4 12h16M13 5l7 7-7 7',
  check: 'M4 12.5l5.5 5.5L20 7',
  down: 'M5 9l7 7 7-7',
  warning: 'M12 3.5L2.5 20h19zM12 10v4.5M12 17.2v.3',
}

export const Icon = ({ name, size = 20 }: { name: keyof typeof ICONS; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={ICONS[name]} />
  </svg>
)

/** Shows the page once saved data has been read. */
export const useRestored = () => useLayoutEffect(() => document.documentElement.classList.remove('restoring'), [])

export const Chip = ({ index, drop }: { index: number; drop?: number | null }) => (
  <span className={`chip ${MINERALS[index].key}`}>{label(index, drop)}</span>
)

export const Tiles = ({ drops }: { drops?: readonly number[] }) => (
  <ul className="tiles">
    {MINERALS.map((m, i) => (
      <li key={m.key} className={`tile ${m.key}`}>
        <strong>{label(i, drops?.[i])}</strong>
        {m.name}
      </li>
    ))}
  </ul>
)

export const Message = ({ children }: { children: ReactNode }) => (
  <p className="message"><Icon name="warning" /><span>{children}</span></p>
)

interface CardProps {
  title: string
  detail: string
  primary?: boolean
  href?: string
  onClick?: () => void
}

export function Card({ title, detail, primary, href, onClick }: CardProps) {
  const className = primary ? 'card primary' : 'card'
  const inside = <><span><b>{title}</b><small>{detail}</small></span><Icon name="arrow" /></>
  return href ? <a className={className} href={href}>{inside}</a> : <button type="button" className={className} onClick={onClick}>{inside}</button>
}

interface OptionProps {
  name: string
  title: string
  detail: string
  recommended?: boolean
  checked: boolean
  onPick: () => void
}

export const Option = ({ name, title, detail, recommended, checked, onPick }: OptionProps) => (
  <label className="option">
    <input className="radio" type="radio" name={name} checked={checked} onChange={onPick} />
    <span>
      <span className="top"><b>{title}</b>{recommended && <span className="caption mute">Recommended</span>}</span>
      <span className="small mute">{detail}</span>
    </span>
  </label>
)

interface FieldProps {
  label: string
  /** for screen readers, where the visible label is a column heading */
  hideLabel?: boolean
  unit: string
  value: string
  range: Range
  /** show the error even if the field has not been left yet */
  insist?: boolean
  onChange: (value: string) => void
}

export function Field({ label, hideLabel, unit, value, range, insist, onChange }: FieldProps) {
  const id = useId()
  const [left, setLeft] = useState(false)
  const wrong = (left || insist) && parseInRange(value, range) === null
  return (
    <div className="field">
      <label htmlFor={id} className={hideLabel ? 'hide' : undefined}>{label}</label>
      <div className="input">
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          value={value}
          aria-invalid={wrong || undefined}
          aria-describedby={wrong ? `${id}-error` : undefined}
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => afterPress(() => setLeft(true))}
        />
        <span>{unit}</span>
      </div>
      {wrong && (
        <p className="error" id={`${id}-error`}>
          <Icon name="warning" />Enter {range.min} to {range.max.toLocaleString('en-GB')}
        </p>
      )}
    </div>
  )
}
