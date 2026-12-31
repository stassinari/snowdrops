import { DEFAULT_DROP, amounts, strengthLimit, type Bottle } from '../lib/bottles'
import type { DraftBottle } from '../lib/draft'

export const MIXING_AGAIN = 'Brew keeps using the bottles already mixed until the new ones are marked as mixed.'

/** Salt and water as shown, or dashes while a value is unusable. */
export function grams(index: number, bottle: Bottle | null) {
  if (!bottle) return { salt: '–', water: '–' }
  const { salt, water } = amounts(index, bottle)
  return { salt: `${salt.toFixed(2)} g`, water: `${water.toFixed(2)} g` }
}

/** Whether the salt will not fully dissolve at this strength. */
export const tooStrong = ({ strength, drop }: DraftBottle, index: number) =>
  strength !== null && strength > strengthLimit(index, drop ?? DEFAULT_DROP)
