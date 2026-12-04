import { describe, expect, it } from 'vitest'
import type { Exhibit } from '../core/schema'
import { createMuseumSceneLabels } from './museumLabels'
import { dictionaries, resolveStatisticMethodLabel } from '../localization'
import { harnessLabel } from '../rendering/harness/labels'

const METHOD_KEYS = Object.keys(dictionaries.en).filter(key => key.startsWith('stat.method.'))

describe('F-16 method keys on plaques', () => {
  it('has EN/PL copy for every stat.method.* dictionary key', () => {
    expect(METHOD_KEYS.length).toBeGreaterThan(20)
    for (const key of METHOD_KEYS) {
      expect(dictionaries.pl).toHaveProperty(key)
      expect(dictionaries.en[key as keyof typeof dictionaries.en].trim().length).toBeGreaterThan(0)
      expect(dictionaries.pl[key as keyof typeof dictionaries.pl].trim().length).toBeGreaterThan(0)
      expect(resolveStatisticMethodLabel(key, 'en')).not.toBe(key)
      expect(resolveStatisticMethodLabel(key, 'pl')).not.toBe(key)
      expect(resolveStatisticMethodLabel(key, 'en')).not.toMatch(/^stat\.method\./)
    }
  })

  it('scale plaque and harness never show raw habit-total key', () => {
    const exhibit = {
      schemaVersion: 1,
      id: 'scale-steps',
      type: 'scale-room',
      roomId: 'scale',
      title: 'Steps walked',
      description: 'd',
      statistic: {
        schemaVersion: 1,
        id: 'steps.total',
        value: 70_128_000,
        unit: 'step',
        kind: 'estimate',
        method: 'stat.method.habit-total',
        source: 'declared.steps',
        inputs: [],
      },
      transform: { position: [0, 0, 0], rotationY: 0 },
      size: [4, 3, 4],
      confidence: 'estimated',
      geometry: 'scale-room',
      position: [0, 0, 0],
      yaw: 0,
      space: {
        footprint: { x: 0, z: 0, width: 4, depth: 4 },
        clearance: 1,
        mount: 'floor',
      },
      interaction: 'inspect',
      animation: 'still',
      privacy: 'private',
    } as Exhibit

    const app = createMuseumSceneLabels('en', n => n.toLocaleString('en-US')).exhibitLabels(exhibit)
    const harness = harnessLabel(exhibit)
    for (const method of [app.method, harness.method]) {
      expect(method).not.toMatch(/stat\.method\.habit-total/)
      expect(method.toLowerCase()).toMatch(/daily amount|since you started|breaks/)
    }
  })
})
