import { DROP_RANGE, STRENGTH_RANGE, TOTAL_RANGE, type Bottle } from './bottles'
import { MINERALS } from './minerals'
import { all, parseInRange, type Range } from './numbers'

const VERSION = '1'

const FIELDS: readonly { key: string; field: keyof Bottle; range: Range }[] = [
  { key: 's', field: 'strength', range: STRENGTH_RANGE },
  { key: 'd', field: 'drop', range: DROP_RANGE },
  { key: 't', field: 'total', range: TOTAL_RANGE },
]

/** Every value is always written, so old links survive a change of defaults. */
export function toQuery(bottles: readonly Bottle[]): string {
  const parts = FIELDS.map(({ key, field }) => {
    const values = bottles.map((b) => b[field])
    return `${key}=${values.every((v) => v === values[0]) ? values[0] : values.join(',')}`
  })
  return `?v=${VERSION}&${parts.join('&')}`
}

/** The bottles in a link, or null if it cannot be read. */
export function fromQuery(query: string): Bottle[] | null {
  const params = new URLSearchParams(query)
  if (params.get('v') !== VERSION) return null
  const columns: (readonly number[])[] = []
  for (const { key, range } of FIELDS) {
    const values = (params.get(key) ?? '').split(',').map((v) => parseInRange(v, range))
    if (!all(values) || (values.length !== 1 && values.length !== MINERALS.length)) return null
    columns.push(values.length === 1 ? MINERALS.map(() => values[0]) : values)
  }
  const [strength, drop, total] = columns
  return MINERALS.map((_, i) => ({ strength: strength[i], drop: Math.round(drop[i]), total: total[i] }))
}
