import type { Exhibit } from '../core/schema'
import { FUTURE_HORIZONS, futureScenario } from '../statistics'

export type FutureHorizonYears = (typeof FUTURE_HORIZONS)[number]

export interface FutureScenarioOverride {
  readonly years: FutureHorizonYears
  readonly ratePerDay: number
}

/** Snapshot of interactive controls for a future-scenario exhibit (session-only, not persisted). */
export function readFutureControls(exhibit: Exhibit): FutureScenarioOverride | null {
  if (exhibit.params?.type !== 'future-scenario') return null
  return {
    years: exhibit.params.years,
    ratePerDay: exhibit.params.rate.value,
  }
}

/**
 * Recompute `future-scenario` statistic + params from E2-01 `futureScenario`.
 * Rate equal to declared rate omits the adjusted method path (matches Statistics API).
 */
export function applyFutureHorizon(
  exhibit: Exhibit,
  years: FutureHorizonYears,
  ratePerDay: number,
  asOf = '2026-12-01',
): Exhibit {
  if (exhibit.params?.type !== 'future-scenario') return exhibit
  const { activity, rate, slider } = exhibit.params
  const clamped = Math.min(slider.max, Math.max(slider.min, ratePerDay))
  const adjusted = Math.abs(clamped - rate.value) > 1e-9 ? clamped : undefined
  const scenario = futureScenario(
    { schemaVersion: 1, asOf, values: [rate] },
    activity,
    years,
    adjusted,
  )
  if (!scenario) return exhibit
  return {
    ...exhibit,
    statistic: scenario,
    params: {
      ...exhibit.params,
      years,
      // Keep declared rate statistic; slider value lives in override via recomputed scenario inputs.
      rate,
      slider,
    },
  }
}

/** Patch layout exhibits with session overrides (installation reacts without touching IndexedDB). */
export function layoutWithFutureOverrides(
  layout: { readonly exhibits: readonly Exhibit[] } & Record<string, unknown>,
  overrides: Readonly<Record<string, FutureScenarioOverride>>,
): typeof layout {
  const ids = Object.keys(overrides)
  if (ids.length === 0) return layout
  return {
    ...layout,
    exhibits: layout.exhibits.map(exhibit => {
      const override = overrides[exhibit.id]
      if (!override) return exhibit
      return applyFutureHorizon(exhibit, override.years, override.ratePerDay)
    }),
  }
}
