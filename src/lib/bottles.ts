import { MINERALS } from './minerals'
import type { Range } from './numbers'

export interface Bottle {
  /** % of a Lotus round drop */
  strength: number
  /** weight of one drop, whole mg */
  drop: number
  /** salt plus water, g */
  total: number
}

/** mmol of salt in one Lotus round drop */
const LOTUS_MMOL = 0.08036

export const DEFAULT_STRENGTH = 50
export const DEFAULT_DROP = 72
export const DEFAULT_TOTAL = 60

export const STRENGTH_RANGE: Range = { min: 25, max: 100 }
export const DROP_RANGE: Range = { min: 30, max: 150 }
export const TOTAL_RANGE: Range = { min: 10, max: 1000 }

export const DEFAULT_BOTTLES: Bottle[] = MINERALS.map(() => ({
  strength: DEFAULT_STRENGTH,
  drop: DEFAULT_DROP,
  total: DEFAULT_TOTAL,
}))

export function amounts(index: number, { strength, drop, total }: Bottle) {
  const salt = (total * LOTUS_MMOL * (strength / 100) * MINERALS[index].molarMass) / drop
  return { salt, water: total - salt }
}

/** The highest strength, in %, at which the salt fully dissolves at 20°C. */
export function strengthLimit(index: number, drop: number): number {
  const { solubility, molarMass } = MINERALS[index]
  if (solubility === undefined) return Infinity
  const saturated = solubility / (100 + solubility)
  return ((saturated * drop) / (LOTUS_MMOL * molarMass)) * 100
}

/**
 * A strength that dissolves with room to spare: half strength, or where that is too close to
 * the limit, the highest 5% step at least 5 points below it.
 */
export function safeStrength(index: number, drop: number): number {
  const step = Math.floor((strengthLimit(index, drop) - 5) / 5) * 5
  return Math.max(STRENGTH_RANGE.min, Math.min(DEFAULT_STRENGTH, step))
}

export const label = (index: number, drop?: number | null) =>
  drop == null ? MINERALS[index].symbol : `${MINERALS[index].symbol} ${drop}`

export function strengthName(strength: number): string {
  if (strength === 50) return 'half strength'
  if (strength === 100) return 'full strength'
  return `${strength}% strength`
}

const list = (items: string[]) =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`

/** "half strength", or "Mg and Ca full strength, Na and K half strength". */
export function strengthSummary(bottles: readonly Bottle[]): string {
  const groups = new Map<number, string[]>()
  bottles.forEach(({ strength }, i) => {
    groups.set(strength, [...(groups.get(strength) ?? []), MINERALS[i].symbol])
  })
  if (groups.size === 1) return strengthName(bottles[0].strength)
  return [...groups].map(([strength, symbols]) => `${list(symbols)} ${strengthName(strength)}`).join(', ')
}

export const capitalise = (text: string) => text[0].toUpperCase() + text.slice(1)

export const sameBottles = (a: readonly Bottle[], b: readonly Bottle[]) =>
  a.every((x, i) => x.strength === b[i].strength && x.drop === b[i].drop && x.total === b[i].total)
