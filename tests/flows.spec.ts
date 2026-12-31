import { expect, test, type Page } from '@playwright/test'

const bottle = (strength: number, drop: number, total = 60) => ({ strength, drop, total })
const MINE = [67, 77, 68, 76].map((d) => bottle(50, d))
const FULL = [72, 72, 72, 72].map((d) => bottle(100, d))
const LINK = 'shared/?v=1&s=50&d=67,77,68,76&t=60'

// Buttons drawn by the server do nothing until React has started, so wait for it after each visit.
test.beforeEach(({ page }) => {
  const visit = page.goto.bind(page)
  page.goto = async (...args) => {
    const response = await visit(...args)
    await page.waitForFunction(() => !document.querySelector('astro-island[ssr]'))
    return response
  }
})

const save = (page: Page, bottles: object[]) =>
  page.addInitScript((b) => {
    if (!localStorage.getItem('snowdrops')) localStorage.setItem('snowdrops', JSON.stringify({ bottles: b }))
  }, bottles)
const next = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click()
const heading = (page: Page, name: string) => expect(page.getByRole('heading', { level: 1, name })).toBeVisible()
const row = (page: Page, name: string) => page.getByRole('row').filter({ hasText: name })
const counts = (page: Page) => page.locator('.tile .count')
const picked = (page: Page) => page.evaluate(() => document.documentElement.dataset.shade)

test('measure the droppers, mix, then brew', async ({ page }) => {
  await page.goto('')
  await page.getByRole('link', { name: /Mix your own/ }).click()
  await heading(page, 'Get the kit')
  await next(page, 'Next: droppers')
  await heading(page, 'How big are your drops?')

  await next(page, 'Next: amounts')
  await expect(page.getByRole('alert')).toHaveText(/Choose whether/)
  await page.getByRole('radio', { name: /Measure them/ }).check()
  await expect(page.getByRole('alert')).toHaveText(/Four droppers still/)

  const readings: [string, string[]][] = [
    ['magnesium', ['0.675', '0.645', '0.695', '0.672', '0.676']],
    ['calcium', ['0.759', '0.801', '0.739', '0.786', '0.778']],
    ['sodium', ['0,687', '0,657', '0,632', '0,700', '0,718']],
    ['potassium', ['0.77', '0.77', '0.71', '0.77', '0.80']],
  ]
  for (const [i, [name, values]] of readings.entries()) {
    if (i > 0) await next(page, `Next dropper: ${name}`)
    for (const [j, value] of values.entries()) await page.getByLabel(`Reading ${j + 1} of 5, ${name}`).fill(value)
  }
  await expect(page.getByText('One potassium drop weighs 76 mg.')).toBeVisible()
  await expect(page.getByRole('alert')).toBeEmpty()

  await next(page, 'Next: amounts')
  await heading(page, 'How strong, and how much?')
  await expect(row(page, 'Mg 67')).toContainText('7.32 g')
  await expect(row(page, 'K 76')).toContainText('56.82 g')

  await next(page, 'Next: mix')
  await heading(page, 'Mix the bottles')
  await page.getByRole('checkbox', { name: /Mg 67/ }).check()
  await page.reload()
  await heading(page, 'Mix the bottles')
  await expect(page.getByRole('checkbox', { name: /Mg 67/ })).toBeChecked()
  await next(page, 'Bottles mixed')

  await expect(page.getByRole('heading', { name: 'Your Snowdrops' })).toBeVisible()
  await expect(page.getByText('Mg 67')).toBeVisible()
  await page.getByRole('link', { name: /Pick a recipe/ }).click()
  await expect(counts(page)).toHaveText(['8', '10', '6', '4'])
})

test('Back in the browser goes back a stage', async ({ page }) => {
  await page.goto('mix/')
  await next(page, 'Next: droppers')
  await page.getByRole('radio', { name: /Use 72 mg/ }).check()
  await next(page, 'Next: amounts')
  await heading(page, 'How strong, and how much?')
  await page.goBack()
  await heading(page, 'How big are your drops?')
  await page.getByRole('link', { name: 'Back', exact: true }).click()
  await heading(page, 'Get the kit')
})

test('unusable readings and strengths say what to enter', async ({ page }) => {
  await page.goto('mix/#droppers')
  await page.getByRole('radio', { name: /Measure them/ }).check()
  await page.getByLabel('Reading 1 of 5').fill('72')
  await page.getByLabel('Reading 2 of 5').focus()
  await expect(page.getByText('Enter 0.30 to 1.50 g for 10 drops.')).toBeVisible()

  await page.goto('mix/#amounts')
  await page.getByRole('radio', { name: /Choose my own/ }).check()
  await page.getByLabel('Strength', { exact: true }).fill('120')
  await next(page, 'Next: mix')
  await expect(page.getByText('Enter 25 to 100')).toBeVisible()
  await expect(page.getByRole('alert')).toHaveText(/Check the strength/)
  await expect(row(page, 'Mg')).toContainText('–')
})

test('sodium that will not dissolve can be fixed', async ({ page }) => {
  await page.goto('mix/#droppers')
  await page.getByRole('radio', { name: /Use 72 mg/ }).check()
  await next(page, 'Next: amounts')
  await page.getByRole('radio', { name: /Choose my own/ }).check()
  await page.getByLabel('Strength', { exact: true }).fill('100')
  await expect(page.getByText('Sodium won’t fully dissolve')).toBeVisible()
  await expect(page.getByText(/about 90%/)).toBeVisible()
  await next(page, 'Set sodium to 50%')
  await expect(page.getByText('Sodium won’t fully dissolve')).toBeHidden()
  await expect(page.getByLabel('Sodium strength')).toHaveValue('50')
  await expect(page.getByLabel('Calcium strength')).toHaveValue('100')
  await expect(row(page, 'Na 72')).toContainText('2.81 g')
})

test('small drops warn at half strength too, and get a lower one', async ({ page }) => {
  await page.goto('mix/#droppers')
  await page.getByRole('radio', { name: /Measure them/ }).check()
  await page.getByRole('button', { name: /sodium, not measured/ }).click()
  for (let i = 1; i <= 5; i++) await page.getByLabel(`Reading ${i} of 5`).fill('0.35')
  await page.goto('mix/#amounts')
  await next(page, 'Set sodium to 35%')
  await expect(page.getByLabel('Sodium strength')).toHaveValue('35')
  await expect(page.getByLabel('Magnesium strength')).toHaveValue('50')
})

test('mixing again keeps the old bottles until the new ones are mixed', async ({ page }) => {
  await save(page, MINE)
  await page.goto('')
  await page.getByRole('link', { name: 'Edit or mix again' }).click()
  await expect(page.getByText(/Brew keeps using/)).toBeVisible()
  await page.goto('mix/#droppers')
  await page.getByRole('radio', { name: /Use 72 mg/ }).check()
  await page.goto('brew/')
  await expect(page.getByText('Mg 67').first()).toBeVisible()
  await page.goto('mix/#mix')
  await next(page, 'Bottles mixed')
  await expect(page.getByText('Mg 72')).toBeVisible()
})

test('brew without bottles, up to 10 litres', async ({ page }) => {
  await page.goto('brew/')
  await expect(page.getByText(/No bottles are saved/)).toBeVisible()
  await page.getByLabel('Recipe').selectOption({ label: 'Light and Bright, by Lance Hedrick' })
  await expect(counts(page)).toHaveText(['0', '15', '0', '12'])
  await page.getByLabel('Water').fill('10000')
  await expect(counts(page)).toHaveText(['0', '149', '0', '124'])
  await page.getByLabel('Water').fill('10001')
  await page.getByLabel('Water').blur()
  await expect(page.getByText('Enter 10 to 10,000')).toBeVisible()
  await expect(counts(page)).toHaveText(['–', '–', '–', '–'])
})

test('share a link that opens the same bottles', async ({ page, browser, baseURL }) => {
  await save(page, MINE)
  await page.goto('share/')
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  await expect(page.getByRole('img', { name: 'QR code for the link' })).toBeVisible()
  await next(page, 'Copy link')
  await expect(page.getByRole('button', { name: 'Link copied' })).toBeVisible()
  const link = await page.evaluate(() => navigator.clipboard.readText())
  expect(link).toBe(`${baseURL}${LINK}`)

  const other = await (await browser.newContext()).newPage()
  await other.goto(link)
  await other.getByRole('button', { name: /I have these bottles/ }).click()
  await expect(counts(other)).toHaveText(['8', '10', '6', '4'])
  await other.goto(baseURL!)
  await expect(other.getByText('K 76')).toBeVisible()
  await other.close()
})

test('a shared link asks before replacing bottles', async ({ page }) => {
  await save(page, FULL)
  await page.goto(LINK)
  const have = page.getByRole('button', { name: /I have these bottles/ })
  await have.click()
  await expect(page.getByRole('dialog')).toContainText('Saved now: full strength')
  await page.getByRole('button', { name: 'Cancel' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()

  await have.click()
  await page.getByRole('link', { name: 'Brew without saving' }).click()
  await expect(counts(page)).toHaveText(['8', '10', '6', '4'])
  await expect(page.getByText(/not saved in this browser/)).toBeVisible()
  await page.goto('brew/')
  await expect(counts(page)).toHaveText(['4', '5', '3', '2'])

  await page.goto(LINK)
  await have.click()
  await page.getByRole('button', { name: 'Replace saved bottles' }).click()
  await expect(page.getByText('For your bottles, at half strength.')).toBeVisible()
})

test('making your own from a link leaves the drop weights out', async ({ page }) => {
  await page.goto('shared/?v=1&s=100,100,50,50&d=67,77,68,76&t=30')
  await page.getByRole('button', { name: /I want to make my own/ }).click()
  await heading(page, 'Get the kit')
  await page.goto('mix/#amounts')
  await expect(page.getByLabel('Magnesium strength')).toHaveValue('100')
  await expect(page.getByLabel('Potassium total')).toHaveValue('30')
  await expect(page.getByText(/72 mg is used/)).toBeVisible()
})

test('a broken link says so', async ({ page }) => {
  await page.goto('shared/?v=1&s=50')
  await expect(page.getByText('This link can’t be read')).toBeVisible()
})

test('a picked shade shows at once and lasts until the device switches', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('tests/')
  expect(await picked(page)).toBe('mint')
  await page.getByRole('radio', { name: 'Pine' }).click()
  expect(await picked(page)).toBe('pine')
  await page.goto('brew/')
  expect(await picked(page)).toBe('pine')
  await page.emulateMedia({ colorScheme: 'dark' })
  // Pine shows either way, so wait for the switch itself to be noticed.
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('snowdrops-shades')!).shown)).toBeNull()
  expect(await picked(page)).toBe('pine')
  await page.emulateMedia({ colorScheme: 'light' })
  await expect.poll(() => picked(page)).toBe('mint')
  await page.reload()
  expect(await picked(page)).toBe('mint')
})

test('works when the browser blocks storage', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked') } })
  })
  await page.goto('mix/#droppers')
  await page.getByRole('radio', { name: /Use 72 mg/ }).check()
  await next(page, 'Next: amounts')
  await expect(row(page, 'Mg 72')).toContainText('6.81 g')
})
