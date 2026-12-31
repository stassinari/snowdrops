import { DROP_RANGE } from './bottles'
import { all, parseInRange, type Range } from './numbers'

export const READINGS = 5
const DROPS_PER_READING = 10

/** Weight of 10 drops, g */
export const READING_RANGE: Range = {
  min: (DROP_RANGE.min * DROPS_PER_READING) / 1000,
  max: (DROP_RANGE.max * DROPS_PER_READING) / 1000,
}

/** Whole mg per drop from five readings in grams, or null until all five are usable. */
export function dropWeight(readings: readonly string[]): number | null {
  const values = readings.map((r) => parseInRange(r, READING_RANGE))
  if (values.length !== READINGS || !all(values)) return null
  const mean = values.reduce((sum, v) => sum + v, 0) / READINGS
  // Settle floating point before rounding, so 0.725 g gives 73 mg, not 72.
  return Math.round(Number(((mean * 1000) / DROPS_PER_READING).toFixed(6)))
}
