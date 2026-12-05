import { expect, test } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { buildMuseumFromProfile } from '../src/app/buildMuseum'
import { EYE_HEIGHT } from '../src/camera'
import { DEMO_PROFILE } from '../src/museum/generator/fixtures/profiles'

const demo = buildMuseumFromProfile(DEMO_PROFILE.profile)
const stackId = 'exhibit.object-stack.reading-pages.total'
const plaque = demo.layout.exhibits.find(exhibit => exhibit.id === stackId)!
const out = 'docs/handoff/E3-20'

for (const mobile of [false, true]) {
  for (const locale of ['en', 'pl'] as const) {
    test(`E3-20 demo · ${locale} · ${mobile ? 'mobile' : 'desktop'}`, async ({ browser, baseURL }) => {
      test.setTimeout(150_000)
      const context = await browser.newContext({
        ...(baseURL && { baseURL }),
        viewport: mobile ? { width: 390, height: 844 } : { width: 1600, height: 900 },
        hasTouch: mobile,
        isMobile: mobile,
        reducedMotion: 'reduce',
        locale,
      })
      try {
        const page = await context.newPage()
        const errors: string[] = []
        page.on('pageerror', error => errors.push(error.message))
        page.on('console', message => {
          if (message.type() === 'error') errors.push(message.text())
        })
        const pl = locale === 'pl'
        const capture = async (scene: string) => {
          if (process.env.CAPTURE_E3_20 !== '1') return
          mkdirSync(out, { recursive: true })
          await page.screenshot({ path: `${out}/demo-${locale}-${mobile ? 'mobile' : 'desktop'}-${scene}.png` })
        }

        await page.goto('/')
        await page.getByRole('button', { name: pl ? 'Zwiedź muzeum demo' : 'Explore a Demo Museum' }).click()
        const enter = page.getByRole('button', { name: pl ? 'Wejdź do muzeum' : 'Enter Museum' })
        await expect(enter).toBeEnabled({ timeout: 45_000 })
        await enter.click()
        await page.waitForFunction(() => window.__museumAppDebug?.ready === true, null, { timeout: 60_000 })
        expect(await page.evaluate(() => window.__museumAppDebug!.layoutSeed)).toBe(demo.layout.seed)
        const hud = page.getByTestId('hud-room-label')
        await expect(hud).toHaveText('Atrium')
        if (mobile) {
          await capture('atrium')
          await page.getByTestId('mobile-map-button').tap()
        } else {
          await page.keyboard.press('m')
        }

        const map = page.getByTestId('museum-map')
        const scale = pl ? 'Sala Skali' : 'The Scale Room'
        const mapHint = pl ? (mobile ? 'Dotknij dowolnej sali' : 'Kliknij dowolną salę') : (mobile ? 'Tap any room' : 'Click any room')
        await expect(map).toContainText(mapHint)
        await expect(page.getByTestId('map-room-label-scale')).toHaveText(scale)
        await expect(page.getByTestId('map-list-room-scale')).toHaveText(scale)
        if (pl) await expect(map).not.toContainText('The Scale Room')
        await capture('map')
        const mapRoom = page.getByTestId('map-room-scale')
        await (mobile ? mapRoom.tap() : mapRoom.click())
        await expect(map).toHaveCount(0)
        await expect(hud).toHaveText(scale)

        const panel = page.getByRole('dialog')
        const close = panel.getByRole('button', { name: pl ? 'Zamknij panel eksponatu' : 'Close exhibit panel' })
        const inspect = async (id: string) => {
          const exists = await page.evaluate(exhibitId => {
            const debug = window.__museumAppDebug!
            if (!debug.exhibitIds.includes(exhibitId)) return false
            debug.inspect(exhibitId)
            return true
          }, id)
          expect(exists, id).toBe(true)
          await expect(panel).toBeVisible()
        }
        await inspect('exhibit.scale-room.steps.total')
        await expect(panel.getByRole('heading', { level: 2 })).toHaveText(scale)
        await expect(panel.getByTestId('exhibit-compare')).toContainText(pl ? 'długości Twojego kroku' : 'stride length')
        await expect(panel).not.toContainText(/books|książek/)
        await capture('scale')
        await close.click()

        await inspect('exhibit.future-scenario.steps.future-10y')
        const dailyRate = page.getByTestId('future-rate-value')
        await expect(dailyRate).toHaveText(pl ? /^8\s?000 kroków$/ : '8,000 steps')
        await expect(panel.getByTestId('exhibit-compare')).toContainText(pl ? 'długości Twojego kroku' : 'stride length')
        await expect(panel).not.toContainText(/books|książek/)
        await dailyRate.scrollIntoViewIfNeeded()
        await capture('future-panel')
        await close.click()

        await inspect('exhibit.object-wall.coffee.total')
        await expect(panel).not.toContainText(/stride length|format of your books|długości Twojego kroku|formatu Twoich książek/)
        await close.click()
        await inspect(stackId)
        await expect(panel.getByTestId('exhibit-compare')).toContainText(pl ? 'formatu Twoich książek' : 'format of your books')
        await expect(panel).not.toContainText(/stride length|długości Twojego kroku/)
        await close.click()

        // ObjectStackView places the plaque on a stand at local X=1.35, Z=1.1 and Y=1.15.
        // Match the eye-to-plaque distance, rather than the distance to the exhibit origin.
        const { position: [x, , z], yaw } = plaque
        const plaqueX = x + 1.35 * Math.cos(yaw) + 1.1 * Math.sin(yaw)
        const plaqueZ = z - 1.35 * Math.sin(yaw) + 1.1 * Math.cos(yaw)
        const horizontal = Math.sqrt(2.8 ** 2 - (EYE_HEIGHT - 1.15) ** 2)
        await page.evaluate(([px, pz, facing]) => window.__museumAppDebug!.teleport(px, pz, facing), [
          plaqueX + horizontal * Math.sin(yaw), plaqueZ + horizontal * Math.cos(yaw), yaw,
        ] as const)
        await expect.poll(() => page.evaluate(([px, pz, dy]) => {
          const player = window.__museumAppDebug!.player
          return Math.hypot(player.x - px, player.z - pz, dy)
        }, [plaqueX, plaqueZ, EYE_HEIGHT - 1.15] as const)).toBeCloseTo(2.8, 2)
        await expect(hud).toHaveText(pl ? 'Sala Nawyków' : 'Hall of Habits')
        await page.evaluate(async () => {
          await document.fonts.ready
          await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
        })
        await capture('plaque-2.8m')
        expect(errors).toEqual([])
      } finally {
        await context.close()
      }
    })
  }
}
