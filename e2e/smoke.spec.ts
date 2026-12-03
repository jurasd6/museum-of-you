import { expect, test } from '@playwright/test'

test('strona renderuje scenę WebGL bez błędów', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.goto('/')
  const canvas = page.locator('canvas[data-engine]')
  await expect(canvas).toBeVisible()
  await expect.poll(() => canvas.evaluate(element => {
    const gl = (element as HTMLCanvasElement).getContext('webgl2')
    return gl && gl.drawingBufferWidth > 0 && !gl.isContextLost() && gl.getParameter(gl.CURRENT_PROGRAM) !== null
  })).toBe(true)
  expect(errors).toEqual([])
})
