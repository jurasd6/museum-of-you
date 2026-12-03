import { expect, test } from '@playwright/test'

test('landing shows real example stats without developer placeholder texts and switches EN/PL', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })

  await page.goto('/')
  await expect(
    page.getByRole('heading', { name: 'What if your entire life was a museum?' }),
  ).toBeVisible()
  await expect(page.getByRole('button', { name: 'Explore a Demo Museum' })).toBeDisabled()

  // No developer strings visible on landing
  await expect(page.getByText('3D Museum Preview Slot')).toHaveCount(0)
  await expect(page.getByText(/Reserved for/i)).toHaveCount(0)
  await expect(page.getByText(/Live preview/i)).toHaveCount(0)
  await expect(page.getByText(/12-meter/i)).toHaveCount(0)

  // Real statistics-backed example exhibits
  await expect(page.getByRole('heading', { name: '≈ 5,114 Coffee Cups' })).toBeVisible()
  await expect(page.getByText(/511 grouped models \(1 model = 10 items\)/)).toBeVisible()

  await page.getByRole('button', { name: 'PL', exact: true }).first().click()
  await expect(
    page.getByRole('heading', { name: 'A gdyby całe Twoje życie było muzeum?' }),
  ).toBeVisible()
  await expect(page.getByText(/511 modeli \(1 model = 10 sztuk\)/)).toBeVisible()

  await page.getByRole('button', { name: 'EN', exact: true }).first().click()
  await expect(
    page.getByRole('heading', { name: 'What if your entire life was a museum?' }),
  ).toBeVisible()

  expect(errors).toEqual([])
})

test('landing → 9-step onboarding → building → WebGL museum scene without console errors', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })

  await page.goto('/')
  await page.getByRole('button', { name: 'Build My Museum' }).click()

  for (let step = 1; step <= 8; step++) {
    await expect(page.getByText(`Step ${step} of 9`)).toBeVisible()
    await page.getByRole('button', { name: step % 2 === 0 ? 'Skip' : 'Next' }).click()
  }

  await expect(page.getByText('Step 9 of 9')).toBeVisible()
  await page.getByRole('button', { name: 'Generate My Museum' }).click()

  await expect(page.getByRole('heading', { name: 'Building your museum' })).toBeVisible()
  const enterButton = page.getByRole('button', { name: 'Enter Museum' })
  await expect(enterButton).toBeEnabled({ timeout: 5000 })
  await enterButton.click()

  const canvas = page.locator('canvas[data-engine]')
  await expect(canvas).toBeVisible()
  await expect
    .poll(() =>
      canvas.evaluate(element => {
        const gl = (element as HTMLCanvasElement).getContext('webgl2')
        return (
          gl &&
          gl.drawingBufferWidth > 0 &&
          !gl.isContextLost() &&
          gl.getParameter(gl.CURRENT_PROGRAM) !== null
        )
      }),
    )
    .toBe(true)

  expect(errors).toEqual([])
})

test('mobile viewport (390x844) renders landing and onboarding cleanly', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')

  await expect(
    page.getByRole('heading', { name: 'What if your entire life was a museum?' }),
  ).toBeVisible()
  await expect(page.getByText('3D Museum Preview Slot')).toHaveCount(0)

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  )
  expect(hasHorizontalOverflow).toBe(false)

  await page.getByRole('button', { name: 'Build My Museum' }).click()
  await expect(page.getByText('Step 1 of 9')).toBeVisible()

  expect(errors).toEqual([])
})

test('museum view opens Esc menu, toggles settings, and opens 2D map on desktop & mobile', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })

  await page.goto('/')
  await page.getByRole('button', { name: 'Build My Museum' }).click()
  for (let step = 1; step <= 8; step++) {
    await page.getByRole('button', { name: step % 2 === 0 ? 'Skip' : 'Next' }).click()
  }
  await page.getByRole('button', { name: 'Generate My Museum' }).click()
  const enterButton = page.getByRole('button', { name: 'Enter Museum' })
  await expect(enterButton).toBeEnabled({ timeout: 5000 })
  await enterButton.click()

  // HUD visible
  await expect(page.getByTestId('museum-hud')).toBeVisible()
  await expect(page.getByTestId('hud-room-label')).toHaveText('Atrium')
  await expect(page.getByTestId('hud-reticle')).toBeVisible()

  // Open Esc menu, adjust setting, switch to PL & back to EN
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('museum-menu')).toBeVisible()
  await page.getByTestId('settings-quality-high').click()
  await expect(page.getByTestId('settings-quality-high')).toHaveAttribute('aria-pressed', 'true')
  await page.getByTestId('settings-lang-pl').click()
  await expect(page.getByTestId('menu-resume-btn')).toContainText('Wznów')
  await page.getByTestId('settings-lang-en').click()

  // Open 2D Map from menu, travel to Hall of Habits
  await page.getByTestId('menu-map-btn').click()
  await expect(page.getByTestId('museum-map')).toBeVisible()
  await expect(page.getByTestId('museum-map-svg')).toBeVisible()
  await page.getByTestId('map-room-room-habits').click()
  await expect(page.getByTestId('museum-map')).toHaveCount(0)
  await expect(page.getByTestId('hud-room-label')).toHaveText('Hall of Habits')

  // Open Map via M shortcut and close via Escape
  await page.keyboard.press('m')
  await expect(page.getByTestId('museum-map')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('museum-map')).toHaveCount(0)

  // Verify mobile viewport (390x844) usability for HUD, Menu, and Map
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByTestId('hud-menu-btn').click()
  await expect(page.getByTestId('museum-menu')).toBeVisible()
  await page.getByTestId('menu-map-btn').click()
  await expect(page.getByTestId('museum-map')).toBeVisible()
  await page.getByTestId('map-close-btn').click()
  await expect(page.getByTestId('museum-map')).toHaveCount(0)

  expect(errors).toEqual([])
})
