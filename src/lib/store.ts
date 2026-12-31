import { useSyncExternalStore } from 'react'
import type { Bottle } from './bottles'
import { READINGS } from './calibration'
import { emptyDraft, type Draft } from './draft'
import { MINERALS } from './minerals'

export type Stage = 'kit' | 'droppers' | 'amounts' | 'mix'
export const STAGES: readonly Stage[] = ['kit', 'droppers', 'amounts', 'mix']

export interface State {
  draft: Draft
  stage: Stage
  /** bottles ticked off while mixing */
  ticked: boolean[]
  /** the bottles already mixed, which Brew uses */
  bottles: Bottle[] | null
}

export const STORAGE_KEY = 'snowdrops'

const emptyState = (): State => ({
  draft: emptyDraft(),
  stage: 'kit',
  ticked: MINERALS.map(() => false),
  bottles: null,
})

const isFour = (value: unknown): value is unknown[] => Array.isArray(value) && value.length === MINERALS.length
const isNumber = (value: unknown) => typeof value === 'number' && Number.isFinite(value) && value > 0
const isText = (value: unknown) => typeof value === 'string'

function isBottles(value: unknown): value is Bottle[] {
  return isFour(value) && value.every((b: any) => isNumber(b?.strength) && isNumber(b?.drop) && isNumber(b?.total))
}

function isDraft(value: any): value is Draft {
  return (
    [null, 'measure', 'default'].includes(value?.dropper) &&
    ['standard', 'custom'].includes(value.plan) &&
    typeof value.split === 'boolean' &&
    isFour(value.readings) &&
    value.readings.every((r: unknown) => Array.isArray(r) && r.length === READINGS && r.every(isText)) &&
    isFour(value.knownDrops) &&
    value.knownDrops.every((d: unknown) => d === null || isNumber(d)) &&
    isFour(value.strengths) &&
    value.strengths.every(isText) &&
    isFour(value.totals) &&
    value.totals.every(isText)
  )
}

/** Reads saved data, keeping each part that still makes sense and starting the rest afresh. */
export function readState(text: string | null): State {
  const state = emptyState()
  let saved: any
  try {
    saved = JSON.parse(text ?? 'null')
  } catch {
    return state
  }
  if (isDraft(saved?.draft)) state.draft = saved.draft
  if (STAGES.includes(saved?.stage)) state.stage = saved.stage
  if (isFour(saved?.ticked) && saved.ticked.every((t: unknown) => typeof t === 'boolean')) state.ticked = saved.ticked as boolean[]
  if (isBottles(saved?.bottles)) state.bottles = saved.bottles
  return state
}

const serverState = emptyState()
const listeners = new Set<() => void>()
let current: State | undefined

function read(): State {
  if (!current) {
    let text: string | null = null
    try {
      text = localStorage.getItem(STORAGE_KEY)
    } catch {
      // Storage is blocked: the page still works, but forgets.
    }
    current = readState(text)
  }
  return current
}

const notify = () => listeners.forEach((listener) => listener())

export function update(change: (state: State) => Partial<State>) {
  current = { ...read(), ...change(read()) }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current))
  } catch {
    // As above.
  }
  notify()
}

function subscribe(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return
    current = undefined
    listener()
  }
  listeners.add(listener)
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

export const useStore = () => useSyncExternalStore(subscribe, read, () => serverState)
