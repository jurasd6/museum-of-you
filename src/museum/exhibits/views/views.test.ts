import { describe, expect, it } from 'vitest'
import type { Exhibit, Statistic } from '../../../core/schema'
import { WALL_THICKNESS, getModuleTemplate } from '../../architecture'
import { exhibitDefinitions, exhibitFitsRoom, objectKindFor, objectWallScale, representedCount } from '../definitions'
import { GENERATOR_EXHIBIT_TYPES, getExhibitView } from './index'
import { getObjectModel, objectGeometryIds } from './objects'
import { REMAINDER_INDIVIDUAL_MAX, WALL_PADDING, fitScale, objectWallLayout } from './wall-layout'
import { signStep, timelineLayout } from './timeline-layout'

const stat = (id: string, value: number, unit: Statistic['unit'] = 'count'): Statistic => ({
  schemaVersion: 1, id, value, unit, kind: 'estimate', method: 'test-method', source: 'test', inputs: [],
})

/** Eksponat zbudowany przez prawdziwą definicję (measure), jak zrobi to generator. */
function made(type: string, statistic: Statistic): Exhibit {
  const definition = exhibitDefinitions.find(d => d.type === type)!
  const m = definition.measure(statistic)
  return {
    schemaVersion: 1, id: `${type}-${statistic.id}`, type, roomId: 'r', title: 't', description: 'd', statistic,
    confidence: 'estimated', geometry: type === 'object-wall' ? objectKindFor(statistic.id).geometry : type, position: [0, 0, 0], yaw: 0, size: m.size,
    space: { footprint: { x: 0, z: 0, width: m.size[0], depth: m.size[2] }, clearance: m.clearance, mount: m.mount },
    interaction: 'inspect', animation: 'still', privacy: 'private', ...(m.scale && { scale: m.scale }),
  }
}

describe('rejestr widoków ↔ definicje', () => {
  it('definicje slice v1 i wszystkie typy generatora MVP mają pełne widoki (E2-09)', () => {
    for (const definition of exhibitDefinitions) {
      expect(typeof getExhibitView(definition.type)).toBe('function')
    }
    for (const type of GENERATOR_EXHIBIT_TYPES) {
      expect(typeof getExhibitView(type)).toBe('function')
      expect(getExhibitView(type)?.name).not.toBe('PlaceholderExhibitView')
    }
  })
  it('nieznany typ → brak widoku (zostaje w katalogu tekstowym), także dla nazw z prototypu', () => {
    expect(getExhibitView('nope')).toBeUndefined()
    expect(getExhibitView('toString')).toBeUndefined()
  })
  it('każda geometria z definicji object-wall ma model proceduralny', () => {
    for (const id of ['cup', 'teacup', 'glass', 'page', 'step', 'pizza', 'kilometre']) {
      expect(objectGeometryIds).toContain(id)
    }
    for (const id of objectGeometryIds) {
      const model = getObjectModel(id)
      expect(model.geometry.getAttribute('position').count).toBeGreaterThan(0)
      expect(model.height).toBeGreaterThan(0)
      expect(model.geometry.getAttribute('position').count).toBeLessThan(2000)
    }
    expect(getObjectModel('nieznana')).toBe(getObjectModel('token'))
    expect(getObjectModel('token').material).toBe('concrete')
    expect(getObjectModel('nieznana')).not.toBe(getObjectModel('cup'))
  })

  it('E2-11-meshes: pizza i kilometre/km — merge BufferGeometry, nie cup', () => {
    const pizzaModel = getObjectModel('pizza')
    const kmModel = getObjectModel('kilometre')
    expect(pizzaModel).not.toBe(getObjectModel('cup'))
    expect(kmModel).not.toBe(getObjectModel('cup'))
    expect(pizzaModel.material).toBe('tea')
    expect(kmModel.material).toBe('brass')
    expect(pizzaModel.height).toBeGreaterThan(0.05)
    expect(kmModel.height).toBeGreaterThan(0.05)
    expect(getObjectModel('km')).toBe(kmModel)
  })
})

describe('układ ściany przedmiotów', () => {
  const kinds: [string, string][] = [
    ['coffee.total', 'cup'], ['tea.total', 'teacup'], ['water.total', 'glass'], ['pizza.total', 'pizza'],
    ['reading-pages.total', 'page'], ['steps.total', 'step'], ['km.total', 'kilometre'],
  ]
  const counts = [0, 1, 16, 17, 2000, 2001, 10_037, 20_001, 1_000_000, 70_000_000]
  for (const [id, geometry] of kinds) {
    it.each(counts)(`${id}: ${geometry}, liczba %i — niezmiennik, granice panelu, brak nakładania`, count => {
      const exhibit = made('object-wall', stat(id, count, id.startsWith('km.') ? 'km' : 'count'))
      const layout = objectWallLayout(exhibit)
      const { scale } = layout
      const [w, h] = exhibit.size
      expect(layout.geometry).toBe(geometry)
      expect(scale.fullModels * scale.unitsPerModel + scale.remainder).toBe(representedCount(count))
      expect(layout.main.length).toBe(scale.fullModels * 2)
      for (let i = 0; i < scale.fullModels; i++) {
        const x = layout.main[2 * i]!, y = layout.main[2 * i + 1]!
        expect(x).toBeGreaterThan(-w / 2)
        expect(x).toBeLessThan(w / 2)
        expect(y).toBeGreaterThanOrEqual(WALL_PADDING - 1e-9)
        expect(y).toBeLessThan(h)
      }
      if (scale.remainder === 0) expect(layout.remainderMode).toBe('none')
      else if (scale.remainder <= REMAINDER_INDIVIDUAL_MAX) {
        expect(layout.remainderMode).toBe('individual')
        expect(layout.remainder.length).toBe(scale.remainder * 2) // każda sztuka reszty osobno
        expect(layout.remainderScale).toBeGreaterThan(0)
        expect(layout.remainderScale).toBeLessThanOrEqual(1)
      } else {
        expect(layout.remainderMode).toBe('partial')
        expect(layout.remainder.length).toBe(2)
        expect(layout.remainderScale).toBeCloseTo(Math.cbrt(scale.remainder / scale.unitsPerModel))
      }
    })
  }

  it('10 037 sztuk: grupy po 10 + reszta 7 osobno; z jawną grupą 100: 100 modeli + reszta 37 (ARCHITECTURE §5)', () => {
    const e = made('object-wall', stat('coffee.total', 10_037))
    const layout = objectWallLayout(e)
    expect(layout.scale).toMatchObject({ mode: 'groups', unitsPerModel: 10, fullModels: 1003, remainder: 7 })
    expect(layout.remainder.length).toBe(14)
    const explicit = objectWallLayout({ ...e, scale: objectWallScale(10_037, 100) })
    expect(explicit.scale).toMatchObject({ unitsPerModel: 100, fullModels: 100, remainder: 37 })
    expect(explicit.main.length).toBe(200)
    expect(explicit.remainder.length).toBe(74)
  })

  it('modele nie nakładają się w siatce głównej (rozstaw ≥ moduł · skala)', () => {
    const e = made('object-wall', stat('coffee.total', 1500))
    const layout = objectWallLayout(e)
    const [pw, ph] = layout.kind.pitch
    const seen = new Set<string>()
    for (let i = 0; i < layout.scale.fullModels; i++) {
      const key = `${layout.main[2 * i]!.toFixed(4)}:${layout.main[2 * i + 1]!.toFixed(4)}`
      expect(seen.has(key)).toBe(false)
      seen.add(key)
    }
    const xs = [...new Set([...Array(layout.scale.fullModels).keys()].map(i => layout.main[2 * i]!.toFixed(4)))].map(Number).sort((a, b) => a - b)
    for (let i = 1; i < xs.length; i++) expect(xs[i]! - xs[i - 1]!).toBeGreaterThanOrEqual(pw * layout.mainScale - 1e-3)
    expect(layout.mainScale).toBeLessThanOrEqual(1)
    expect(ph).toBeGreaterThan(0)
  })

  it('półki tylko dla modeli stojących (kubki, szklanki), nie dla kartek i kroków', () => {
    expect(objectWallLayout(made('object-wall', stat('coffee.total', 100))).shelves.length).toBeGreaterThan(0)
    expect(objectWallLayout(made('object-wall', stat('reading-pages.total', 100))).shelves.length).toBe(0)
    expect(objectWallLayout(made('object-wall', stat('steps.total', 100))).shelves.length).toBe(0)
  })

  it('geometria z layoutu ma pierwszeństwo przed statystyką; bez `scale` skala jak w generatorze', () => {
    const e = made('object-wall', stat('coffee.total', 500))
    expect(objectWallLayout({ ...e, geometry: 'glass' }).geometry).toBe('glass')
    const { scale: _scale, ...rest } = e
    void _scale
    expect(objectWallLayout(rest as Exhibit).scale).toEqual(objectWallScale(500))
  })

  it('fitScale: im więcej sztuk, tym mniejsza skala; zawsze się mieści', () => {
    expect(fitScale(10, 1, 2.6, [0.1, 0.12])).toBe(1)
    const s = fitScale(900, 1, 2.6, [0.1, 0.12])
    expect(s).toBeLessThan(1)
    expect(Math.floor(1 / (0.1 * s)) * Math.floor(2.6 / (0.12 * s))).toBeGreaterThanOrEqual(900)
  })
})

describe('układ osi życia', () => {
  it('lata z dni, deski rok po roku, ostatni niepełny', () => {
    const e = made('life-timeline', stat('life.days', 34.5 * 365.25, 'day'))
    const layout = timelineLayout(e)
    expect(layout.years).toBeCloseTo(34.5)
    expect(layout.segments).toHaveLength(35)
    expect(layout.segments.filter(s => s.partial)).toHaveLength(1)
    expect(layout.segments[0]!.x0).toBeCloseTo(-layout.length / 2)
    expect(layout.segments.at(-1)!.x1).toBeCloseTo(layout.length / 2)
    for (let i = 1; i < layout.segments.length; i++) expect(layout.segments[i]!.x0).toBeCloseTo(layout.segments[i - 1]!.x1)
    expect(layout.signAges[0]).toBe(0)
    expect(layout.signAges.at(-1)).toBe(34)
    expect(layout.signX.length).toBe(layout.signAges.length)
  })
  it('pełna liczba lat nie ma niepełnego segmentu; krok znaków zależy od długości życia', () => {
    const e = made('life-timeline', stat('life.days', 10 * 365.25, 'day'))
    expect(timelineLayout(e).segments.some(s => s.partial)).toBe(false)
    expect(signStep(8)).toBe(1)
    expect(signStep(25)).toBe(5)
    expect(signStep(60)).toBe(10)
  })
  it('brak dni → pusta oś bez błędu', () => {
    const layout = timelineLayout(made('life-timeline', stat('life.days', 0, 'day')))
    expect(layout.segments).toHaveLength(0)
    expect(layout.signAges).toEqual([0])
  })
})

describe('instalacje mieszczą się w galerii standardowej', () => {
  const standard = getModuleTemplate('gallery-standard')!.footprint
  const interior = { width: standard.width - WALL_THICKNESS, depth: standard.depth - WALL_THICKNESS }
  it('widok używa size z measure — przejście ≥ 2,2 m', () => {
    for (const e of [made('object-wall', stat('coffee.total', 2000)), made('life-timeline', stat('life.days', 90 * 365.25, 'day')), made('monumental-counter', stat('sleep.hours', 100000, 'hour'))]) {
      const def = exhibitDefinitions.find(d => d.type === e.type)!
      expect(exhibitFitsRoom(def.measure(e.statistic), interior)).toBe(true)
    }
  })
})

describe('E2-09 layouty i Scale Reveal', () => {
  it('choreografia 9,5 s: start makro, finał panorama; reduced-motion skacze', async () => {
    const { sampleScaleReveal, SCALE_REVEAL_DURATION } = await import('./scale-reveal')
    const start = sampleScaleReveal(0)
    expect(start.position[1]).toBeCloseTo(1.18, 2)
    expect(start.fov).toBe(36)
    const end = sampleScaleReveal(SCALE_REVEAL_DURATION)
    expect(end.done).toBe(true)
    expect(end.position[2]).toBeGreaterThan(7)
    expect(end.fov).toBe(64)
    const reduced = sampleScaleReveal(1, { reducedMotion: true })
    expect(reduced.done).toBe(true)
    expect(reduced.fov).toBe(64)
  })

  it('object-stack ≤ 800 instancji; scale-room Low ≤ 1000; wybór nawyku zmienia layout', async () => {
    const { objectStackLayout } = await import('./stack-layout')
    const { scaleRoomLayout } = await import('./scale-layout')
    const { sampleScaleTransform, SCALE_TRANSFORM_TOTAL_MS } = await import('./scale-transform')
    const stack = objectStackLayout({
      ...made('object-wall', stat('coffee.total', 50_000)),
      type: 'object-stack',
      size: [2.4, 2.8, 2.4],
      params: { type: 'object-stack', arrangement: 'stack' },
      scale: objectWallScale(50_000),
    })
    expect(stack.fullModels).toBeLessThanOrEqual(800)
    expect(stack.positions.length).toBe(stack.fullModels * 3)
    const exhibit = {
      ...made('object-wall', stat('coffee.total', 500_000)),
      type: 'scale-room',
      size: [12, 6.8, 4] as [number, number, number],
      params: {
        type: 'scale-room' as const,
        candidates: [
          {
            activity: 'coffee', period: 'activity-total' as const, statistic: stat('coffee.total', 500_000),
            scaleStory: [stat('coffee.total', 500_000)], suggestedType: 'scale-room',
          },
          {
            activity: 'steps', period: 'activity-total' as const, statistic: stat('steps.total', 80_000),
            scaleStory: [stat('steps.total', 80_000)], suggestedType: 'scale-room',
          },
        ],
      },
    }
    const scale = scaleRoomLayout(exhibit, true, 0)
    expect(scale.count).toBeLessThanOrEqual(1000)
    expect(scale.heroZ).toBe(9.5)
    expect(scale.activity).toBe('coffee')
    expect(scale.geometry).toBe('cup')
    expect(scale.shelves.length).toBeGreaterThan(0)
    expect(scale.positions[2]).toBeCloseTo(scale.faceZ + scale.shelfDepth * 0.45, 5)
    // Jedna warstwa głębokości (ściana półek, nie matryca 3D).
    const zs = new Set<number>()
    for (let i = 0; i < scale.count; i++) zs.add(scale.positions[3 * i + 2]!)
    expect(zs.size).toBe(1)
    // F-15 / E3-03: steps nie dziedziczy geometry='cup' z eksponatu.
    const steps = scaleRoomLayout(exhibit, true, 1)
    expect(steps.activity).toBe('steps')
    expect(steps.geometry).toBe('step')
    expect(steps.geometry).not.toBe('cup')
    const mid = sampleScaleTransform(100)
    expect(mid.phase).toBe('out')
    expect(sampleScaleTransform(SCALE_TRANSFORM_TOTAL_MS).done).toBe(true)
    expect(sampleScaleTransform(0, true).done).toBe(true)
  })

  it('wall-of-days buduje kafelki z params.rows', async () => {
    const { daysTextureLayout, drawDays, DAYS_TODAY } = await import('./days-texture')
    const exhibit: Exhibit = {
      ...made('life-timeline', stat('life.days', 3650, 'day')),
      type: 'wall-of-days',
      size: [8.45, 2.8, 0.2],
      params: {
        type: 'wall-of-days',
        rows: [
          { startAge: 0, endAge: 1, firstCell: 0, cells: 365 },
          { startAge: 1, endAge: 2, firstCell: 365, cells: 365 },
        ],
        partialDay: 0.4,
      },
    }
    const layout = daysTextureLayout(exhibit, true)
    const rectangles: { color: string; width: number }[] = []
    const canvas = {
      fillStyle: '',
      fillRect(_x: number, _y: number, width: number) {
        rectangles.push({ color: this.fillStyle, width })
      },
    }
    drawDays(canvas as unknown as CanvasRenderingContext2D, exhibit, layout)
    expect(layout.cells).toBe(730)
    expect(rectangles).toHaveLength(732) // tło, pełne dni oraz ułamek następnego dnia
    expect(rectangles.at(-1)?.color).toBe(DAYS_TODAY)
    expect(rectangles.at(-1)?.width).toBeCloseTo(rectangles.at(-2)!.width * 0.4)
  })
})
