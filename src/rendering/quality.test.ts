import { describe, expect, it } from 'vitest'
import {
  DEFAULT_GRAPHICS_QUALITY,
  DEFAULT_QUALITY,
  GRAPHICS_QUALITY_OPTIONS,
  QUALITY_PRESETS,
  detectTouchPrimary,
  isGraphicsQuality,
  isQuality,
  resolveQuality,
  resolveQualityPreset,
  type GraphicsQuality,
  type Quality,
} from './quality'

const LEVELS: readonly Quality[] = ['low', 'medium', 'high']

describe('QUALITY_PRESETS — mapowanie preset → parametry', () => {
  it('każdy poziom ma cienie, DPR, maxLights i maxInstances zgodne z §1.3', () => {
    expect(QUALITY_PRESETS.low).toMatchObject({
      dpr: [1, 1],
      antialias: false,
      shadows: false,
      shadowMapSize: 0,
      maxLights: 2,
      spotLights: 2,
      maxInstances: 1000,
    })
    expect(QUALITY_PRESETS.medium).toMatchObject({
      dpr: [1, 1.5],
      antialias: true,
      shadows: true,
      shadowMapSize: 1024,
      maxLights: 4,
      spotLights: 4,
      maxInstances: 2000,
    })
    expect(QUALITY_PRESETS.high).toMatchObject({
      dpr: [1, 2],
      antialias: true,
      shadows: true,
      shadowMapSize: 2048,
      maxLights: 6,
      spotLights: 6,
      maxInstances: 2000,
    })
  })

  it('spotLights jest aliasem maxLights; limity rosną low < medium ≤ high', () => {
    for (const level of LEVELS) {
      expect(QUALITY_PRESETS[level].spotLights).toBe(QUALITY_PRESETS[level].maxLights)
    }
    expect(QUALITY_PRESETS.low.maxLights).toBeLessThan(QUALITY_PRESETS.medium.maxLights)
    expect(QUALITY_PRESETS.medium.maxLights).toBeLessThanOrEqual(QUALITY_PRESETS.high.maxLights)
    expect(QUALITY_PRESETS.low.dpr[1]).toBeLessThanOrEqual(QUALITY_PRESETS.medium.dpr[1])
    expect(QUALITY_PRESETS.medium.dpr[1]).toBeLessThanOrEqual(QUALITY_PRESETS.high.dpr[1])
    expect(QUALITY_PRESETS.low.maxInstances).toBeLessThan(QUALITY_PRESETS.medium.maxInstances)
    expect(QUALITY_PRESETS.medium.maxInstances).toBe(QUALITY_PRESETS.high.maxInstances)
    expect(QUALITY_PRESETS[DEFAULT_QUALITY]).toBeDefined()
  })
})

describe('resolveQuality / Auto', () => {
  it('jawne low/medium/high nie zależą od touch', () => {
    for (const level of LEVELS) {
      expect(resolveQuality(level, { touch: true })).toBe(level)
      expect(resolveQuality(level, { touch: false })).toBe(level)
    }
  })

  it('auto → low na touch, medium na desktop', () => {
    expect(resolveQuality('auto', { touch: true })).toBe('low')
    expect(resolveQuality('auto', { touch: false })).toBe('medium')
  })

  it('resolveQualityPreset zwraca ten sam obiekt co QUALITY_PRESETS[resolve]', () => {
    expect(resolveQualityPreset('auto', { touch: true })).toBe(QUALITY_PRESETS.low)
    expect(resolveQualityPreset('auto', { touch: false })).toBe(QUALITY_PRESETS.medium)
    expect(resolveQualityPreset('high', { touch: true })).toBe(QUALITY_PRESETS.high)
  })
})

describe('GraphicsQuality helpers', () => {
  it('opcje ustawień obejmują auto; walidatory rozróżniają poziom i preferencję', () => {
    expect(GRAPHICS_QUALITY_OPTIONS).toEqual(['low', 'medium', 'high', 'auto'])
    expect(DEFAULT_GRAPHICS_QUALITY).toBe('auto')
    expect(isQuality('auto')).toBe(false)
    expect(isGraphicsQuality('auto')).toBe(true)
    expect(isGraphicsQuality('ultra')).toBe(false)
    const prefs: GraphicsQuality[] = [...GRAPHICS_QUALITY_OPTIONS]
    expect(prefs).toHaveLength(4)
  })
})

describe('detectTouchPrimary', () => {
  it('maxTouchPoints > 0 → touch; inaczej pointer:coarse', () => {
    expect(detectTouchPrimary({ maxTouchPoints: 2 })).toBe(true)
    expect(
      detectTouchPrimary({
        maxTouchPoints: 0,
        matchMedia: () => ({ matches: true }),
      }),
    ).toBe(true)
    expect(
      detectTouchPrimary({
        maxTouchPoints: 0,
        matchMedia: () => ({ matches: false }),
      }),
    ).toBe(false)
  })
})
