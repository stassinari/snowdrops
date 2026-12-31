import { describe, expect, it } from 'vitest'
import { DEFAULT_BOTTLES, amounts, safeStrength, strengthLimit, strengthSummary, type Bottle } from './bottles'
import { RECIPES, drops } from './brew'
import { dropWeight } from './calibration'
import {
  amountsProblem,
  draftDrops,
  draftFromBottles,
  dropperProblem,
  emptyDraft,
  finished,
  withPlanFrom,
  withSafeStrength,
} from './draft'
import { parseNumber } from './numbers'
import { fromQuery, toQuery } from './share'
import { readState } from './store'

const make = (strengths: number[], weights: number[], totals = [60, 60, 60, 60]): Bottle[] =>
  strengths.map((strength, i) => ({ strength, drop: weights[i], total: totals[i] }))
const grams = (bottles: Bottle[]) => bottles.map((b, i) => amounts(i, b).salt.toFixed(2))
const NA = 2
const K = 3

describe('amounts', () => {
  it('gives the default amounts', () => {
    expect(grams(DEFAULT_BOTTLES)).toEqual(['6.81', '4.92', '2.81', '3.35'])
    expect(DEFAULT_BOTTLES.map((b, i) => amounts(i, b).water.toFixed(2))).toEqual(['53.19', '55.08', '57.19', '56.65'])
  })
  it('gives the amounts drawn in the design', () => {
    expect(grams(make([50, 50, 50, 50], [67, 77, 68, 76]))).toEqual(['7.32', '4.60', '2.98', '3.18'])
    expect(grams(make([50, 50, 50, 50], [67, 77, 68, 76], [30, 30, 30, 30]))).toEqual(['3.66', '2.30', '1.49', '1.59'])
    expect(grams(make([100, 100, 100, 100], [67, 77, 68, 76]))).toEqual(['14.63', '9.21', '5.96', '6.35'])
  })
})

describe('solubility', () => {
  it('limits sodium by drop weight', () => {
    expect(strengthLimit(NA, 72)).toBeCloseTo(90.7, 1)
    expect(strengthLimit(NA, 50)).toBeCloseTo(63.0, 1)
  })
  it('offers half strength, or less for small drops', () => {
    expect(safeStrength(NA, 68)).toBe(50)
    expect(safeStrength(NA, 40)).toBe(45)
    expect(safeStrength(NA, 35)).toBe(35)
  })
  it('always offers something that dissolves', () => {
    for (const i of [NA, K]) for (let mg = 30; mg <= 150; mg++) expect(safeStrength(i, mg)).toBeLessThan(strengthLimit(i, mg))
  })
  it('never limits the chlorides', () => expect(strengthLimit(0, 30)).toBe(Infinity))
})

describe('dropper calibration', () => {
  it('matches the recorded droppers', () => {
    expect(dropWeight(['0.675', '0.645', '0.695', '0.672', '0.676'])).toBe(67)
    expect(dropWeight(['0.687', '0.657', '0.632', '0.700', '0.718'])).toBe(68)
  })
  it('accepts 0.01 g scales, decimal commas and heavy drops', () => {
    expect(dropWeight(['0,72', '0.72', '.72', '0.73', '0.71'])).toBe(72)
    expect(dropWeight(['1.05', '1.05', '1.05', '1.05', '1.05'])).toBe(105)
  })
  it('waits for five usable readings', () => {
    expect(dropWeight(['0.72', '0.72', '0.72', '0.72', ''])).toBeNull()
    expect(dropWeight(['0.72', '0.72', '0.72', '0.72', '72'])).toBeNull()
  })
  it('rounds halves up', () => expect(dropWeight(Array(5).fill('0.725'))).toBe(73))
})

describe('brew', () => {
  const at = (id: string, ml: number, strength = 50) => drops(RECIPES.find((r) => r.id === id)!, ml, Array(4).fill(strength))
  it('matches the check in the design', () => expect(at('rao', 1000)).toEqual([8, 10, 6, 4]))
  it('matches the published Snowdrops counts at 1 litre', () => {
    expect(RECIPES.map((r) => at(r.id, 1000))).toEqual([
      [0, 15, 0, 12], [7, 15, 12, 7], [5, 0, 0, 22], [5, 0, 27, 0], [9, 9, 4, 4], [8, 10, 6, 4], [4, 5, 0, 5],
    ])
  })
  it('follows strength and volume', () => {
    expect(at('rao', 1000, 100)).toEqual([4, 5, 3, 2])
    expect(at('rao', 10000)).toEqual([80, 100, 60, 40])
  })
})

describe('share links', () => {
  it('writes one number when all four match', () => expect(toQuery(DEFAULT_BOTTLES)).toBe('?v=1&s=50&d=72&t=60'))
  it('survives a round trip', () => {
    const bottles = make([100, 100, 50, 50], [67, 77, 68, 76], [60, 60, 30, 30.5])
    expect(toQuery(bottles)).toBe('?v=1&s=100,100,50,50&d=67,77,68,76&t=60,60,30,30.5')
    expect(fromQuery(toQuery(bottles))).toEqual(bottles)
    expect(fromQuery('?v=1&s=50&d=67%2C77%2C68%2C76&t=60')).toEqual(make([50, 50, 50, 50], [67, 77, 68, 76]))
  })
  it.each(['', '?v=2&s=50&d=72&t=60', '?v=1&s=50&d=72', '?v=1&s=50,50&d=72&t=60', '?v=1&s=500&d=72&t=60', '?v=1&s=x&d=72&t=60'])(
    'refuses %s',
    (query) => expect(fromQuery(query)).toBeNull(),
  )
})

describe('draft', () => {
  it('needs a dropper choice, then every dropper', () => {
    const draft = emptyDraft()
    expect(dropperProblem(draft)).toMatch(/^Choose/)
    draft.dropper = 'measure'
    draft.readings[0] = Array(5).fill('0.67')
    draft.readings[1] = Array(5).fill('0.77')
    expect(dropperProblem(draft)).toMatch(/^Two droppers/)
    expect(finished(draft)).toBeNull()
    draft.dropper = 'default'
    expect(finished(draft)).toEqual(DEFAULT_BOTTLES)
  })
  it('flags a strength out of range', () => {
    expect(amountsProblem({ ...emptyDraft(), plan: 'custom', strengths: ['120', '50', '50', '50'] })).not.toBeNull()
  })
  it('lowers only sodium', () => {
    const draft = withSafeStrength({ ...emptyDraft(), dropper: 'default', plan: 'custom', strengths: ['100', '', '', ''] }, NA)
    expect(finished(draft)!.map((b) => b.strength)).toEqual([100, 100, 50, 100])
  })
  it('leaves shared drop weights out of a new mix', () => {
    const draft = withPlanFrom(emptyDraft(), make([100, 100, 50, 50], [67, 77, 68, 76]))
    expect(draft).toMatchObject({ plan: 'custom', split: true, dropper: null })
    expect(withPlanFrom(emptyDraft(), make([50, 50, 50, 50], [67, 77, 68, 76])).plan).toBe('standard')
  })
  it('keeps shared drop weights for the same bottles', () => {
    const bottles = make([50, 50, 50, 50], [67, 77, 68, 76])
    expect(finished(draftFromBottles(bottles))).toEqual(bottles)
    expect(draftDrops(draftFromBottles(bottles))).toEqual([67, 77, 68, 76])
  })
})

it('names strengths', () => {
  expect(strengthSummary(DEFAULT_BOTTLES)).toBe('half strength')
  expect(strengthSummary(make([100, 100, 50, 40], [72, 72, 72, 72]))).toBe(
    'Mg and Ca full strength, Na half strength, K 40% strength',
  )
})

it('reads numbers strictly', () => expect(['1e3', '-5', '5g', ''].map(parseNumber)).toEqual([null, null, null, null]))

it('survives damaged saved data', () => {
  for (const text of [null, '{', '[]', '{"draft":{"dropper":"x"},"bottles":[1],"stage":"nope"}']) {
    expect(readState(text)).toMatchObject({ bottles: null, stage: 'kit', draft: emptyDraft() })
  }
})
