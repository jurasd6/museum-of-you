import { describe, expect, it } from 'vitest'
import {
  PHOTO_ASPECTS,
  aspectById,
  fitAspectRect,
  photoFilename,
} from './photoCapture'

describe('photoCapture (E2-13)', () => {
  it('fits 16:9 inside a wide viewport as letterbox', () => {
    const rect = fitAspectRect(1600, 900, 16, 9)
    expect(rect).toEqual({ x: 0, y: 0, width: 1600, height: 900 })
  })

  it('fits 9:16 inside a landscape viewport as pillarbox', () => {
    const rect = fitAspectRect(1600, 900, 9, 16)
    expect(rect.width / rect.height).toBeCloseTo(9 / 16, 5)
    expect(rect.height).toBe(900)
    expect(rect.x).toBeGreaterThan(0)
    expect(rect.y).toBe(0)
  })

  it('fits 1:1 centered in landscape', () => {
    const rect = fitAspectRect(1200, 800, 1, 1)
    expect(rect.width).toBe(800)
    expect(rect.height).toBe(800)
    expect(rect.x).toBe(200)
    expect(rect.y).toBe(0)
  })

  it('lists the four roadmap aspects', () => {
    expect(PHOTO_ASPECTS.map(a => a.id)).toEqual(['16:9', '4:5', '1:1', '9:16'])
    expect(aspectById('4:5')).toMatchObject({ width: 4, height: 5 })
  })

  it('builds download filenames with aspect and format', () => {
    expect(photoFilename('9:16', 'png', 1700000000000)).toBe(
      'museum-of-you-9x16-1700000000000.png',
    )
    expect(photoFilename('16:9', 'jpeg', 1)).toBe('museum-of-you-16x9-1.jpg')
  })
})
