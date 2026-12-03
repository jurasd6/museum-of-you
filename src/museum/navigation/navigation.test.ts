import { describe, expect, it } from 'vitest'
import type { Exhibit } from '../../core/schema'
import { INTERACT_RANGE, distanceToRect, nearestExhibit, nearestPointOnRect, roomAt } from './index'

const exhibit = (id: string, x: number, z: number, w = 2, d = 1, interaction: Exhibit['interaction'] = 'inspect'): Exhibit => ({
  schemaVersion: 1, id, type: 'object-wall', roomId: 'habits', title: 't', description: 'd',
  statistic: { schemaVersion: 1, id: 'coffee.total', value: 1, unit: 'count', kind: 'estimate', method: 'm', source: 's', inputs: [] },
  confidence: 'estimated', geometry: 'cup', position: [x, 0, z], yaw: 0, size: [w, 1, d],
  space: { footprint: { x: x - w / 2, z: z - d / 2, width: w, depth: d }, clearance: 2.2, mount: 'wall' },
  interaction, animation: 'still', privacy: 'private',
})

describe('geometria punktu i prostokąta', () => {
  const r = { x: 0, z: 0, width: 4, depth: 2 }
  it('najbliższy punkt i odległość', () => {
    expect(nearestPointOnRect(r, 2, 5)).toEqual([2, 2])
    expect(nearestPointOnRect(r, -3, -1)).toEqual([0, 0])
    expect(distanceToRect(r, 2, 5)).toBe(3)
    expect(distanceToRect(r, 1, 1)).toBe(0)
  })
})

describe('najbliższy eksponat w zasięgu i polu widzenia', () => {
  const wall = exhibit('wall', 10, 0)
  it('widzi eksponat na wprost w zasięgu', () => {
    expect(nearestExhibit([wall], { x: 10, z: 2.5, yaw: 0 })?.id).toBe('wall') // patrzy na północ, eksponat na północy
  })
  it('nie widzi poza zasięgiem', () => {
    expect(nearestExhibit([wall], { x: 10, z: 0.5 + INTERACT_RANGE + 0.5, yaw: 0 })).toBeUndefined()
    expect(nearestExhibit([wall], { x: 10, z: 0.5 + INTERACT_RANGE - 0.1, yaw: 0 })?.id).toBe('wall')
  })
  it('nie widzi, gdy patrzy w drugą stronę albo bokiem', () => {
    expect(nearestExhibit([wall], { x: 10, z: 2.5, yaw: Math.PI })).toBeUndefined()
    expect(nearestExhibit([wall], { x: 10, z: 2.5, yaw: Math.PI / 2 })).toBeUndefined() // patrzy na zachód
    expect(nearestExhibit([wall], { x: 10, z: 2.5, yaw: 0.5 })?.id).toBe('wall') // lekko w bok mieści się w polu widzenia
  })
  it('wewnątrz obrysu (np. oś życia) eksponat jest zawsze dostępny', () => {
    expect(nearestExhibit([wall], { x: 10, z: 0, yaw: Math.PI })?.id).toBe('wall')
  })
  it('wybiera najbliższy; remis rozstrzyga id', () => {
    const near = exhibit('near', 10, 0, 2, 1), far = exhibit('far', 10, -3, 2, 1)
    expect(nearestExhibit([far, near], { x: 10, z: 2, yaw: 0 })?.id).toBe('near')
    const a = exhibit('a', 8, 0), b = exhibit('b', 12, 0)
    expect(nearestExhibit([b, a], { x: 10, z: 3, yaw: 0 }, 5, Math.PI)?.id).toBe('a')
  })
  it('pusta lista i dozwolone rodzaje interakcji', () => {
    expect(nearestExhibit([], { x: 0, z: 0, yaw: 0 })).toBeUndefined()
    expect(nearestExhibit([exhibit('act', 10, 0, 2, 1, 'activate')], { x: 10, z: 2, yaw: 0 })?.id).toBe('act')
  })
})

describe('roomAt', () => {
  const layout = { modules: [{ roomId: 'a', bounds: { x: 0, z: 0, width: 10, depth: 10 } }, { roomId: 'b', bounds: { x: 10, z: 0, width: 10, depth: 10 } }] } as Parameters<typeof roomAt>[0]
  it('granice półotwarte', () => {
    expect(roomAt(layout, 5, 5)).toBe('a')
    expect(roomAt(layout, 10, 5)).toBe('b')
    expect(roomAt(layout, 20, 5)).toBeUndefined()
  })
})
