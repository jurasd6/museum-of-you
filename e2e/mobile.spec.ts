import { expect, test } from '@playwright/test'

test.use({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  // F-06: touch HUD tylko przy (pointer: coarse) — isMobile wymusza coarse w Chromium
  isMobile: true,
})

test('mobile harness (390x844, hasTouch): joystick drag gives forward > 0, interact tap triggers interact, touch targets >= 44px', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })

  await page.goto('/src/controls/mobile/harness.html')

  await expect(page.getByTestId('mobile-controls')).toBeVisible()
  await expect(page.getByTestId('telemetry-mode')).toHaveText('mode:touch')

  // Verify touch target sizes >= 44x44 px
  const interactButton = page.getByTestId('mobile-interact-button')
  const mapButton = page.getByTestId('mobile-map-button')
  await expect(interactButton).toBeVisible()
  await expect(mapButton).toBeVisible()

  const interactBox = await interactButton.boundingBox()
  const mapBox = await mapButton.boundingBox()
  const joyBoxForLayout = await page.getByTestId('mobile-joystick').boundingBox()
  expect(interactBox).not.toBeNull()
  expect(mapBox).not.toBeNull()
  expect(joyBoxForLayout).not.toBeNull()
  expect(interactBox!.width).toBeGreaterThanOrEqual(44)
  expect(interactBox!.height).toBeGreaterThanOrEqual(44)
  expect(mapBox!.width).toBeGreaterThanOrEqual(44)
  expect(mapBox!.height).toBeGreaterThanOrEqual(44)
  // Interact button must not overlap the virtual joystick
  expect(interactBox!.x).toBeGreaterThanOrEqual(joyBoxForLayout!.x + joyBoxForLayout!.width + 8)

  // 1. Tap interact button -> triggers single interact
  await interactButton.tap()
  await expect(page.getByTestId('telemetry-interact')).toHaveText('int:1')

  // 2. Tap map button -> triggers map without turning camera
  const lookBeforeMap = await page.getByTestId('telemetry-look').innerText()
  await mapButton.tap()
  await expect(page.getByTestId('telemetry-map')).toHaveText('map:1')
  await expect(page.getByTestId('telemetry-look')).toHaveText(lookBeforeMap)

  // 3. Drag virtual joystick up via Pointer Events (mouse pointer drag) -> forward > 0, then tap interact again
  const joystick = page.getByTestId('mobile-joystick')
  const joyBox = await joystick.boundingBox()
  expect(joyBox).not.toBeNull()
  const startX = joyBox!.x + joyBox!.width / 2
  const startY = joyBox!.y + joyBox!.height / 2

  await page.mouse.move(startX, startY)
  await page.mouse.down()
  await page.mouse.move(startX, startY - 40, { steps: 4 })
  await expect(page.getByTestId('telemetry-forward')).not.toHaveText('fwd:0.00')
  const pointerFwd = Number((await page.getByTestId('telemetry-forward').innerText()).replace('fwd:', ''))
  expect(pointerFwd).toBeGreaterThan(0)
  await page.mouse.up()
  await expect(page.getByTestId('telemetry-forward')).toHaveText('fwd:0.00')

  await interactButton.tap()
  await expect(page.getByTestId('telemetry-interact')).toHaveText('int:2')

  // 4. Multi-touch touch drag (CDP touch events): joystick forward + right-side look simultaneously
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: startX, y: startY, id: 1 }],
  })
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchMove',
    touchPoints: [{ x: startX, y: startY - 40, id: 1 }],
  })

  const touchFwd = Number((await page.getByTestId('telemetry-forward').innerText()).replace('fwd:', ''))
  expect(touchFwd).toBeGreaterThan(0)

  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: 290, y: 400, id: 2 }],
  })
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchMove',
    touchPoints: [
      { x: startX, y: startY - 40, id: 1 },
      { x: 330, y: 380, id: 2 },
    ],
  })
  await expect(page.getByTestId('telemetry-look')).not.toHaveText('look:0')

  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  })
  await expect(page.getByTestId('telemetry-forward')).toHaveText('fwd:0.00')

  expect(errors).toEqual([])

  if (process.env.CAPTURE_E2_07_SCREENSHOT === '1') {
    await page.goto('/src/controls/mobile/harness.html?clean=1')
    await expect(page.getByTestId('mobile-controls')).toBeVisible()
    await page.screenshot({ path: 'docs/handoff/E2-07/mobile-overlay-390x844.png' })
  }
})
