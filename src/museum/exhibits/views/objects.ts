import { BoxGeometry, BufferGeometry, ExtrudeGeometry, LatheGeometry, Shape, TorusGeometry, Vector2 } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { MaterialId } from '../../materials/palette'

export interface ObjectModel {
  readonly geometry: BufferGeometry
  readonly material: MaterialId
  /** Wysokość modelu w metrach (rozmiar rzeczywisty). */
  readonly height: number
}

const SEGMENTS = 12

const lathe = (profile: [number, number][]) => new LatheGeometry(profile.map(([x, y]) => new Vector2(x, y)), SEGMENTS)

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

/** Filiżanka kawy o wysokości 0,08 m: toczone ścianki z wnętrzem i ucho (art direction §6.1). */
function cup(): ObjectModel {
  const body = lathe([[0, 0], [0.03, 0], [0.036, 0.004], [0.041, 0.08], [0.0375, 0.08], [0.0325, 0.01], [0, 0.008]])
  const handle = new TorusGeometry(0.02, 0.005, 4, 8, Math.PI)
  handle.rotateZ(-Math.PI / 2)
  handle.translate(0.036, 0.045, 0)
  return { geometry: merge([body, handle]), material: 'ceramic', height: 0.08 }
}

/** Filiżanka do herbaty: szersza i niższa, na spodku. */
function teacup(): ObjectModel {
  const body = lathe([[0, 0], [0.026, 0], [0.032, 0.004], [0.05, 0.05], [0.0465, 0.05], [0.028, 0.012], [0, 0.01]])
  const saucer = lathe([[0, 0], [0.055, 0], [0.066, 0.008], [0.062, 0.008], [0.05, 0.004], [0, 0.004]])
  const handle = new TorusGeometry(0.014, 0.004, 4, 6, Math.PI)
  handle.rotateZ(-Math.PI / 2)
  handle.translate(0.047, 0.03, 0)
  return { geometry: merge([body, saucer, handle]), material: 'tea', height: 0.05 }
}

/** Szklanka 0,25 l: zwężająca się, z grubym dnem. */
function glass(): ObjectModel {
  const body = lathe([[0, 0], [0.028, 0], [0.03, 0.002], [0.038, 0.1], [0.0355, 0.1], [0.027, 0.012], [0, 0.012]])
  return { geometry: merge([body]), material: 'water', height: 0.1 }
}

/** Kartka: cienka płytka 0,07 × 0,1 m. */
function page(): ObjectModel {
  const sheet = new BoxGeometry(0.07, 0.1, 0.002)
  sheet.translate(0, 0.05, 0.001)
  return { geometry: merge([sheet]), material: 'paper', height: 0.1 }
}

/** Znacznik kroku: odcisk stopy (ścięta elipsa palców i pięta) na tablicy. */
function step(): ObjectModel {
  const ellipse = (rx: number, ry: number, cx: number, cy: number) => {
    const shape = new Shape()
    for (let i = 0; i <= 18; i++) {
      const a = (i / 18) * Math.PI * 2
      const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry
      if (i === 0) shape.moveTo(x, y)
      else shape.lineTo(x, y)
    }
    return new ExtrudeGeometry(shape, { depth: 0.006, bevelEnabled: false, steps: 1 })
  }
  return { geometry: merge([ellipse(0.019, 0.032, 0, 0.066), ellipse(0.014, 0.015, 0, 0.016)]), material: 'step', height: 0.098 }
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
  const shaft = lathe([[0, 0.012], [0.012, 0.012], [0.01, 0.085], [0, 0.085]])
  const cap = lathe([[0, 0.085], [0.014, 0.085], [0.014, 0.1], [0, 0.1]])
  return { geometry: merge([base, shaft, cap]), material: 'brass', height: 0.1 }
}

const factories: Readonly<Record<string, () => ObjectModel>> = {
  cup, teacup, glass, page, step, pizza, kilometre,
}
/** Alias `km` → `kilometre` (generator / Scale Room mogą podać krótką nazwę). */
const aliases: Readonly<Record<string, string>> = { km: 'kilometre' }
const cache = new Map<string, ObjectModel>()

export const objectGeometryIds: readonly string[] = Object.keys(factories)

/** Proceduralny model przedmiotu (znany `geometry` z definicji `object-wall`); nieznany → filiżanka. Wspólny dla scen. */
export function getObjectModel(geometry: string): ObjectModel {
  const id = aliases[geometry] ?? (geometry in factories ? geometry : 'cup')
  let model = cache.get(id)
  if (!model) {
    model = (factories[id] as () => ObjectModel)()
    cache.set(id, model)
  }
  return model
}
