import { describe, expect, it } from 'vitest'
import { fixture } from '../profiles/fixtures.test-data'
import { FUTURE_HORIZONS, futureScenario } from '../statistics'
import {
  applyFutureHorizon,
  layoutWithFutureOverrides,
  readFutureControls,
} from './futureScenarioSession'

function futureExhibit() {
  const snap = fixture()
  const rate = snap.config.statistics.values.find(s => s.id === 'coffee.rate')
  if (!rate) throw new Error('fixture missing coffee.rate')
  const scenario = futureScenario(snap.config.statistics, 'coffee', 10)!
  return {
    schemaVersion: 1 as const,
    id: 'exhibit.future-scenario.coffee',
    type: 'future-scenario',
    roomId: 'future',
    title: 'exhibit.future-scenario.coffee.title',
    description: 'exhibit.future-scenario.coffee.description',
    statistic: scenario,
    confidence: 'derived' as const,
    geometry: 'future-scenario',
    position: [0, 0, 0] as [number, number, number],
    yaw: 0,
    size: [7, 3.4, 2.4] as [number, number, number],
    space: {
      footprint: { x: -3.5, z: -1.2, width: 7, depth: 2.4 },
      clearance: 2.3,
      mount: 'floor' as const,
    },
    params: {
      type: 'future-scenario' as const,
      activity: 'coffee',
      rate,
      years: 10 as const,
      slider: { min: 0, max: rate.value * 3, step: (rate.value * 3) / 100 },
    },
    interaction: 'activate' as const,
    animation: 'on-activate' as const,
    privacy: 'private' as const,
  }
}

describe('futureScenarioSession (E2-12)', () => {
  it('reads default controls from exhibit params', () => {
    const exhibit = futureExhibit()
    expect(readFutureControls(exhibit)).toEqual({
      years: 10,
      ratePerDay: exhibit.params.rate.value,
    })
  })

  it('updates statistic via futureScenario when horizon changes', () => {
    const exhibit = futureExhibit()
    const rate = exhibit.params.rate.value
    for (const years of FUTURE_HORIZONS) {
      const next = applyFutureHorizon(exhibit, years, rate)
      expect(next.params?.type).toBe('future-scenario')
      if (next.params?.type !== 'future-scenario') throw new Error('expected params')
      expect(next.params.years).toBe(years)
      const expected = futureScenario(
        { schemaVersion: 1, asOf: '2026-12-01', values: [exhibit.params.rate] },
        'coffee',
        years,
      )
      expect(next.statistic.value).toBeCloseTo(expected!.value, 5)
      expect(next.statistic.kind).toBe('estimate')
    }
  })

  it('uses adjusted method when rate slider differs from declared rate', () => {
    const exhibit = futureExhibit()
    const next = applyFutureHorizon(exhibit, 20, exhibit.params.rate.value * 2)
    expect(next.statistic.method).toBe('stat.method.future-scenario-adjusted')
    expect(next.statistic.value).toBeGreaterThan(exhibit.statistic.value)
  })

  it('patches layout exhibits without mutating the original', () => {
    const exhibit = futureExhibit()
    const layout = { exhibits: [exhibit], seed: 1 }
    const patched = layoutWithFutureOverrides(layout, {
      [exhibit.id]: { years: 50, ratePerDay: exhibit.params.rate.value },
    })
    expect(layout.exhibits[0]?.params).toMatchObject({ years: 10 })
    expect(patched.exhibits[0]?.params).toMatchObject({ years: 50 })
    expect(patched.exhibits[0]?.statistic.value).toBeGreaterThan(exhibit.statistic.value)
  })
})
