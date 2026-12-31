import { MINERALS } from './minerals'
import type { Range } from './numbers'

export interface Recipe {
  id: string
  name: string
  author: string
  /** ppm as CaCO3: Mg, Ca, Na, K */
  target: readonly [number, number, number, number]
}

export const RECIPES_SOURCE = 'https://lotuscoffeeproducts.com/pages/product-instructions'

/** Read from the Lotus calculator on 22 Aug 2026. */
export const RECIPES: readonly Recipe[] = [
  { id: 'light-and-bright', name: 'Light and Bright', author: 'Lance Hedrick', target: [0, 60, 0, 25] },
  { id: 'simple-and-sweet', name: 'Simple and Sweet', author: 'Lance Hedrick', target: [30, 60, 25, 15] },
  { id: 'light-and-bright-espresso', name: 'Light and Bright (espresso)', author: 'Lance Hedrick', target: [20, 0, 0, 45] },
  { id: 'simple-and-sweet-espresso', name: 'Simple and Sweet (espresso)', author: 'Lance Hedrick', target: [20, 0, 55, 0] },
  { id: 'bright-and-juicy', name: 'Bright and Juicy', author: 'Mike Bawden', target: [36, 36, 9, 9] },
  { id: 'rao', name: 'Rao’s Recipe', author: 'Scott Rao', target: [32.1, 40.2, 12.1, 8] },
  { id: 'ultra-light', name: 'Ultra Light', author: 'Lotus', target: [15, 20, 0, 10] },
]

export const DEFAULT_ML = 1000
export const ML_RANGE: Range = { min: 10, max: 10000 }

/** Whole drops per bottle. `strengths` are % of a Lotus round drop. */
export function drops(recipe: Recipe, ml: number, strengths: readonly number[]): number[] {
  return MINERALS.map(({ ppmPerDrop }, i) =>
    Math.round((recipe.target[i] * (ml / 1000)) / (ppmPerDrop * (strengths[i] / 100))),
  )
}
