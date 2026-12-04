import { expect, it } from 'vitest'
import { GENERATOR_VERSION } from '../museum/generator/random'
import { fixture } from '../profiles/fixtures.test-data'
import { layoutFromConfig, configFromSharePackage } from '../app/persistence'
import {
  buildSharePackage,
  decodeShareFragment,
  encodeShareFragment,
  importShareFile,
  previewShare,
  shareChoices,
} from './index'

const base = 'https://museum.example/app'

function coffeePkg() {
  const snap = fixture()
  const stats = shareChoices(snap).filter(s => s.id === 'coffee.total')
  return buildSharePackage(snap, { rooms: ['atrium', 'habits'], statistics: stats, publicSeed: 18 })
}

it('R-02: #m=0.2 round-trip jest deterministyczny (ten sam layout 2×)', async () => {
  expect(GENERATOR_VERSION).toBe(2)
  const pkg = coffeePkg()
  const hash = await encodeShareFragment(pkg, base)
  expect(hash.startsWith('#m=0.2.')).toBe(true)
  const again = await decodeShareFragment(hash, base)
  expect(again).toEqual(previewShare(pkg))
  const a = layoutFromConfig(configFromSharePackage(again))
  const b = layoutFromConfig(configFromSharePackage(again))
  expect(JSON.stringify(a)).toBe(JSON.stringify(b))
  expect(a.generatorVersion).toBe(2)
  expect(a.seed).toBe(18)
})

it('R-02: share odrzuca injection pól spoza schematu i prywatny alias', async () => {
  const pkg = coffeePkg()
  const baseJson = JSON.stringify(pkg)
  await expect(
    importShareFile(baseJson.slice(0, -1) + ',"alias":"<img src=x onerror=alert(1)>"}'),
  ).rejects.toMatchObject({ code: 'invalid-schema' })
  await expect(importShareFile(baseJson.slice(0, -1) + ',"__proto__":{"polluted":true}}')).rejects.toMatchObject({
    code: 'invalid-schema',
  })
  const methodPoison = structuredClone(pkg)
  methodPoison.statistics.values[0]!.method = 'stat.method.rate-declared<script>'
  await expect(importShareFile(JSON.stringify(methodPoison))).rejects.toMatchObject({ code: 'invalid-schema' })
})

it('R-02: podgląd share nie zawiera HTML z nazwy prywatnej migawki', () => {
  const snap = fixture()
  expect(snap.name).toContain('<b>')
  const pkg = coffeePkg()
  const json = JSON.stringify(previewShare(pkg))
  expect(json).not.toContain('<b>')
  expect(json).not.toContain('private-alias')
  expect(json).not.toContain('localPhotoId')
})
