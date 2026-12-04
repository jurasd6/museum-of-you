import { expect, test } from '@playwright/test'

/** F-21: poprawny #m= w otwartym demo (prywatne muzeum bez snapshotu/seedu) → potwierdzenie; anuluj zostaje, zgoda = gość. */
test('F-21: poprawny link w otwartym muzeum pyta o zgodę; anulowanie zostawia muzeum prywatne', async ({
  page,
  context,
}) => {
  test.setTimeout(120_000)
  const errors: string[] = []
  const track = (p: typeof page) => {
    p.on('pageerror', e => errors.push(e.message))
    p.on('console', m => {
      if (m.type() === 'error') errors.push(m.text())
    })
  }
  track(page)

  // Karta źródłowa: Quick → muzeum → prawdziwy link z dialogu udostępniania.
  const source = await context.newPage()
  track(source)
  await source.goto('/')
  await source.getByRole('button', { name: 'Build My Museum' }).click()
  await source.locator('#museum-name').fill('F21 Source')
  await source.getByRole('button', { name: 'Next' }).click()
  await source.getByRole('option', { name: '25–34' }).click()
  for (let step = 2; step <= 5; step++) await source.getByRole('button', { name: 'Next' }).click()
  await source.getByLabel(/Coffee/i).check()
  for (let step = 6; step <= 8; step++) await source.getByRole('button', { name: 'Next' }).click()
  await source.getByRole('button', { name: 'Generate My Museum' }).click()
  const srcEnter = source.getByRole('button', { name: 'Enter Museum' })
  await expect(srcEnter).toBeEnabled({ timeout: 20_000 })
  await srcEnter.click()
  await source.keyboard.press('Escape')
  await source.getByTestId('menu-share-btn').click()
  await source.getByTestId('share-room-habits').check()
  await source.getByTestId('share-stat-coffee.total').check()
  await source.getByTestId('share-copy-btn').click()
  const shareUrl = await source.getByTestId('share-generated-url').inputValue()
  expect(shareUrl).toContain('#m=0.2.')
  await source.close()

  // Karta docelowa: otwarte demo (bez snapshotu) → link w hashu.
  await page.goto('/')
  await page.getByRole('button', { name: 'Explore a Demo Museum' }).click()
  const enter = page.getByRole('button', { name: 'Enter Museum' })
  await expect(enter).toBeEnabled({ timeout: 20_000 })
  await enter.click()
  await page.waitForFunction(() => window.__museumAppDebug?.ready === true, null, { timeout: 60_000 })
  const seed = await page.evaluate(() => window.__museumAppDebug!.layoutSeed)

  const hash = shareUrl.slice(shareUrl.indexOf('#'))
  await page.evaluate(h => {
    window.location.hash = h
  }, hash)
  const dialog = page.getByTestId('guest-share-confirm-dialog')
  await expect(dialog).toBeVisible()
  await expect(page.getByTestId('hud-guest-badge')).toHaveCount(0)

  await page.getByTestId('guest-share-confirm-cancel').click()
  await expect(dialog).toHaveCount(0)
  await expect(page.getByTestId('museum-view')).toBeVisible()
  await expect(page.getByTestId('hud-guest-badge')).toHaveCount(0)
  expect(await page.evaluate(() => window.__museumAppDebug!.layoutSeed)).toBe(seed)

  // Ponowne wejście w link i zgoda → gość.
  await page.evaluate(h => {
    window.location.hash = h
  }, hash)
  await expect(dialog).toBeVisible()
  await page.getByTestId('guest-share-confirm-enter').click()
  await expect(page.getByTestId('hud-guest-badge')).toBeVisible({ timeout: 20_000 })

  expect(errors).toEqual([])
})
