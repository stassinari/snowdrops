export interface Range {
  min: number
  max: number
}

/** Reads a typed number. Accepts a decimal comma. Returns null if it is not a number. */
export function parseNumber(text: string): number | null {
  const clean = text.trim().replace(',', '.')
  if (!/^(\d+\.?\d*|\.\d+)$/.test(clean)) return null
  return Number(clean)
}

export function parseInRange(text: string, range: Range): number | null {
  const value = parseNumber(text)
  return value !== null && inRange(value, range) ? value : null
}

export const inRange = (value: number, { min, max }: Range) => value >= min && value <= max

export const all = <T>(values: readonly (T | null)[]): values is readonly T[] => values.every((v) => v !== null)
