/**
 * E3-07 — przejście 21 punktów MVP ROADMAP §54 na żywej aplikacji.
 * Zrzuty → docs/reviews/E3-07/. Nie zmienia src/.
 */
import { expect, test, type Page } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const OUT = path.join(process.cwd(), 'docs', 'reviews', 'E3-07')
const RESULTS = path.join(OUT, 'checklist-results.json')

type PointResult = {
  id: number
  name: string
  status: 'OK' | 'FAIL' | 'PARTIAL'
  evidence: string
  note?: string
}

async function shot(page: Page, name: string) {
  const file = path.join(OUT, `${name}.png`)
  await page.screenshot({ path: file, fullPage: false })
  return `docs/reviews/E3-07/${name}.png`
}

async function enterMuseum(page: Page) {
  const enter = page.getByRole('button', { name: 'Enter Museum' })
  await expect(enter).toBeEnabled({ timeout: 20_000 })
  await enter.click()
  await page.waitForFunction(() => window.__museumAppDebug?.ready === true, null, { timeout: 60_000 })
  await page.waitForTimeout(500)
}

async function openMenu(page: Page) {
  if ((await page.getByTestId('museum-menu').count()) === 0) {
    await page.keyboard.press('Escape')
  }
  await expect(page.getByTestId('museum-menu')).toBeVisible({ timeout: 10_000 })
}

async function fillQuick(page: Page, name: string) {
  await page.getByRole('button', { name: 'Build My Museum' }).click()
  await page.locator('#museum-name').fill(name)
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('option', { name: '25–34' }).click()
  for (let step = 2; step <= 5; step++) {
    await page.getByRole('button', { name: 'Next' }).click()
  }
  const coffee = page.getByLabel(/Coffee/i)
  if (await coffee.count()) await coffee.check()
  const stepsHabit = page.getByLabel(/Steps/i)
  if (await stepsHabit.count()) await stepsHabit.check()
  for (let step = 6; step <= 8; step++) {
    await page.getByRole('button', { name: 'Next' }).click()
  }
  await page.getByRole('button', { name: 'Generate My Museum' }).click()
  await expect(page.getByRole('heading', { name: 'Building your museum' })).toBeVisible()
}

const ROOM_KINDS = ['atrium', 'time', 'habits', 'digital', 'future', 'scale'] as const

test.describe.configure({ mode: 'serial' })

test('E3-07 desktop 1600×900 — MVP checklist walkthrough', async ({ page, context }) => {
  test.setTimeout(360_000)
  fs.mkdirSync(OUT, { recursive: true })
  await page.setViewportSize({ width: 1600, height: 900 })
  const results: PointResult[] = []
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => {
    if (m.type() === 'error') errors.push(m.text())
  })

  // ——— #1 Landing + #18 PL/EN ———
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'What if your entire life was a museum?' })).toBeVisible()
  const hasPreview =
    (await page.getByTestId('landing-preview-live').count()) +
      (await page.getByTestId('landing-preview-fallback').count()) >
    0
  const landingShot = await shot(page, '01-landing-desktop')
  await page.getByRole('button', { name: 'PL', exact: true }).first().click()
  await expect(page.getByRole('heading', { name: 'A gdyby całe Twoje życie było muzeum?' })).toBeVisible()
  const plShot = await shot(page, '18-landing-pl')
  await page.getByRole('button', { name: 'EN', exact: true }).first().click()
  results.push({
    id: 1,
    name: 'Landing (§7)',
    status: hasPreview ? 'OK' : 'PARTIAL',
    evidence: landingShot,
    note: hasPreview ? 'Hero + privacy + preview' : 'Brak testid preview',
  })
  results.push({ id: 18, name: 'PL + EN (§48)', status: 'OK', evidence: plShot })

  // ——— #2 Demo + rooms #4–10 + #13 map ———
  await page.getByRole('button', { name: 'Explore a Demo Museum' }).click()
  await enterMuseum(page)
  await expect(page.getByTestId('hud-room-label')).toHaveText('Atrium')
  const demoShot = await shot(page, '02-demo-atrium')
  const demoTris = await page.evaluate(() => window.__museumAppDebug!.stats().triangles)
  results.push({
    id: 2,
    name: 'Demo Museum',
    status: demoTris > 0 ? 'OK' : 'FAIL',
    evidence: demoShot,
    note: `triangles=${demoTris}`,
  })

  await openMenu(page)
  await page.getByTestId('menu-catalog-btn').click()
  await expect(page.getByTestId('catalog-atrium-overview')).toBeVisible({ timeout: 10_000 })
  const atriumCatalogShot = await shot(page, '05-atrium-catalog')
  await page.getByRole('button', { name: /Back to 3D|Back|Wróć|Open 3D|Otwórz 3D/i }).first().click()
  await expect(page.getByTestId('museum-hud')).toBeVisible({ timeout: 15_000 })

  await page.keyboard.press('m')
  await expect(page.getByTestId('museum-map')).toBeVisible()
  for (const kind of ROOM_KINDS) {
    await expect(page.getByTestId(`map-room-${kind}`)).toBeVisible()
  }
  const mapShot = await shot(page, '13-map-six-rooms')
  const roomShots: string[] = []
  let roomsOk = true
  const roomLabels: Record<(typeof ROOM_KINDS)[number], RegExp> = {
    atrium: /^Atrium$/i,
    time: /Hall of Time|Sala Czasu/i,
    habits: /Hall of Habits|Sala Nawyk/i,
    digital: /Digital|Cyfrowa/i,
    future: /Future|Przyszło/i,
    scale: /Scale/i,
  }
  for (const kind of ROOM_KINDS) {
    if (kind === 'atrium') continue
    if ((await page.getByTestId('museum-map').count()) === 0) {
      await page.keyboard.press('m')
      await expect(page.getByTestId('museum-map')).toBeVisible()
    }
    await page.getByTestId(`map-room-${kind}`).click()
    try {
      await expect(page.getByTestId('hud-room-label')).toHaveText(roomLabels[kind], { timeout: 10_000 })
    } catch {
      roomsOk = false
    }
    roomShots.push(await shot(page, `room-${kind}`))
  }
  if ((await page.getByTestId('museum-map').count()) === 0) await page.keyboard.press('m')
  await page.getByTestId('map-room-atrium').click()

  const exhibitMeta = await page.evaluate(() => {
    const dbg = window.__museumAppDebug!
    return { ids: dbg.exhibitIds, rooms: dbg.rooms.map(r => r.kind), seed: dbg.layoutSeed }
  })
  const typeCount = await page.evaluate(() => {
    const ids = window.__museumAppDebug!.exhibitIds
    const types = new Set<string>()
    for (const id of ids) {
      const m = id.match(
        /(object-wall|object-stack|monumental-counter|sculpture|life-timeline|wall-of-days|week-168|hourglass|activity-clocks|screen-wall|hours-corridor|cinema|spatial-chart|future-scenario|scale-installation|physical-comparison|interactive-kiosk)/,
      )
      if (m?.[1]) types.add(m[1])
      else {
        const head = id.split(/[.:]/)[0]
        if (head) types.add(head)
      }
    }
    return { count: types.size, types: [...types].sort(), sampleIds: ids.slice(0, 50) }
  })

  results.push({
    id: 4,
    name: 'Generator układu',
    status: exhibitMeta.rooms.length >= 6 ? 'OK' : 'FAIL',
    evidence: mapShot,
    note: `rooms=${exhibitMeta.rooms.join(',')}`,
  })
  results.push({
    id: 5,
    name: 'Atrium (§15)',
    status: 'OK',
    evidence: atriumCatalogShot,
    note: 'Katalog atrium overview',
  })
  results.push({
    id: 6,
    name: 'Sala Czasu (§16)',
    status: roomsOk && exhibitMeta.rooms.includes('time') ? 'OK' : 'FAIL',
    evidence: roomShots.find(s => s.includes('time')) ?? mapShot,
  })
  results.push({
    id: 7,
    name: 'Sala Nawyków (§18)',
    status: roomsOk && exhibitMeta.rooms.includes('habits') ? 'OK' : 'FAIL',
    evidence: roomShots.find(s => s.includes('habits')) ?? mapShot,
  })
  results.push({
    id: 8,
    name: 'Sala Cyfrowa (§19)',
    status: roomsOk && exhibitMeta.rooms.includes('digital') ? 'OK' : 'FAIL',
    evidence: roomShots.find(s => s.includes('digital')) ?? mapShot,
  })
  results.push({
    id: 9,
    name: 'Sala Przyszłości (§27)',
    status: roomsOk && exhibitMeta.rooms.includes('future') ? 'OK' : 'FAIL',
    evidence: roomShots.find(s => s.includes('future')) ?? mapShot,
  })
  results.push({
    id: 10,
    name: 'The Scale Room (§28)',
    status: roomsOk && exhibitMeta.rooms.includes('scale') ? 'OK' : 'FAIL',
    evidence: roomShots.find(s => s.includes('scale')) ?? mapShot,
  })
  results.push({
    id: 13,
    name: 'Mapa (§14)',
    status: roomsOk ? 'OK' : 'PARTIAL',
    evidence: mapShot,
  })
  results.push({
    id: 11,
    name: '≥15 typów eksponatów (§29)',
    status: typeCount.count >= 15 ? 'OK' : typeCount.count >= 10 ? 'PARTIAL' : 'FAIL',
    evidence: `ids=${exhibitMeta.ids.length}; distinct≈${typeCount.count}`,
    note: typeCount.types.join(', '),
  })

  // F-18 probe in Future via inspect of matching exhibit id
  if ((await page.getByTestId('museum-map').count()) === 0) await page.keyboard.press('m')
  await page.getByTestId('map-room-future').click()
  const futureId = await page.evaluate(() => {
    const ids = window.__museumAppDebug!.exhibitIds
    return ids.find(id => /steps.*future|future.*steps|future-10y/i.test(id)) ?? ids.find(id => /future/i.test(id)) ?? null
  })
  let f18Raw = false
  let f18Text = ''
  if (futureId) {
    await page.evaluate(id => window.__museumAppDebug!.inspect(id!), futureId)
    const dialog = page.getByRole('dialog')
    if (await dialog.count()) {
      f18Text = await dialog.innerText()
      f18Raw = /steps\.future-10y/.test(f18Text) || f18Text.includes(futureId)
      await shot(page, 'f18-future-panel')
      await page.keyboard.press('Escape')
    }
  }
  const hudText = await page.getByTestId('museum-hud').innerText()
  if (/steps\.future-10y/.test(hudText)) f18Raw = true
  await shot(page, 'f18-future-hud')

  // #16 Photo
  await page.keyboard.press('f')
  await expect(page.getByTestId('photo-mode')).toBeVisible({ timeout: 10_000 })
  const photoShot = await shot(page, '16-photo-mode')
  const aspectCount = await page.locator('[data-testid^="photo-aspect-"]').count()
  await page.getByTestId('photo-exit-btn').click()
  results.push({
    id: 16,
    name: 'Eksport zdjęcia (§35)',
    status: aspectCount >= 3 ? 'OK' : 'PARTIAL',
    evidence: photoShot,
    note: `aspect=${aspectCount}`,
  })

  // #19 + #20
  await openMenu(page)
  await page.getByTestId('settings-quality-low').click()
  await page.getByTestId('settings-quality-high').click()
  const qualityShot = await shot(page, '19-quality-presets')
  results.push({ id: 19, name: 'Jakość grafiki (§46)', status: 'OK', evidence: qualityShot })
  await page.getByTestId('settings-reduced-motion').click()
  await page.getByTestId('menu-catalog-btn').click()
  await expect(page.getByTestId('catalog-atrium-overview')).toBeVisible({ timeout: 10_000 })
  const catalogShot = await shot(page, '20-text-catalog')
  await page.getByRole('button', { name: /Back to 3D|Back|Wróć|Open 3D|Otwórz 3D/i }).first().click()
  results.push({
    id: 20,
    name: 'Dostępność minimum (§47)',
    status: 'OK',
    evidence: catalogShot,
    note: 'Katalog + reducedMotion',
  })

  // Exit demo → private Quick for share/save/edit (#3 #14 #15 #17)
  await openMenu(page)
  await page.getByTestId('menu-exit-btn').click()
  await expect(page.getByRole('button', { name: 'Build My Museum' })).toBeVisible({ timeout: 15_000 })

  await fillQuick(page, 'E3-07 Review Museum')
  await enterMuseum(page)
  const privateSeed = await page.evaluate(() => window.__museumAppDebug!.layoutSeed)
  const quickShot = await shot(page, '03-quick-private')
  results.push({
    id: 3,
    name: 'Quick onboarding (§8)',
    status: 'OK',
    evidence: quickShot,
    note: `seed=${privateSeed}`,
  })
  results.push({
    id: 12,
    name: 'Sterowanie desktop + mobile (§14)',
    status: 'PARTIAL',
    evidence: quickShot,
    note: 'Desktop HUD; mobile w teście osobnym',
  })

  // #17 Share (private snapshot has canShare)
  await openMenu(page)
  await expect(page.getByTestId('menu-share-btn')).toBeVisible({ timeout: 10_000 })
  await page.getByTestId('menu-share-btn').click()
  await expect(page.getByTestId('share-dialog')).toBeVisible()
  await expect(page.getByTestId('share-d014-warning')).toBeVisible()
  const d014Shot = await shot(page, '17-share-d014')
  if (await page.getByTestId('share-room-habits').count()) {
    await page.getByTestId('share-room-habits').check()
  }
  const coffeeStat = page.getByTestId('share-stat-coffee.total')
  if (await coffeeStat.count()) await coffeeStat.check()
  await page.getByTestId('share-copy-btn').click()
  const shareUrl = await page.getByTestId('share-generated-url').inputValue()
  expect(shareUrl).toContain('#m=0.2.')
  await page.keyboard.press('Escape')

  const guest = await context.newPage()
  guest.on('pageerror', e => errors.push(`guest:${e.message}`))
  await guest.setViewportSize({ width: 1600, height: 900 })
  await guest.goto(shareUrl)
  await expect(guest.getByTestId('hud-guest-badge')).toBeVisible({ timeout: 45_000 })
  const guestShot = await shot(guest, '17-guest-museum')
  await guest.keyboard.press('Escape')
  await expect(guest.getByTestId('menu-guest-notice')).toBeVisible()
  await guest.close()
  results.push({
    id: 17,
    name: 'Udostępnianie (§39) + D-014',
    status: 'OK',
    evidence: `${d014Shot}; ${guestShot}`,
    note: shareUrl.slice(0, 72) + '…',
  })

  // #14 persistence
  await page.reload()
  await expect(page.getByTestId('saved-museums-list')).toContainText('E3-07 Review Museum', {
    timeout: 15_000,
  })
  const savedShot = await shot(page, '14-saved-museums')
  await page.getByRole('button', { name: 'Open' }).first().click()
  await expect(page.getByTestId('museum-hud')).toBeVisible({ timeout: 45_000 })
  await page.waitForFunction(() => window.__museumAppDebug?.ready === true, null, { timeout: 60_000 })
  const seedAfterReload = await page.evaluate(() => window.__museumAppDebug!.layoutSeed)
  results.push({
    id: 14,
    name: 'Lokalny zapis (§40)',
    status: seedAfterReload === privateSeed ? 'OK' : 'FAIL',
    evidence: savedShot,
    note: `seed ${privateSeed}→${seedAfterReload}`,
  })

  // #15 edit preserves seed
  await openMenu(page)
  await page.getByTestId('menu-edit-btn').click()
  await expect(page.locator('#museum-name')).toBeVisible({ timeout: 15_000 })
  await page.locator('#museum-name').fill('E3-07 Review Museum Edited')
  for (let i = 0; i < 14; i++) {
    const gen = page.getByRole('button', { name: 'Generate My Museum' })
    if (await gen.isVisible().catch(() => false)) {
      await gen.click()
      break
    }
    const next = page.getByRole('button', { name: 'Next' })
    if (await next.isVisible().catch(() => false)) await next.click()
    else break
  }
  await enterMuseum(page)
  const seedAfterEdit = await page.evaluate(() => window.__museumAppDebug!.layoutSeed)
  const editShot = await shot(page, '15-edit-seed')
  results.push({
    id: 15,
    name: 'Edycja danych (seed)',
    status: seedAfterEdit === privateSeed ? 'OK' : 'FAIL',
    evidence: editShot,
    note: `seed ${privateSeed}→${seedAfterEdit}`,
  })

  // Security UI: bad hash
  await page.goto('/#m=0.1.corrupted_fragment!!!')
  await expect(page.getByTestId('hash-error-banner')).toBeVisible()
  const hashErrShot = await shot(page, 'security-hash-error')

  results.push({
    id: 21,
    name: 'Statyczny deployment',
    status: 'PARTIAL',
    evidence: 'npm run build (osobna komenda)',
    note: 'Bez publikacji',
  })

  for (let id = 1; id <= 21; id++) {
    if (!results.some(r => r.id === id)) {
      results.push({ id, name: `missing-${id}`, status: 'FAIL', evidence: 'not visited' })
    }
  }
  results.sort((a, b) => a.id - b.id)
  fs.writeFileSync(RESULTS, JSON.stringify(results, null, 2))
  fs.writeFileSync(
    path.join(OUT, 'observations.json'),
    JSON.stringify(
      {
        f18RawKey: f18Raw,
        f18FutureId: futureId,
        f18PanelSnippet: f18Text.slice(0, 500),
        f18HudSnippet: hudText.slice(0, 400),
        typeCount,
        hashErrShot,
        helpMentionsPforPhoto: /P Photo|· P ·/i.test(hudText),
        pageErrors: errors.slice(0, 40),
      },
      null,
      2,
    ),
  )

  expect(exhibitMeta.rooms).toEqual(expect.arrayContaining([...ROOM_KINDS]))
})

test('E3-07 mobile 390×844 + reducedMotion', async ({ page }) => {
  test.setTimeout(150_000)
  fs.mkdirSync(OUT, { recursive: true })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })

  await page.goto('/')
  await shot(page, 'mobile-01-landing')
  await page.getByRole('button', { name: 'Explore a Demo Museum' }).click()
  await enterMuseum(page)
  await shot(page, 'mobile-02-museum')

  const hasMobile = (await page.getByTestId('mobile-controls').count()) > 0
  if (hasMobile) {
    await page.getByTestId('mobile-map-button').tap()
  } else {
    await page.getByTestId('hud-map-btn').click()
  }
  await expect(page.getByTestId('museum-map')).toBeVisible()
  for (const kind of ROOM_KINDS) {
    await expect(page.getByTestId(`map-room-${kind}`)).toBeVisible()
  }
  await page.getByTestId('map-room-habits').click()
  await shot(page, 'mobile-03-habits-reduced')
  fs.writeFileSync(
    path.join(OUT, 'mobile-notes.json'),
    JSON.stringify({ hasMobile, reducedMotion: true, viewport: '390x844' }, null, 2),
  )

  // Patch desktop result #12 if file exists
  if (fs.existsSync(RESULTS)) {
    const rows = JSON.parse(fs.readFileSync(RESULTS, 'utf8')) as PointResult[]
    const row = rows.find(r => r.id === 12)
    if (row) {
      row.status = 'OK'
      row.note = `Desktop + mobile map; mobileControls=${hasMobile}`
      row.evidence = `${row.evidence}; docs/reviews/E3-07/mobile-03-habits-reduced.png`
      fs.writeFileSync(RESULTS, JSON.stringify(rows, null, 2))
    }
  }
})
