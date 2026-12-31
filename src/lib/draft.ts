import {
  DEFAULT_BOTTLES,
  DEFAULT_DROP,
  DEFAULT_STRENGTH,
  DEFAULT_TOTAL,
  STRENGTH_RANGE,
  TOTAL_RANGE,
  safeStrength,
  type Bottle,
} from './bottles'
import { READINGS, dropWeight } from './calibration'
import { MINERALS } from './minerals'
import { all, parseInRange } from './numbers'

/** The setup being worked on in Mix. Typed values stay as text, so half-typed numbers survive. */
export interface Draft {
  dropper: 'measure' | 'default' | null
  /** five per dropper, g */
  readings: string[][]
  /** drop weights that came with a shared link, used until a dropper is measured */
  knownDrops: (number | null)[]
  plan: 'standard' | 'custom'
  /** true when each bottle has its own strength and total */
  split: boolean
  strengths: string[]
  totals: string[]
}

export const emptyDraft = (): Draft => ({
  dropper: null,
  readings: MINERALS.map(() => Array<string>(READINGS).fill('')),
  knownDrops: MINERALS.map(() => null),
  plan: 'standard',
  split: false,
  strengths: MINERALS.map(() => String(DEFAULT_STRENGTH)),
  totals: MINERALS.map(() => String(DEFAULT_TOTAL)),
})

const untouched = (readings: readonly string[]) => readings.every((r) => r.trim() === '')

export const droppersStarted = (draft: Draft) => draft.dropper !== null || !draft.readings.every(untouched)

/** Drop weight in mg for each dropper; null where it is not known yet. */
export function draftDrops(draft: Draft): (number | null)[] {
  if (draft.dropper === null) return MINERALS.map(() => null)
  if (draft.dropper === 'default') return MINERALS.map(() => DEFAULT_DROP)
  return draft.readings.map((r, i) => (untouched(r) ? draft.knownDrops[i] : dropWeight(r)))
}

export interface DraftBottle {
  strength: number | null
  drop: number | null
  total: number | null
}

export function draftBottles(draft: Draft): DraftBottle[] {
  return draftDrops(draft).map((drop, i) => {
    if (draft.plan === 'standard') return { drop, strength: DEFAULT_STRENGTH, total: DEFAULT_TOTAL }
    const from = draft.split ? i : 0
    return {
      drop,
      strength: parseInRange(draft.strengths[from], STRENGTH_RANGE),
      total: parseInRange(draft.totals[from], TOTAL_RANGE),
    }
  })
}

/** The bottle to weigh out, taking 72 mg for a dropper that is not measured. Null if a value is unusable. */
export const usable = ({ strength, drop, total }: DraftBottle): Bottle | null =>
  strength === null || total === null ? null : { strength, total, drop: drop ?? DEFAULT_DROP }

/** The finished setup, or null while something is missing. */
export function finished(draft: Draft): Bottle[] | null {
  const bottles = draftBottles(draft).map((b) => (b.drop === null ? null : usable(b)))
  return all(bottles) ? [...bottles] : null
}

const COUNT = ['No', 'One', 'Two', 'Three', 'Four']

/** What is missing from the dropper stage, in words, or null. */
export function dropperProblem(draft: Draft): string | null {
  if (draft.dropper === null) return 'Choose whether to measure the droppers or use 72 mg a drop.'
  const missing = draftDrops(draft).filter((d) => d === null).length
  if (missing === 0) return null
  return `${COUNT[missing]} ${missing === 1 ? 'dropper' : 'droppers'} still to measure. Measure ${
    missing === 1 ? 'it' : 'them'
  }, or use 72 mg a drop.`
}

export function amountsProblem(draft: Draft): string | null {
  return draftBottles(draft).some((b) => usable(b) === null) ? 'Check the strength and total first.' : null
}

/** Moves one bottle to a strength that dissolves, leaving the others as they are. */
export function withSafeStrength(draft: Draft, index: number): Draft {
  const bottles = draftBottles(draft)
  const strengths = bottles.map((b, i) => (b.strength === null ? draft.strengths[draft.split ? i : 0] : String(b.strength)))
  const totals = bottles.map((b, i) => (b.total === null ? draft.totals[draft.split ? i : 0] : String(b.total)))
  strengths[index] = String(safeStrength(index, bottles[index].drop ?? DEFAULT_DROP))
  return { ...draft, plan: 'custom', split: true, strengths, totals }
}

/** Takes the strength and total from shared bottles. Drop weights stay out: they belong to the droppers. */
export function withPlanFrom(draft: Draft, bottles: readonly Bottle[]): Draft {
  const matches = (other: readonly Bottle[]) =>
    bottles.every((b, i) => b.strength === other[i].strength && b.total === other[i].total)
  return {
    ...draft,
    plan: matches(DEFAULT_BOTTLES) ? 'standard' : 'custom',
    split: !matches(bottles.map(() => bottles[0])),
    strengths: bottles.map((b) => String(b.strength)),
    totals: bottles.map((b) => String(b.total)),
  }
}

/** A draft that starts from bottles someone else mixed, droppers included. */
export const draftFromBottles = (bottles: readonly Bottle[]): Draft => ({
  ...withPlanFrom(emptyDraft(), bottles),
  dropper: 'measure',
  knownDrops: bottles.map((b) => b.drop),
})
