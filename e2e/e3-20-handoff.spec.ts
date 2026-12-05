import { expect, test } from '@playwright/test'
import { mkdirSync } from 'node:fs'

/**
 * E3-20: zrzuty tabliczek 3D przed/po (rysowanie tej samej funkcji drawPlaque na canvasie 256×160 i 512×320,
 * wyświetlanie ~400 px szerokości ≈ tabliczka 1,2 m widziana z ~2,8 m na ekranie 1280 px).
 * `$env:CAPTURE_E3_20='1'; $env:CAPTURE_E3_20_TAG='before'|'after'; npx playwright test e2e/e3-20-handoff.spec.ts`
 */
test('E3-20 handoff: plaques EN/PL, Low and Med/High', async ({ page }) => {
  test.skip(process.env.CAPTURE_E3_20 !== '1', 'set CAPTURE_E3_20=1 to write docs/handoff/E3-20/*.png')
  test.setTimeout(120_000)
  const tag = process.env.CAPTURE_E3_20_TAG === 'before' ? 'before' : 'after'
  mkdirSync('docs/handoff/E3-20', { recursive: true })
  await page.setViewportSize({ width: 1700, height: 900 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Explore a Demo Museum' }).waitFor()
  for (const locale of ['en', 'pl'] as const) {
    await page.evaluate(
      async ([loc]) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const dyn = (p: string): Promise<any> => import(/* @vite-ignore */ p)
        const { buildMuseumFromProfile } = await dyn('/src/app/buildMuseum.ts')
        const { createMuseumSceneLabels } = await dyn('/src/app/museumLabels.ts')
        const { DEMO_PROFILE } = await dyn('/src/museum/generator/fixtures/profiles.ts')
        const { drawPlaque } = await dyn('/src/museum/exhibits/views/Plaque.tsx')
        const built = buildMuseumFromProfile(DEMO_PROFILE.profile)
        const labels = createMuseumSceneLabels(loc as 'en' | 'pl', (n: number) => n.toLocaleString(loc)).exhibitLabels
        const wanted = [/^exhibit\.object-stack\./, /^exhibit\.object-wall\.coffee\.total/, /^exhibit\.scale-room/, /^exhibit\.future-scenario\./]
        document.body.innerHTML = ''
        document.body.style.cssText = 'margin:0;background:#bbb;display:grid;grid-template-columns:repeat(4,400px);gap:12px;padding:12px'
        for (const [w, h] of [[512, 320], [256, 160]] as const) {
          for (const re of wanted) {
            const e = built.layout.exhibits.find((x: { id: string }) => re.test(x.id))
            if (!e) continue
            const c = document.createElement('canvas')
            c.width = w
            c.height = h
            c.style.cssText = 'width:400px;height:' + Math.round((400 * h) / w) + 'px;image-rendering:auto'
            drawPlaque(c.getContext('2d')!, labels(e), { width: w, height: h, lod: 'near' })
            document.body.appendChild(c)
          }
        }
      },
      [locale],
    )
    await page.waitForTimeout(600)
    await page.screenshot({ path: `docs/handoff/E3-20/plaques-${locale}-${tag}.png` })
  }
  expect(true).toBe(true)
})
