import { BoxGeometry, BufferGeometry, CylinderGeometry, ExtrudeGeometry, LatheGeometry, Shape, TorusGeometry, Vector2 } from 'three'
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
  for (const name of Object.keys(geometry.attributes)) if (!['position', 'normal', 'uv'].includes(name)) geometry.deleteAttribute(name)
  return geometry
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

/** Kartka: cienka płytka 0,07 × 0,1 m. */
function page(): ObjectModel {
  const sheet = new BoxGeometry(0.07, 0.1, 0.002)
  sheet.translate(0, 0.05, 0.001)
  return { geometry: merge([sheet]), material: 'paper', height: 0.1 }
}

/** Znacznik kroku: odcisk stopy (ścięta elipsa palców i pięta) na tablicy. */
function step(lod: ObjectLod = 'high'): ObjectModel {
  const ellipse = (rx: number, ry: number, cx: number, cy: number, seg = 18) => {
    const shape = new Shape()
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI * 2
      const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry
      if (i === 0) shape.moveTo(x, y)
      else shape.lineTo(x, y)
    }
    return new ExtrudeGeometry(shape, { depth: 0.006, bevelEnabled: false, steps: 1 })
  }
  // F-19: czytelny ślad stopy — przedstopie z wciętą łukiem sklepieniem, pięta oraz trzy palce (nie dwie elipsy).
  const sole = new Shape()
  sole.moveTo(-0.012, 0.034)
  sole.bezierCurveTo(-0.026, 0.044, -0.026, 0.07, -0.014, 0.078)
  sole.bezierCurveTo(-0.004, 0.084, 0.016, 0.082, 0.02, 0.07)
  sole.bezierCurveTo(0.026, 0.054, 0.014, 0.044, 0.01, 0.034)
  sole.bezierCurveTo(0.008, 0.026, 0.01, 0.02, 0.0, 0.02)
  sole.lineTo(-0.008, 0.02)
  sole.bezierCurveTo(-0.014, 0.022, -0.014, 0.03, -0.012, 0.034)
  const forefoot = new ExtrudeGeometry(sole, { depth: 0.006, bevelEnabled: false, steps: 1, curveSegments: lod === 'low' ? 2 : 3 })
  const heel = ellipse(0.011, 0.0135, 0, 0.0075, lod === 'low' ? 6 : 10)
  const toe = (cx: number, cy: number, r: number) => {
    const t = new Shape()
    for (let i = 0; i <= 6; i++) {
      const a = (i / 6) * Math.PI * 2
      if (i === 0) t.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
      else t.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
    }
    return new ExtrudeGeometry(t, { depth: 0.006, bevelEnabled: false, steps: 1 })
  }
  const toes = lod === 'high' ? [toe(-0.012, 0.092, 0.0065), toe(0.001, 0.095, 0.006), toe(0.013, 0.09, 0.0055)] : []
  return { geometry: merge([forefoot, heel, ...toes]), material: 'step', height: 0.098 }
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
  page: () => page(),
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
