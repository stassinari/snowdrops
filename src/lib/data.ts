import dropWeights from '../../data/drop-weights.csv?raw'
import tds from '../../data/tds.csv?raw'
import titration from '../../data/titration-results.csv?raw'

/** The data files have no quoted cells, apart from notes, which are not read here. */
const rows = (csv: string) => {
  const [head, ...lines] = csv.trim().split('\n').map((line) => line.split(','))
  return lines.map((cells) => Object.fromEntries(head.map((name, i) => [name, cells[i]])))
}

const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length

/** Average drop of pure water, mg, for each dropper in its own bottle. */
export const waterDrops = ['Mg 67', 'Ca 77', 'Na 68', 'K 76', '71'].map((dropper) => ({
  symbol: dropper === '71' ? null : dropper.split(' ')[0],
  mg: mean(rows(dropWeights).filter((r) => r.session === 'water' && r.dropper === dropper).map((r) => Number(r.ten_drops_g) * 100)),
}))

/** Snowdrops ÷ Lotus on the TDS meter, baseline removed. */
export const tdsRatios = ['Mg', 'Ca', 'Na', 'K'].map((symbol) => {
  const row = rows(tds).find((r) => r.mineral === symbol && r.kept === 'yes')!
  return {
    symbol,
    measured: (Number(row.snowdrops) - Number(row.baseline)) / (Number(row.lotus) - Number(row.baseline)),
    expected: Number(row.expected_ratio),
  }
})

const over = (round: string, bottle: string) => {
  const row = rows(titration).find((r) => r.round === round && r.bottle === bottle)
  if (!row) return null
  const { over_low_pct: low, over_high_pct: high } = row
  return low === high ? `+${low}%` : `+${low}–${high}%`
}

export const titrationResults = ['Mg 67', 'Ca 77', 'Na 68', 'K 76', 'Lotus Ca'].map((bottle) => ({
  symbol: bottle.startsWith('Lotus') ? null : bottle.split(' ')[0],
  name: bottle.startsWith('Lotus') ? bottle : bottle.split(' ')[0],
  rounds: [over('1', bottle), over('2', bottle)],
}))
