/** Aspect ratios for Photo mode (docs/design/hud.md §6). */
export const PHOTO_ASPECTS = [
  { id: '16:9', width: 16, height: 9 },
  { id: '4:5', width: 4, height: 5 },
  { id: '1:1', width: 1, height: 1 },
  { id: '9:16', width: 9, height: 16 },
] as const

export type PhotoAspectId = (typeof PHOTO_ASPECTS)[number]['id']
export type PhotoFileFormat = 'png' | 'jpeg'

export const PHOTO_FOV_MIN = 45
export const PHOTO_FOV_MAX = 90
export const PHOTO_FOV_DEFAULT = 70

export interface AspectRect {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
}

/** Largest centered rectangle of `aspectW:aspectH` that fits inside the viewport. */
export function fitAspectRect(
  viewportW: number,
  viewportH: number,
  aspectW: number,
  aspectH: number,
): AspectRect {
  if (!(viewportW > 0) || !(viewportH > 0) || !(aspectW > 0) || !(aspectH > 0)) {
    return { x: 0, y: 0, width: Math.max(0, viewportW), height: Math.max(0, viewportH) }
  }
  const target = aspectW / aspectH
  const view = viewportW / viewportH
  if (view > target) {
    const height = viewportH
    const width = height * target
    return { x: (viewportW - width) / 2, y: 0, width, height }
  }
  const width = viewportW
  const height = width / target
  return { x: 0, y: (viewportH - height) / 2, width, height }
}

export function aspectById(id: PhotoAspectId): (typeof PHOTO_ASPECTS)[number] {
  return PHOTO_ASPECTS.find(a => a.id === id) ?? PHOTO_ASPECTS[0]
}

/**
 * Crop the WebGL canvas to the letterboxed aspect region and encode as a Blob.
 * Source canvas CSS size may differ from backing store — uses clientWidth/Height mapping.
 */
export async function captureAspectBlob(
  source: HTMLCanvasElement,
  aspectId: PhotoAspectId,
  format: PhotoFileFormat,
  jpegQuality = 0.92,
): Promise<Blob> {
  const aspect = aspectById(aspectId)
  const cssW = source.clientWidth || source.width
  const cssH = source.clientHeight || source.height
  const rect = fitAspectRect(cssW, cssH, aspect.width, aspect.height)
  const scaleX = source.width / cssW
  const scaleY = source.height / cssH
  const sx = Math.round(rect.x * scaleX)
  const sy = Math.round(rect.y * scaleY)
  const sw = Math.max(1, Math.round(rect.width * scaleX))
  const sh = Math.max(1, Math.round(rect.height * scaleY))

  const out = document.createElement('canvas')
  out.width = sw
  out.height = sh
  const ctx = out.getContext('2d')
  if (!ctx) throw new Error('2d context unavailable')
  ctx.drawImage(source, sx, sy, sw, sh, 0, 0, sw, sh)

  const mime = format === 'png' ? 'image/png' : 'image/jpeg'
  const blob = await new Promise<Blob | null>(resolve => {
    out.toBlob(resolve, mime, format === 'jpeg' ? jpegQuality : undefined)
  })
  if (!blob) throw new Error('encode failed')
  return blob
}

export function photoFilename(aspectId: PhotoAspectId, format: PhotoFileFormat, now = Date.now()): string {
  const safe = aspectId.replace(':', 'x')
  const ext = format === 'png' ? 'png' : 'jpg'
  return `museum-of-you-${safe}-${now}.${ext}`
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}
