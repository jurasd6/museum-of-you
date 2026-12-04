// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import {
  drawPlaque,
  plaqueCanvasSize,
  plaqueLodFromDistance,
  stabilizePlaqueLod,
  type PlaqueLod,
} from './Plaque'
import type { ExhibitLabel } from './types'

const sample: ExhibitLabel = {
  title: 'Cups of coffee',
  value: '10 037 cups',
  kindLabel: 'ESTIMATE',
  method: 'Habit total from daily rate and age',
  scaleLegend: '1 model = 10 cups',
  hint: '[E] Details',
}

function mockCtx() {
  const texts: string[] = []
  const ctx = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    textBaseline: 'alphabetic',
    textAlign: 'left',
    globalAlpha: 1,
    font: '',
    fillRect: () => undefined,
    strokeRect: () => undefined,
    fillText: (text: string) => {
      texts.push(text)
    },
    measureText: (text: string) => ({ width: text.length * 8 }),
  } as unknown as CanvasRenderingContext2D
  return { ctx, texts }
}

describe('plaque canvas budget (PERFORMANCE.md)', () => {
  it('Low ≤ 256 longer edge; Med/High ≤ 512', () => {
    expect(plaqueCanvasSize('low')).toEqual({ width: 256, height: 160 })
    expect(plaqueCanvasSize('medium')).toEqual({ width: 512, height: 320 })
    expect(plaqueCanvasSize('high')).toEqual({ width: 512, height: 320 })
    for (const q of ['low', 'medium', 'high'] as const) {
      const { width, height } = plaqueCanvasSize(q)
      expect(Math.max(width, height)).toBeLessThanOrEqual(q === 'low' ? 256 : 512)
    }
  })
})

describe('plaque LOD (audyt §7)', () => {
  it('maps distance bands', () => {
    expect(plaqueLodFromDistance(7)).toBe('far')
    expect(plaqueLodFromDistance(4)).toBe('mid')
    expect(plaqueLodFromDistance(2)).toBe('near')
  })

  it('hysteresis avoids flicker at thresholds', () => {
    expect(stabilizePlaqueLod('far', 5.8)).toBe('far')
    expect(stabilizePlaqueLod('far', 5.5)).toBe('mid')
    expect(stabilizePlaqueLod('near', 3.2)).toBe('near')
    expect(stabilizePlaqueLod('near', 3.5)).toBe('mid')
  })
})

describe('drawPlaque hierarchy', () => {
  it('far: value + badge; no method/hint/title', () => {
    const { ctx, texts } = mockCtx()
    drawPlaque(ctx, sample, { width: 512, height: 320, lod: 'far' })
    expect(texts.some(t => t.includes('10 037'))).toBe(true)
    expect(texts.some(t => t.includes('ESTIMATE'))).toBe(true)
    expect(texts.some(t => t.includes('Cups'))).toBe(false)
    expect(texts.some(t => t.includes('Habit'))).toBe(false)
    expect(texts.some(t => t.includes('[E]'))).toBe(false)
  })

  it('mid: adds title; still no method', () => {
    const { ctx, texts } = mockCtx()
    drawPlaque(ctx, sample, { width: 512, height: 320, lod: 'mid' })
    expect(texts.some(t => t.includes('Cups'))).toBe(true)
    expect(texts.some(t => t.includes('Habit'))).toBe(false)
  })

  it('near: full layout including method and hint', () => {
    const { ctx, texts } = mockCtx()
    drawPlaque(ctx, sample, { width: 512, height: 320, lod: 'near' })
    expect(texts.some(t => t.includes('Habit'))).toBe(true)
    expect(texts.some(t => t.includes('[E]'))).toBe(true)
  })

  it('draws for all LOD × canvas sizes without throw', () => {
    for (const lod of ['far', 'mid', 'near'] as PlaqueLod[]) {
      for (const q of ['low', 'high'] as const) {
        const { width, height } = plaqueCanvasSize(q)
        const { ctx } = mockCtx()
        expect(() => drawPlaque(ctx, sample, { width, height, lod })).not.toThrow()
      }
    }
  })
})
