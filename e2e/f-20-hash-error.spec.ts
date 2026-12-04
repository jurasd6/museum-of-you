import { expect, test } from '@playwright/test'

test('F-20: uszkodzony #m= z muzeum pokazuje komunikat, sesja prywatna zostaje', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })

  await page.goto('/')
  await page.getByRole('button', { name: 'Explore a Demo Museum' }).click()
  const enter = page.getByRole('button', { name: 'Enter Museum' })
  await expect(enter).toBeEnabled({ timeout: 20_000 })
  await enter.click()
  await page.waitForFunction(() => window.__museumAppDebug?.ready === true, null, { timeout: 60000 })
  const seed = await page.evaluate(() => window.__museumAppDebug!.layoutSeed)

  await page.evaluate(() => {
    window.location.hash = '#m=0.1.corrupted_fragment!!!'
  })
  const toast = page.getByTestId('museum-hash-error')
  await expect(toast).toBeVisible()
  await expect(toast).toContainText('Could not open shared museum link')
  await expect(page.getByTestId('museum-view')).toBeVisible()
  await expect(page.getByTestId('hash-error-banner')).toHaveCount(0)
  expect(await page.evaluate(() => window.__museumAppDebug!.layoutSeed)).toBe(seed)

  await page.getByTestId('museum-hash-error-dismiss').focus()
  await page.keyboard.press('Enter')
  await expect(toast).toHaveCount(0)
  await expect(page.getByTestId('museum-view')).toBeVisible()
  expect(errors).toEqual([])
})
