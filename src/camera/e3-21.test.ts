import { describe, expect, it } from 'vitest'
import { buildMuseumFromProfile } from '../app/buildMuseum'
import { DEMO_PROFILE } from '../museum/generator/fixtures/profiles'
import { roomAt, travelDestination } from '../museum/navigation'
import { sampleScaleReveal } from '../museum/exhibits/views/scale-reveal'
import { scaleRoomLayout } from '../museum/exhibits/views/scale-layout'
import { localToWorld, scaleHeroAnchor } from '../rendering/photo/shot-world'
import { PLINTH_HEIGHT } from '../rendering/sculpture'
import { EYE_HEIGHT, spawnState } from './index'
import { scaleRevealFrame, scaleRevealSubject } from './scaleReveal'
import { touchSpawnState } from './touchSpawn'

const { layout } = buildMuseumFromProfile(DEMO_PROFILE.profile)

describe('E3-21', () => {
  it('synchronizuje cztery podpisy z kamerą i zostawia czas na odczyt finału', () => {
    expect([0, 1.8, 4.2, 7.6, 9.5, 11].map(time => scaleRevealFrame(time, false).step))
      .toEqual([1, 2, 3, 4, 4, 4])
    expect(scaleRevealFrame(9.5, false).done).toBe(false)
    expect(scaleRevealFrame(11, false).done).toBe(true)
  })

  it('w reduced motion pokazuje tylko pierwszy i ostatni statyczny kadr', () => {
    expect([0, 2.49, 2.5, 4.99, 5].map(time => scaleRevealFrame(time, true)))
      .toEqual([
        { t: 0, step: 1, done: false },
        { t: 0, step: 1, done: false },
        { t: 9.5, step: 4, done: false },
        { t: 9.5, step: 4, done: false },
        { t: 9.5, step: 4, done: true },
      ])
  })

  it('podpisuje aktywny model i agregację w bieżącej jakości', () => {
    const exhibit = layout.exhibits.find(e => e.type === 'scale-room')!
    const low = scaleRoomLayout(exhibit, true, 1)
    expect(scaleRevealSubject(exhibit, true, low.activity)).toEqual({
      statistic: low.candidates[1]!.statistic,
      unitsPerModel: low.unitsPerModel,
    })
  })

  it('trzyma tor Reveal wewnątrz sali Scale w demie', () => {
    const room = layout.rooms.find(r => r.kind === 'scale')!
    const anchor = scaleHeroAnchor(layout)!
    for (const vertical of [false, true]) {
      for (let t = 0; t <= 9.5; t += 0.25) {
        const [x, , z] = localToWorld(sampleScaleReveal(t, { vertical }).position, anchor.origin, anchor.yaw)
        expect(roomAt(layout, x, z), `vertical=${vertical}, t=${t}`).toBe(room.id)
      }
    }
  })

  it('centruje pionowy kadr rzeźby bez przesuwania startu', () => {
    const desktop = spawnState(layout)
    const touch = touchSpawnState(layout)
    expect([touch.x, touch.z]).toEqual([desktop.x, desktop.z])
    const sculpture = layout.sculpture!
    const distance = Math.hypot(sculpture.position[0] - touch.x, sculpture.position[2] - touch.z)
    const bottom = Math.atan2(-EYE_HEIGHT, distance)
    const top = Math.atan2(PLINTH_HEIGHT + sculpture.height + 0.1 - EYE_HEIGHT, distance)
    expect(top - touch.pitch).toBeCloseTo(touch.pitch - bottom)
    expect(top - touch.pitch).toBeLessThan(35 * Math.PI / 180)
  })

  it('dla mapy demo wybiera punkty we właściwych modułach', () => {
    for (const room of layout.rooms) {
      const { x, z } = travelDestination(layout, room.id)!
      expect(roomAt(layout, x, z)).toBe(room.id)
    }
  })
})
