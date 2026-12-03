import { CanvasTexture, LinearMipmapLinearFilter, RepeatWrapping, SRGBColorSpace } from 'three'

/** Deterministyczny PRNG (Mulberry32) na potrzeby szumu tekstur — niezależny od generatora rzutu. */
function createRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let bits = Math.imul(state ^ (state >>> 15), state | 1)
    bits ^= bits + Math.imul(bits ^ (bits >>> 7), bits | 61)
    return ((bits ^ (bits >>> 14)) >>> 0) / 0x100000000
  }
}

/** Jedna płytka tekstury pokrywa tyle metrów (UV architektury liczone w metrach świata). */
export const FLOOR_TILE_METERS = 3
export const WALL_TILE_METERS = 2

function canvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] | undefined {
  if (typeof document === 'undefined') return undefined
  const el = document.createElement('canvas')
  el.width = el.height = size
  const ctx = el.getContext('2d')
  return ctx ? [el, ctx] : undefined
}

function finish(el: HTMLCanvasElement): CanvasTexture {
  const texture = new CanvasTexture(el)
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  texture.minFilter = LinearMipmapLinearFilter
  return texture
}

function noise(ctx: CanvasRenderingContext2D, size: number, seed: number, amplitude: number): void {
  const random = createRandom(seed)
  const image = ctx.getImageData(0, 0, size, size)
  for (let i = 0; i < image.data.length; i += 4) {
    const n = (random() - 0.5) * 2 * amplitude
    const v = (image.data[i] ?? 255) + n
    image.data[i] = image.data[i + 1] = image.data[i + 2] = Math.max(0, Math.min(255, v))
  }
  ctx.putImageData(image, 0, 0)
}

/** Beton: płyty z cienkimi spoinami i lekkim, deterministycznym szumem (mnoży kolor materiału). */
export function createConcreteTexture(): CanvasTexture | undefined {
  const made = canvas(512)
  if (!made) return undefined
  const [el, ctx] = made
  ctx.fillStyle = '#f4f4f4'
  ctx.fillRect(0, 0, 512, 512)
  noise(ctx, 512, 0x0c0ffee, 7)
  ctx.fillStyle = 'rgba(70,66,60,0.35)'
  ctx.fillRect(0, 0, 512, 2)
  ctx.fillRect(0, 0, 2, 512)
  return finish(el)
}

/** Tynk: bardzo delikatny szum. */
export function createPlasterTexture(): CanvasTexture | undefined {
  const made = canvas(256)
  if (!made) return undefined
  const [el, ctx] = made
  ctx.fillStyle = '#fafafa'
  ctx.fillRect(0, 0, 256, 256)
  noise(ctx, 256, 0x5eed1e, 4)
  return finish(el)
}
