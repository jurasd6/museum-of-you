import { describe, expect, it } from 'vitest'
import { SCALE_INSTALLATION_TRIS } from '../../../rendering/budgets'
import { QUALITY_PRESETS } from '../../../rendering/quality'
import { MATERIAL_SPECS } from '../../materials/palette'
import { getObjectModel, objectModelTris } from './objects'
import { scaleRoomLayout } from './scale-layout'
import type { Exhibit } from '../../../core/schema'

const LODS = ['low', 'medium', 'high'] as const

describe('E3-12 modele Scale: kształt, materiał, budżet', () => {
  it('step i page są dwubarwne (vertexColors) i mieszczą się w capie Scale ×maxInstances', () => {
    for (const id of ['step', 'page']) {
      for (const lod of LODS) {
        const m = getObjectModel(id, lod)
        expect(m.geometry.getAttribute('color'), `${id}/${lod}`).toBeDefined()
        expect(MATERIAL_SPECS[m.material]).toMatchObject({ vertexColors: true })
        const cap = Math.floor(SCALE_INSTALLATION_TRIS[lod] / QUALITY_PRESETS[lod].maxInstances)
        expect(objectModelTris(id, lod), `${id}/${lod}`).toBeLessThanOrEqual(cap)
      }
      expect(objectModelTris(id, 'high')).toBeGreaterThan(objectModelTris(id, 'low'))
    }
  })

  it('krok to jasny odlew z ciemnym śladem (kontrast), nie ciemna płaska bryła', () => {
    const g = getObjectModel('step', 'high').geometry
    const c = g.getAttribute('color')
    let light = 0
    let dark = 0
    for (let i = 0; i < c.count; i++) {
      const l = (c.getX(i) + c.getY(i) + c.getZ(i)) / 3
      if (l > 0.6) light++
      else if (l < 0.1) dark++
    }
    expect(light).toBeGreaterThan(0)
    expect(dark).toBeGreaterThan(0)
    g.computeBoundingBox()
    expect(g.boundingBox!.max.z - g.boundingBox!.min.z).toBeGreaterThanOrEqual(0.015) // głębia odlewu
  })
})

describe('E3-12 Scale: przedmioty dopasowane do siatki półek', () => {
  const exhibit = (activity: string, statId: string, value: number, unit = 'count'): Exhibit => ({
    id: 'scale', roomId: 'scale', type: 'scale-room', title: 'Scale', position: [0, 0, 0], yaw: 0,
    size: [12, 6.8, 4], geometry: 'cup',
    statistic: { id: statId, value, unit, inputs: [] },
    params: { type: 'scale-room', candidates: [{ activity, statistic: { id: statId, value, unit, inputs: [] }, scaleStory: [] }] },
  }) as unknown as Exhibit

  it.each([
    ['steps', 'steps.total', 70_128_000],
    ['reading-pages', 'reading-pages.total', 160_710],
    ['coffee', 'coffee.total', 30_000],
    ['water', 'water.total', 4_000],
  ])('%s: ilość bez zmian, przedmiot w komórce i na półce', (activity, statId, value) => {
    for (const low of [true, false]) {
      const l = scaleRoomLayout(exhibit(activity, statId, value), low)
      const model = getObjectModel(l.geometry, low ? 'low' : 'high')
      // Wysokość przedmiotu ≤ odstęp półek (brak nachodzenia jak w E3-07 „steps”).
      const shelfYs = [...new Set(l.shelves.map(s => s.y))].sort((a, b) => a - b)
      if (shelfYs.length > 1) expect(model.height * l.itemScale).toBeLessThan(shelfYs[1]! - shelfYs[0]!)
      expect(l.itemScale).toBeGreaterThan(0)
      expect(l.itemScale).toBeLessThanOrEqual(3)
      expect(l.positions.length).toBe(l.count * 3)
      for (let i = 0; i < l.count; i++) expect(Math.abs(l.positions[3 * i]!)).toBeLessThanOrEqual(l.frame.width / 2)
    }
  })
})
