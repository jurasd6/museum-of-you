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
  await expect(page.getByRole('button', { name: 'Explore a Demo Museum' })).toBeEnabled()

  // No developer strings visible on landing
  await expect(page.getByText('3D Museum Preview Slot')).toHaveCount(0)
  await expect(page.getByText(/Reserved for/i)).toHaveCount(0)
  // E2-22: żywy podgląd Atrium ma prawidłowy podpis; stare teksty zastępcze nadal zakazane.
  await expect(page.getByTestId('landing-preview-caption')).toHaveText(
    'Live preview · Modern Gallery (Demo Profile)',
  )
  await expect(page.getByText(/Live preview slot|placeholder/i)).toHaveCount(0)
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
  test.setTimeout(120_000) // wolne WebGL/CI: dwie karty i scena przekraczały 30 s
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
  await page.getByTestId('map-room-habits').click()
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

test('auto-saves built museum, reloads page, reopens from Your Museums list, and deletes it', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })

  await page.goto('/')
  await page.getByRole('button', { name: 'Build My Museum' }).click()
  await page.locator('#museum-name').fill('Persisted Gallery')
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('option', { name: '25–34' }).click()
  for (let step = 2; step <= 8; step++) {
    await page.getByRole('button', { name: 'Next' }).click()
  }
  await page.getByRole('button', { name: 'Generate My Museum' }).click()
  const enterButton = page.getByRole('button', { name: 'Enter Museum' })
  await expect(enterButton).toBeEnabled({ timeout: 5000 })
  await enterButton.click()
  await expect(page.getByTestId('museum-hud')).toBeVisible()

  // Reload page and reopen from Your Museums
  await page.reload()
  await expect(page.getByTestId('saved-museums-list')).toContainText('Persisted Gallery')
  await page.getByRole('button', { name: 'Open' }).first().click()
  await expect(page.getByTestId('museum-hud')).toBeVisible()

  // Return to landing and delete saved museum with confirmation
  await page.keyboard.press('Escape')
  await page.getByTestId('menu-exit-btn').click()
  await page.getByRole('button', { name: 'Delete' }).first().click()
  await page.getByRole('button', { name: 'Confirm delete' }).click()
  await expect(page.getByTestId('saved-museums-empty')).toBeVisible()

  expect(errors).toEqual([])
})

test('share dialog creates #m=... link and opens guest museum in a new tab without saving', async ({
  page,
  context,
}) => {
  test.setTimeout(120_000) // wolne WebGL/CI: dwie karty i scena przekraczały 30 s
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })

  await page.goto('/')
  await page.getByRole('button', { name: 'Build My Museum' }).click()
  await page.locator('#museum-name').fill('Shared Source Gallery')
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('option', { name: '25–34' }).click()
  for (let step = 2; step <= 5; step++) {
    await page.getByRole('button', { name: 'Next' }).click()
  }
  // Step 6: enable Coffee habit so coffee.total is shareable
  await page.getByLabel(/Coffee/i).check()
  for (let step = 6; step <= 8; step++) {
    await page.getByRole('button', { name: 'Next' }).click()
  }
  await page.getByRole('button', { name: 'Generate My Museum' }).click()
  const enterButton = page.getByRole('button', { name: 'Enter Museum' })
  await expect(enterButton).toBeEnabled({ timeout: 5000 })
  await enterButton.click()

  // Open Esc menu -> Share dialog
  await page.keyboard.press('Escape')
  await page.getByTestId('menu-share-btn').click()
  await expect(page.getByTestId('share-dialog')).toBeVisible()
  await expect(page.getByTestId('share-d014-warning')).toBeVisible()
  await expect(page.getByTestId('share-stat-coffee.total')).not.toBeChecked()

  // Select Hall of Habits + coffee.total and copy share link
  await page.getByTestId('share-room-habits').check()
  await page.getByTestId('share-stat-coffee.total').check()
  await page.getByTestId('share-copy-btn').click()

  const urlInput = page.getByTestId('share-generated-url')
  await expect(urlInput).toBeVisible()
  const shareUrl = await urlInput.inputValue()
  expect(shareUrl).toContain('#m=0.2.')

  // Open share link in a fresh page (guest tab)
  const guestPage = await context.newPage()
  guestPage.on('pageerror', error => errors.push(error.message))
  guestPage.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await guestPage.goto(shareUrl)

  await expect(guestPage.getByTestId('museum-hud')).toBeVisible()
  await expect(guestPage.getByTestId('hud-guest-badge')).toBeVisible()
  await guestPage.keyboard.press('m')
  await expect(guestPage.getByTestId('map-room-habits')).toBeVisible()
  await guestPage.keyboard.press('Escape')
  await guestPage.keyboard.press('Escape')
  await expect(guestPage.getByTestId('menu-guest-notice')).toBeVisible()
  await expect(guestPage.getByTestId('menu-share-btn')).toHaveCount(0)
  await guestPage.close()

  expect(errors).toEqual([])
})

test('invalid #m= share link shows readable error banner without crashing', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })

  await page.goto('/#m=0.1.corrupted_fragment!!!')
  await expect(page.getByTestId('hash-error-banner')).toBeVisible()
  await expect(page.getByTestId('hash-error-banner')).toContainText(
    'Could not open shared museum link',
  )
  await page.getByTestId('hash-error-dismiss-btn').click()
  await expect(page.getByTestId('hash-error-banner')).toHaveCount(0)

  expect(errors).toEqual([])
})
