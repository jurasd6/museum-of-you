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
    expect(stabilizePlaqueLod('mid', 2.8)).toBe('near')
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

describe('E3-20: czytelność tabliczki (W-1)', () => {
  const withWhat: ExhibitLabel = { ...sample, what: 'The wall shows all the cups as models. One at natural size stands in front of it.' }

  it('Med/High near: zdanie „o co chodzi”, „jak policzono”, badge i liczba są na tabliczce', () => {
    const { ctx, texts } = mockCtx()
    drawPlaque(ctx, withWhat, { width: 512, height: 320, lod: 'near' })
    expect(texts.some(t => t.includes('The wall'))).toBe(true)
    expect(texts.some(t => t.includes('Habit'))).toBe(true)
    expect(texts.some(t => t.includes('ESTIMATE'))).toBe(true)
    expect(texts.some(t => t.includes('10 037'))).toBe(true)
    expect(texts.some(t => t.includes('Cups'))).toBe(true)
  })

  it('Low near: zdanie „o co chodzi”, liczba i badge; bez „jak policzono” (§8.1)', () => {
    const { ctx, texts } = mockCtx()
    drawPlaque(ctx, withWhat, { width: 256, height: 160, lod: 'near' })
    expect(texts.some(t => t.includes('The wall'))).toBe(true)
    expect(texts.some(t => t.includes('10 037'))).toBe(true)
    expect(texts.some(t => t.includes('ESTIMATE'))).toBe(true)
    expect(texts.some(t => t.includes('Habit'))).toBe(false)
  })

  it('mid/far nie rysują zdania „o co chodzi”', () => {
    for (const lod of ['mid', 'far'] as const) {
      const { ctx, texts } = mockCtx()
      drawPlaque(ctx, withWhat, { width: 512, height: 320, lod })
      expect(texts.some(t => t.includes('The wall'))).toBe(false)
    }
  })

  it('obydwie rozdzielczości zachowują względną wielkość odznaki i opisu', () => {
    for (const [w, h, badgePx, whatPx] of [[512, 320, 36, 28], [256, 160, 18, 14]] as const) {
      const fonts: { px: number; text: string }[] = []
      const { ctx } = mockCtx()
      const ft = ctx.fillText.bind(ctx)
      ctx.fillText = ((text: string) => {
        fonts.push({ px: Number(/(\d+)px/.exec(ctx.font)?.[1]), text })
        ft(text, 0, 0)
      }) as never
      drawPlaque(ctx, withWhat, { width: w, height: h, lod: 'near' })
      expect(fonts.find(f => f.text === 'ESTIMATE')?.px).toBe(badgePx)
      expect(fonts.find(f => f.text.startsWith('The wall'))?.px).toBe(whatPx)
      if (w > 256) expect(fonts.find(f => f.text.startsWith('Habit'))?.px).toBe(26)
    }
  })

  it('nic nie wychodzi poza tabliczkę: ostatnia linia tekstu mieści się w wysokości', () => {
    for (const [w, h] of [[512, 320], [256, 160]] as const) {
      const ys: number[] = []
      const { ctx } = mockCtx()
      ctx.fillText = ((_t: string, _x: number, y: number) => ys.push(y)) as never
      drawPlaque(ctx, { ...withWhat, what: withWhat.what + ' ' + withWhat.what }, { width: w, height: h, lod: 'near' })
      expect(Math.max(...ys)).toBeLessThanOrEqual(h)
    }
  })
})
