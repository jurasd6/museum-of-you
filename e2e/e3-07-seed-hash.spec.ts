import { expect, test } from "@playwright/test"
import fs from "node:fs"
import path from "node:path"
const OUT = path.join(process.cwd(), "docs", "reviews", "E3-07")
test("seed + hash banner + exhibit types", async ({ page }) => {
  test.setTimeout(180000)
  fs.mkdirSync(OUT, { recursive: true })
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto("/#m=0.1.corrupted_fragment!!!")
  await expect(page.getByTestId("hash-error-banner")).toBeVisible()
  await page.screenshot({ path: path.join(OUT, "security-hash-error.png") })
  await page.getByTestId("hash-error-dismiss-btn").click()

  await page.getByRole("button", { name: "Explore a Demo Museum" }).click()
  const enter = page.getByRole("button", { name: "Enter Museum" })
  await expect(enter).toBeEnabled({ timeout: 20000 })
  await enter.click()
  await page.waitForFunction(() => window.__museumAppDebug?.ready === true, null, { timeout: 60000 })
  const meta = await page.evaluate(() => {
    const ids = window.__museumAppDebug!.exhibitIds
    const types = new Set(ids.map(id => id.split(/[.:]/)[0]!))
    return { n: ids.length, types: [...types].sort(), rooms: window.__museumAppDebug!.rooms.map(r => r.kind) }
  })
  // Probe F-18: inspect all future ids titles via HUD nearest by teleports — use inspect dialog titles
  const futureIds = await page.evaluate(() => window.__museumAppDebug!.exhibitIds.filter(id => /future|steps/i.test(id)))
  const titles: string[] = []
  for (const id of futureIds.slice(0, 12)) {
    await page.evaluate(i => window.__museumAppDebug!.inspect(i), id)
    const dlg = page.getByRole("dialog")
    if (await dlg.count()) {
      const h = await dlg.locator("h2,h1,[data-testid*=title]").first().textContent().catch(() => null)
      titles.push(`${id} => ${h ?? (await dlg.innerText()).slice(0,80)}`)
      await page.keyboard.press("Escape")
    }
  }
  fs.writeFileSync(path.join(OUT, "exhibit-meta.json"), JSON.stringify({ meta, futureTitles: titles }, null, 2))

  // Seed preserve quick
  await page.keyboard.press("Escape")
  if (await page.getByTestId("museum-menu").count()) await page.getByTestId("menu-exit-btn").click()
  else await page.goto("/")
  await page.getByRole("button", { name: "Build My Museum" }).click()
  await page.locator("#museum-name").fill("Seed Check Gallery")
  await page.getByRole("button", { name: "Next" }).click()
  await page.getByRole("option", { name: "25–34" }).click()
  for (let s=2;s<=8;s++) await page.getByRole("button", { name: "Next" }).click()
  await page.getByRole("button", { name: "Generate My Museum" }).click()
  await expect(enter).toBeEnabled({ timeout: 20000 })
  await enter.click()
  await page.waitForFunction(() => window.__museumAppDebug?.ready === true, null, { timeout: 60000 })
  const seed1 = await page.evaluate(() => window.__museumAppDebug!.layoutSeed)
  await page.reload()
  await page.getByRole("button", { name: "Open" }).first().click()
  await page.waitForFunction(() => window.__museumAppDebug?.ready === true, null, { timeout: 60000 })
  const seed2 = await page.evaluate(() => window.__museumAppDebug!.layoutSeed)
  await page.keyboard.press("Escape")
  await page.getByTestId("menu-edit-btn").click()
  await page.locator("#museum-name").fill("Seed Check Gallery 2")
  for (let i=0;i<14;i++) {
    const gen = page.getByRole("button", { name: "Generate My Museum" })
    if (await gen.isVisible().catch(()=>false)) { await gen.click(); break }
    const next = page.getByRole("button", { name: "Next" })
    if (await next.isVisible().catch(()=>false)) await next.click(); else break
  }
  await expect(enter).toBeEnabled({ timeout: 20000 })
  await enter.click()
  await page.waitForFunction(() => window.__museumAppDebug?.ready === true, null, { timeout: 60000 })
  const seed3 = await page.evaluate(() => window.__museumAppDebug!.layoutSeed)
  fs.writeFileSync(path.join(OUT, "part2-results.json"), JSON.stringify({ seed1, seed2, seed3, ok: seed1===seed2 && seed1===seed3 }, null, 2))
  expect(seed2).toBe(seed1)
  expect(seed3).toBe(seed1)
})
