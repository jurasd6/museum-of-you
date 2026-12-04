import {
  BoxGeometry, BufferAttribute, BufferGeometry, Color, CylinderGeometry, ExtrudeGeometry, LatheGeometry, PlaneGeometry, Shape,
  ShapeGeometry, TorusGeometry, Vector2,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { MaterialId } from '../../materials/palette'
import type { Quality } from '../../../rendering/quality'

export interface ObjectModel {
  readonly geometry: BufferGeometry
  readonly material: MaterialId
  /** Wysokość modelu w metrach (rozmiar rzeczywisty). */
  readonly height: number
}

/** LOD matrycy Scale / object-wall (§3.15): Low ≈ 24 tris (cyl 6, bez ucha). */
export type ObjectLod = Quality

const SEGMENTS_HIGH = 12
const SEGMENTS_MED = 8

const lathe = (profile: [number, number][], segments: number) =>
  new LatheGeometry(profile.map(([x, y]) => new Vector2(x, y)), segments)

/** Usuwa atrybuty, których nie mają wszystkie części, żeby scalenie się powiodło. */
function strip(g: BufferGeometry): BufferGeometry {
  const geometry = g.index ? g.toNonIndexed() : g
  for (const name of Object.keys(geometry.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(name)) geometry.deleteAttribute(name)
  return geometry
}

/** E3-12: kolor wierzchołków (liniowy) dla dwubarwnych modeli w jednym materiale `vertexColors`. */
function paint<T extends BufferGeometry>(g: T, hex: string): T {
  const c = new Color(hex)
  const n = g.getAttribute('position').count
  const data = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) { data[3 * i] = c.r; data[3 * i + 1] = c.g; data[3 * i + 2] = c.b }
  g.setAttribute('color', new BufferAttribute(data, 3))
  return g
}

/** Płaski wielokąt (koło/elipsa) jako `ShapeGeometry` — tylko front, bez ścianek bocznych. */
function flatEllipse(rx: number, ry: number, cx: number, cy: number, seg: number): ShapeGeometry {
  const s = new Shape()
  for (let i = 0; i <= seg; i++) {
    const a = (i / seg) * Math.PI * 2
    if (i === 0) s.moveTo(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry)
    else s.lineTo(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry)
  }
  return new ShapeGeometry(s)
}

function merge(parts: BufferGeometry[]): BufferGeometry {
  const merged = mergeGeometries(parts.map(strip))
  for (const part of parts) part.dispose()
  return merged
}

function triangleCount(geometry: BufferGeometry): number {
  return geometry.index ? geometry.index.count / 3 : geometry.getAttribute('position').count / 3
}

/** Filiżanka kawy o wysokości 0,08 m: toczone ścianki z wnętrzem i ucho (art direction §6.1). */
function cup(lod: ObjectLod): ObjectModel {
  if (lod === 'low') {
    const body = new CylinderGeometry(0.036, 0.03, 0.08, 6)
    body.translate(0, 0.04, 0)
    return { geometry: merge([body]), material: 'ceramic', height: 0.08 }
  }
  const segments = lod === 'medium' ? SEGMENTS_MED : SEGMENTS_HIGH
  const body = lathe([[0, 0], [0.03, 0], [0.036, 0.004], [0.041, 0.08], [0.0375, 0.08], [0.0325, 0.01], [0, 0.008]], segments)
  const handle = new TorusGeometry(0.02, 0.005, lod === 'medium' ? 4 : 4, lod === 'medium' ? 6 : 8, Math.PI)
  handle.rotateZ(-Math.PI / 2)
  handle.translate(0.036, 0.045, 0)
  return { geometry: merge([body, handle]), material: 'ceramic', height: 0.08 }
}

/** Filiżanka do herbaty: szersza i niższa, na spodku. */
function teacup(lod: ObjectLod): ObjectModel {
  if (lod === 'low') {
    const body = new CylinderGeometry(0.046, 0.028, 0.05, 6)
    body.translate(0, 0.025, 0)
    return { geometry: merge([body]), material: 'tea', height: 0.05 }
  }
  const segments = lod === 'medium' ? SEGMENTS_MED : SEGMENTS_HIGH
  const body = lathe([[0, 0], [0.026, 0], [0.032, 0.004], [0.05, 0.05], [0.0465, 0.05], [0.028, 0.012], [0, 0.01]], segments)
  const saucer = lathe([[0, 0], [0.055, 0], [0.066, 0.008], [0.062, 0.008], [0.05, 0.004], [0, 0.004]], segments)
  const handle = new TorusGeometry(0.014, 0.004, 4, lod === 'medium' ? 6 : 6, Math.PI)
  handle.rotateZ(-Math.PI / 2)
  handle.translate(0.047, 0.03, 0)
  return { geometry: merge([body, saucer, handle]), material: 'tea', height: 0.05 }
}

/** Szklanka 0,25 l: zwężająca się, z grubym dnem. */
function glass(lod: ObjectLod): ObjectModel {
  if (lod === 'low') {
    const body = new CylinderGeometry(0.035, 0.028, 0.1, 6)
    body.translate(0, 0.05, 0)
    return { geometry: merge([body]), material: 'water', height: 0.1 }
  }
  const segments = lod === 'medium' ? SEGMENTS_MED : SEGMENTS_HIGH
  const body = lathe([[0, 0], [0.028, 0], [0.03, 0.002], [0.038, 0.1], [0.0355, 0.1], [0.027, 0.012], [0, 0.012]], segments)
  return { geometry: merge([body]), material: 'water', height: 0.1 }
}

/** Trójkąt (front +Z) z normalną i UV — do „oślego ucha” kartki. */
function triangle(a: [number, number], b: [number, number], c: [number, number], z: number): BufferGeometry {
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array([a[0], a[1], z, b[0], b[1], z, c[0], c[1], z]), 3))
  g.setAttribute('normal', new BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1]), 3))
  g.setAttribute('uv', new BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1]), 2))
  return g
}

/**
 * Kartka 0,07 × 0,1 m (E3-12): arkusz z grubością, nagłówek i linie tekstu, ośle ucho na High.
 * Dwubarwna w jednym materiale (`paperPrinted`, kolory wierzchołków). Low 20 · Med 24 · High 31 tris.
 */
function page(lod: ObjectLod = 'high'): ObjectModel {
  const sheet = paint(new BoxGeometry(0.07, 0.1, 0.003), '#F4F1EA')
  sheet.translate(0, 0.05, -0.0015)
  const ink = '#8F8A82'
  const header = paint(new PlaneGeometry(0.034, 0.0055), '#4F4B46')
  header.translate(-0.009, 0.088, 0.0004)
  const lineCount = lod === 'low' ? 3 : lod === 'medium' ? 5 : 7
  const widths = [0.054, 0.05, 0.054, 0.046, 0.054, 0.052, 0.03]
  const lines = Array.from({ length: lineCount }, (_, i) => {
    const w = i === lineCount - 1 ? 0.03 : widths[i]!
    const l = paint(new PlaneGeometry(w, 0.0028), ink)
    l.translate(-0.027 + w / 2, 0.076 - i * 0.0095, 0.0004)
    return l
  })
  const ear = lod === 'high' ? [paint(triangle([0.035, 0.1], [0.023, 0.1], [0.035, 0.088], 0.0006), '#D6D0C4')] : []
  return { geometry: merge([sheet, header, ...lines, ...ear]), material: 'paperPrinted', height: 0.1 }
}

/** Tabliczka odlewu kroku (E3-12): wysokość / szerokość / grubość (m). */
const STEP_TILE = { w: 0.07, h: 0.12, d: 0.016 } as const

/**
 * Krok (E3-12): jasny gipsowy odlew z ciemną inkrustacją śladu stopy (przedstopie, pięta, palce) —
 * głębia z grubości odlewu, kształt z kontrastu. Low 26 · Med 47 · High ≈ 81 tris (capy Scale §6.3).
 */
function step(lod: ObjectLod = 'high'): ObjectModel {
  const tile = paint(new BoxGeometry(STEP_TILE.w, STEP_TILE.h, STEP_TILE.d), '#E4DFD5')
  tile.translate(0, STEP_TILE.h / 2, -STEP_TILE.d / 2)
  const sole = new Shape()
  sole.moveTo(-0.012, 0.034)
  sole.bezierCurveTo(-0.026, 0.044, -0.026, 0.07, -0.014, 0.078)
  sole.bezierCurveTo(-0.004, 0.084, 0.016, 0.082, 0.02, 0.07)
  sole.bezierCurveTo(0.026, 0.054, 0.014, 0.044, 0.01, 0.034)
  sole.bezierCurveTo(0.008, 0.026, 0.01, 0.02, 0.0, 0.02)
  sole.lineTo(-0.008, 0.02)
  sole.bezierCurveTo(-0.014, 0.022, -0.014, 0.03, -0.012, 0.034)
  const ink = '#34383D'
  const forefoot = paint(new ShapeGeometry(sole, lod === 'low' ? 2 : lod === 'medium' ? 3 : 5), ink)
  const heel = paint(flatEllipse(0.011, 0.0135, 0, 0.0075, lod === 'low' ? 6 : lod === 'medium' ? 10 : 14), ink)
  const toeSpec: [number, number, number][] = lod === 'high'
    ? [[-0.01, 0.092, 0.0068], [0.002, 0.096, 0.0052], [0.011, 0.094, 0.0046], [0.018, 0.0895, 0.004], [0.0235, 0.0835, 0.0035]]
    : lod === 'medium'
      ? [[-0.01, 0.092, 0.0068], [0.004, 0.0955, 0.0055], [0.016, 0.0905, 0.0048]]
      : []
  const toes = toeSpec.map(([x, y, r]) => paint(flatEllipse(r, r, x, y, lod === 'high' ? 9 : 6), ink))
  const inlay = [forefoot, heel, ...toes]
  for (const g of inlay) g.translate(0, 0.012, 0.0006)
  return { geometry: merge([tile, ...inlay]), material: 'castRelief', height: STEP_TILE.h }
}

/**
 * Neutralny żeton / bryła (F-15): fallback zamiast kubka kawy dla nawyków bez własnej geometrii.
 * Niski cylinder — czytelny w matrycy Scale Room, tani w tris.
 */
function token(lod: ObjectLod): ObjectModel {
  const segments = lod === 'low' ? 6 : lod === 'medium' ? 8 : 10
  const body = new CylinderGeometry(0.028, 0.028, 0.022, segments)
  body.translate(0, 0.011, 0)
  return { geometry: merge([body]), material: 'concrete', height: 0.022 }
}

/** Pizza / placek: płaski dysk ze skórką i trzema „toppingami” (object-wall `pizza`). */
function pizza(): ObjectModel {
  const circle = (r: number, cx: number, cy: number) => {
    const shape = new Shape()
    for (let i = 0; i <= 20; i++) {
      const a = (i / 20) * Math.PI * 2
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r
      if (i === 0) shape.moveTo(x, y)
      else shape.lineTo(x, y)
    }
    return shape
  }
  const crust = new ExtrudeGeometry(circle(0.048, 0, 0.048), { depth: 0.008, bevelEnabled: false, steps: 1 })
  const topping = (cx: number, cy: number) =>
    new ExtrudeGeometry(circle(0.01, cx, cy), { depth: 0.01, bevelEnabled: false, steps: 1 })
  return {
    geometry: merge([crust, topping(0.03, 0.055), topping(0.055, 0.035), topping(0.04, 0.03)]),
    material: 'tea',
    height: 0.096,
  }
}

/**
 * Kilometr drogi: stojący znacznik (postument + słupek + mosiężna kulka) — object-wall `kilometre`.
 * Alias `km` w `getObjectModel`.
 */
function kilometre(): ObjectModel {
  const base = new BoxGeometry(0.055, 0.012, 0.055)
  base.translate(0, 0.006, 0)
  const shaft = lathe([[0, 0.012], [0.012, 0.012], [0.01, 0.085], [0, 0.085]], SEGMENTS_HIGH)
  const cap = lathe([[0, 0.085], [0.014, 0.085], [0.014, 0.1], [0, 0.1]], SEGMENTS_HIGH)
  return { geometry: merge([base, shaft, cap]), material: 'brass', height: 0.1 }
}

/** Klepsydra (sen / czas): 2 stożki + torus — audyt §5. */
function hourglass(lod: ObjectLod): ObjectModel {
  const radial = lod === 'low' ? 6 : lod === 'medium' ? 8 : 10
  const lower = new CylinderGeometry(0.032, 0.01, 0.045, radial)
  lower.translate(0, 0.022, 0)
  const upper = new CylinderGeometry(0.01, 0.032, 0.045, radial)
  upper.translate(0, 0.068, 0)
  const waist = new TorusGeometry(0.012, 0.004, lod === 'low' ? 4 : 6, lod === 'low' ? 8 : 12)
  waist.rotateX(Math.PI / 2)
  waist.translate(0, 0.045, 0)
  return { geometry: merge([lower, upper, waist]), material: 'brass', height: 0.09 }
}

/** Tablet / ekran (digital): zaokrąglony prostokąt 2:3 + bezel — audyt §5. */
function tablet(lod: ObjectLod): ObjectModel {
  const bezel = new BoxGeometry(0.12, 0.18, 0.01)
  bezel.translate(0, 0.09, 0)
  if (lod === 'low') {
    return { geometry: merge([bezel]), material: 'steel', height: 0.18 }
  }
  const screen = new BoxGeometry(0.1, 0.15, 0.006)
  screen.translate(0, 0.09, 0.004)
  return { geometry: merge([bezel, screen]), material: 'screen', height: 0.18 }
}

type Factory = (lod: ObjectLod) => ObjectModel

const factories: Readonly<Record<string, Factory>> = {
  cup,
  teacup,
  glass,
  page,
  step,
  pizza: () => pizza(),
  kilometre: () => kilometre(),
  token,
  hourglass,
  tablet,
}
/** Alias `km` → `kilometre` (generator / Scale Room mogą podać krótką nazwę). */
const aliases: Readonly<Record<string, string>> = { km: 'kilometre', 'hour-block': 'hourglass' }
const cache = new Map<string, ObjectModel>()

export const objectGeometryIds: readonly string[] = Object.keys(factories)

/** Czy `geometry` ma własną fabrykę (nie fallback). */
export function hasObjectGeometry(geometry: string): boolean {
  const id = aliases[geometry] ?? geometry
  return id in factories
}

/**
 * Proceduralny model przedmiotu. `lod` steruje segmentami matrycy (§3.15);
 * Hero Scale Room zawsze woła z `high` niezależnie od presetu sceny.
 * E3-03 / F-15: nieznana geometria → neutralny `token`, nie kubek kawy.
 */
export function getObjectModel(geometry: string, lod: ObjectLod = 'high'): ObjectModel {
  const id = aliases[geometry] ?? (geometry in factories ? geometry : 'token')
  const key = `${id}:${lod}`
  let model = cache.get(key)
  if (!model) {
    model = factories[id]!(lod)
    cache.set(key, model)
  }
  return model
}

/** Liczba trójkątów modelu (do capów §6.3). */
export function objectModelTris(geometry: string, lod: ObjectLod = 'high'): number {
  return triangleCount(getObjectModel(geometry, lod).geometry)
}
