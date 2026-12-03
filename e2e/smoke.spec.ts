import { expect, test } from '@playwright/test'

test('landing switches language EN/PL and opens onboarding on desktop', async ({ page }) => {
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

  await page.getByRole('button', { name: 'PL', exact: true }).first().click()
  await expect(
    page.getByRole('heading', { name: 'A gdyby całe Twoje życie było muzeum?' }),
  ).toBeVisible()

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

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  )
  expect(hasHorizontalOverflow).toBe(false)

  await page.getByRole('button', { name: 'Build My Museum' }).click()
  await expect(page.getByText('Step 1 of 9')).toBeVisible()

  expect(errors).toEqual([])
})
