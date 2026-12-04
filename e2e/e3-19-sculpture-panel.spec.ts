import { expect, test } from '@playwright/test'

/** E3-19 (§5.3): [E] przy rzeźbie atrium otwiera panel „Największe liczby”; Esc zamyka; bez zmian geometrii. */
test('E3-19: przy rzeźbie atrium [E] otwiera panel z największymi liczbami', async ({ page }) => {
  test.setTimeout(180_000)
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Explore a Demo Museum' }).click()
  const enter = page.getByRole('button', { name: 'Enter Museum' })
  await expect(enter).toBeEnabled({ timeout: 30_000 })
  await enter.click()
  await page.waitForFunction(() => window.__museumAppDebug?.ready === true, null, { timeout: 90_000 })

  const center = await page.evaluate(() => {
    const room = window.__museumAppDebug!.rooms.find(r => r.kind === 'atrium')!
    const b = room.bounds as { x: number; z: number; width: number; depth: number }
    return { x: b.x + b.width / 2, z: b.z + b.depth / 2 }
  })
  await page.evaluate(([x, z]) => window.__museumAppDebug!.teleport(x!, z! + 2.7, Math.PI), [center.x, center.z])
  await expect(page.getByTestId('hud-interact-prompt')).toBeVisible({ timeout: 15_000 }).catch(() => undefined)
  await page.keyboard.press('e')
  const panel = page.getByTestId('sculpture-panel')
  await expect(panel).toBeVisible({ timeout: 10_000 })
  await expect(panel).toContainText('The Museum Sculpture')
  await expect(page.getByTestId('catalog-atrium-topstats')).toBeVisible()
  await expect(panel).not.toContainText(/[×÷=]/)
  await expect(panel).not.toContainText(/\b[a-z-]+\.(total|hours|rate)\b/)

  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)
  expect(errors).toEqual([])
})
