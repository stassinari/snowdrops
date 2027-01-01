import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const bottles = [67, 77, 68, 76].map((drop) => ({ strength: 100, drop, total: 60 }))
const custom = {
  dropper: 'measure', plan: 'custom', split: false, knownDrops: [67, 77, 68, 76], readings: Array(4).fill(Array(5).fill('')),
  strengths: ['100', '100', '100', '100'], totals: ['60', '60', '60', '60'],
}
const pages: [name: string, address: string, saved?: object][] = [
  ['home', ''],
  ['home, mixed', '', { bottles }],
  ['kit', 'mix/#kit'],
  ['droppers', 'mix/#droppers', { draft: custom }],
  ['amounts', 'mix/#amounts'],
  ['amounts, warning', 'mix/#amounts', { draft: custom, bottles }],
  ['amounts, split', 'mix/#amounts', { draft: { ...custom, split: true, strengths: ['100', '100', '50', '50'] } }],
  ['mix', 'mix/#mix', { draft: custom, ticked: [true, false, false, false] }],
  ['brew', 'brew/', { bottles }],
  ['brew, no bottles', 'brew/'],
  ['tests', 'tests/'],
  ['share', 'share/', { bottles }],
  ['shared', 'shared/?v=1&s=50&d=67,77,68,76&t=60'],
  ['replace', 'shared/?v=1&s=50&d=67,77,68,76&t=60', { bottles }],
]

for (const [name, address, saved] of pages) {
  test(`${name}: accessible, and fits`, async ({ page }, info) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    if (saved) await page.addInitScript((s) => localStorage.setItem('snowdrops', JSON.stringify(s)), saved)
    await page.goto(address)
    await page.waitForFunction(() => !document.querySelector('astro-island[ssr]'))
    if (name === 'replace') await page.getByRole('button', { name: /I have these/ }).click()
    await page.evaluate(() => document.fonts.ready)

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    expect(overflow, 'sideways scroll').toBeLessThanOrEqual(0)
    // Fonts are wider on some systems, so content that only just fits the screen is caught here.
    if (info.project.name === 'small phone') {
      const past = await page.evaluate(() => {
        const main = document.querySelector('main')!
        return main.scrollWidth - main.clientWidth
      })
      expect(past, 'content past the margin').toBeLessThanOrEqual(0)
    }
    const cut = await page.evaluate(() =>
      [...document.querySelectorAll('.tile, .chip, .button, td, .count')]
        .filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline')
        .map((e) => e.textContent),
    )
    expect(cut, 'text that does not fit').toEqual([])
    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([])
    expect(errors).toEqual([])
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${info.project.name}-${name}.png`, fullPage: true })
  })
}

test('text and controls have enough contrast in every shade', async ({ page }) => {
  await page.goto('')
  for (const shade of ['Mint', 'Fresh', 'Pale', 'Sage', 'Forest', 'Night', 'Midnight', 'Pine']) {
    await page.getByRole('radio', { name: shade, exact: true }).click()
    await page.waitForTimeout(200)
    const { violations } = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze()
    expect(violations.flatMap((v) => v.nodes.map((n) => n.html)), shade).toEqual([])
  }
})
