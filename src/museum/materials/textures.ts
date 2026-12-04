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

/** E3-08 (audyt §2): rozmiary map Low / High; Low ≈ 0,6 MB, High ≈ 1,75 MB VRAM. */
let lowTextures = false
/** Ustawiane przed pierwszym `getMaterials()` (MuseumScene); po zbudowaniu cache nie ma efektu. */
export function setTextureQuality(q: 'low' | 'medium' | 'high'): void {
  lowTextures = q === 'low'
}
/** Low = mapy 256², bez roughnessMap (audyt §2). */
export const lowTextureQuality = (): boolean => lowTextures
const sizeOf = (high: number) => (lowTextures ? high / 2 : high)

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] | undefined {
  if (typeof document === 'undefined') return undefined
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  const ctx = el.getContext('2d')
  return ctx ? [el, ctx] : undefined
}

function finish(el: HTMLCanvasElement): CanvasTexture {
  const texture = new CanvasTexture(el)
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = lowTextures ? 1 : 4
  texture.minFilter = LinearMipmapLinearFilter
  texture.generateMipmaps = true
  return texture
}

/** Szum szarości ± amplitude wokół bieżącej wartości; `speckle` = udział ciemnych plamek. */
function noise(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number, amplitude: number, speckle = 0): void {
  const random = createRandom(seed)
  const image = ctx.getImageData(0, 0, w, h)
  for (let i = 0; i < image.data.length; i += 4) {
    let n = (random() - 0.5) * 2 * amplitude
    if (speckle > 0 && random() < speckle) n -= amplitude * 2.2
    const v = (image.data[i] ?? 255) + n
    image.data[i] = image.data[i + 1] = image.data[i + 2] = Math.max(0, Math.min(255, v))
  }
  ctx.putImageData(image, 0, 0)
}

/** Miękkie, duże plamy (wilgoć / szalunek) — półprzezroczyste gradienty, bez ostrych krawędzi. */
function blotches(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number, count: number, strength: number): void {
  const random = createRandom(seed)
  for (let i = 0; i < count; i++) {
    const x = random() * w, y = random() * h, r = (0.08 + random() * 0.22) * Math.min(w, h)
    const dark = random() < 0.6
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, dark ? `rgba(60,58,54,${strength})` : `rgba(255,255,255,${strength})`)
    g.addColorStop(1, 'rgba(128,128,128,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r)
  }
}

/** Beton (audyt §2 `tex.concrete`): miękkie plamy + ciemne punkty, cienkie spoiny płyt. */
export function createConcreteTexture(): CanvasTexture | undefined {
  const s = sizeOf(512)
  const made = canvas(s, s)
  if (!made) return undefined
  const [el, ctx] = made
  ctx.fillStyle = '#f2f2f2'
  ctx.fillRect(0, 0, s, s)
  blotches(ctx, s, s, 0xb10c, 14, 0.07)
  noise(ctx, s, s, 0x0c0ffee, 9, 0.006)
  ctx.fillStyle = 'rgba(70,66,60,0.38)'
  ctx.fillRect(0, 0, s, Math.max(2, s / 256))
  ctx.fillRect(0, 0, Math.max(2, s / 256), s)
  return finish(el)
}

/** Tynk (`tex.plaster`): drobne ziarno, bez dużych plam. */
export function createPlasterTexture(): CanvasTexture | undefined {
  const s = sizeOf(512)
  const made = canvas(s, s)
  if (!made) return undefined
  const [el, ctx] = made
  ctx.fillStyle = '#f6f6f6'
  ctx.fillRect(0, 0, s, s)
  blotches(ctx, s, s, 0x51a5, 6, 0.025)
  noise(ctx, s, s, 0x5eed1e, 7)
  return finish(el)
}

/** Dąb (`tex.oak`): pasma słojów wzdłuż U i rzadkie sęki; mnoży kolor `#B08B5E`. */
export function createOakTexture(): CanvasTexture | undefined {
  const w = sizeOf(512), h = w / 2
  const made = canvas(w, h)
  if (!made) return undefined
  const [el, ctx] = made
  ctx.fillStyle = '#f4f4f4'
  ctx.fillRect(0, 0, w, h)
  const random = createRandom(0x0ac0ac)
  for (let y = 0; y < h; y++) {
    const tone = 222 + Math.sin(y * 0.35 + random() * 0.6) * 12 + (random() - 0.5) * 18
    ctx.fillStyle = `rgb(${tone},${tone},${tone})`
    ctx.globalAlpha = 0.5
    ctx.fillRect(0, y, w, 1)
  }
  ctx.globalAlpha = 1
  for (let i = 0; i < 3; i++) {
    const x = random() * w, y = random() * h, r = 6 + random() * 8
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, 'rgba(90,70,45,0.55)')
    g.addColorStop(1, 'rgba(128,128,128,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r)
  }
  noise(ctx, w, h, 0x0a7, 5)
  const texture = finish(el)
  texture.repeat.set(3, 3) // UV w metrach świata (2 m/płytka) → słój ~0,67 m na płytkę
  return texture
}
