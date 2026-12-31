export type MineralKey = 'mg' | 'ca' | 'na' | 'k'

export interface Mineral {
  key: MineralKey
  symbol: string
  name: string
  salt: string
  /** g/mol, including the water in the crystals */
  molarMass: number
  /** ppm as CaCO3 that one full-strength drop adds to 1 litre */
  ppmPerDrop: number
  /** g of salt that dissolve in 100 g of water at 20°C, where that can limit the strength */
  solubility?: number
  solubilitySource?: { name: string; url: string }
}

/** Everything that lists four values uses this order: Mg, Ca, Na, K. */
export const MINERALS: readonly Mineral[] = [
  { key: 'mg', symbol: 'Mg', name: 'Magnesium', salt: 'Magnesium chloride hexahydrate', molarMass: 203.3, ppmPerDrop: 8.036 },
  { key: 'ca', symbol: 'Ca', name: 'Calcium', salt: 'Calcium chloride dihydrate', molarMass: 147.01, ppmPerDrop: 8.036 },
  {
    key: 'na', symbol: 'Na', name: 'Sodium', salt: 'Sodium bicarbonate', molarMass: 84.01, ppmPerDrop: 4.018,
    solubility: 9.3,
    solubilitySource: { name: 'International Chemical Safety Card 1044', url: 'https://www.inchem.org/documents/icsc/icsc/eics1044.htm' },
  },
  {
    key: 'k', symbol: 'K', name: 'Potassium', salt: 'Potassium bicarbonate', molarMass: 100.12, ppmPerDrop: 4.018,
    solubility: 33.3,
    solubilitySource: { name: 'Honeywell product data', url: 'https://lab.honeywell.com/shop/potassium-bicarbonate-12602' },
  },
]
