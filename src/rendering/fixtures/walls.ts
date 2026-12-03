import type { MuseumLayout } from '../../core/schema'

type Rect = MuseumLayout['collision']['solids'][number]
type Wall = MuseumLayout['walls'][number]
type Module = MuseumLayout['modules'][number]
type Door = MuseumLayout['doors'][number]

const THICKNESS = 0.3
const EPS = 1e-9

interface Piece { a: number; b: number; height: number; material: string }

/**
 * Ściany z obrysów modułów (fixture ręcznego rzutu): krawędzie modułów leżą na osiach ścian (0,3 m),
 * wspólne krawędzie są scalane, otwory drzwi wycięte, wolne końce wydłużone o pół grubości (naroża).
 * Atrium dostaje beton akcentowy (`wall-concrete`), reszta tynk (`wall-plaster`).
 */
export function buildWalls(modules: readonly Module[], doors: readonly Door[]): Wall[] {
  // Linie: klucz `h:z` (ściana wzdłuż X) lub `v:x` (wzdłuż Z).
  const lines = new Map<string, { axis: 'h' | 'v'; at: number; pieces: Piece[] }>()
  const add = (axis: 'h' | 'v', at: number, piece: Piece) => {
    const key = `${axis}:${at}`
    const line = lines.get(key) ?? { axis, at, pieces: [] }
    line.pieces.push(piece)
    lines.set(key, line)
  }
  for (const m of modules) {
    const b = m.bounds
    const material = m.template.startsWith('atrium') ? 'wall-concrete' : 'wall-plaster'
    add('h', b.z, { a: b.x, b: b.x + b.width, height: m.height, material })
    add('h', b.z + b.depth, { a: b.x, b: b.x + b.width, height: m.height, material })
    add('v', b.x, { a: b.z, b: b.z + b.depth, height: m.height, material })
    add('v', b.x + b.width, { a: b.z, b: b.z + b.depth, height: m.height, material })
  }
  const gaps = (axis: 'h' | 'v', at: number): [number, number][] => doors.flatMap(d => {
    const r = d.bounds
    const onLine = axis === 'h' ? Math.abs(r.z + r.depth / 2 - at) < EPS : Math.abs(r.x + r.width / 2 - at) < EPS
    if (!onLine) return []
    return [axis === 'h' ? [r.x, r.x + r.width] as [number, number] : [r.z, r.z + r.depth] as [number, number]]
  })

  const walls: Wall[] = []
  let n = 0
  for (const line of [...lines.values()].sort((x, y) => (x.axis + x.at).localeCompare(y.axis + y.at))) {
    const cuts = gaps(line.axis, line.at)
    const points = [...new Set([...line.pieces.flatMap(p => [p.a, p.b]), ...cuts.flat()])].sort((p, q) => p - q)
    const runs: Piece[] = []
    for (let i = 0; i + 1 < points.length; i++) {
      const a = points[i] as number, b = points[i + 1] as number
      const mid = (a + b) / 2
      const covering = line.pieces.filter(p => p.a - EPS <= mid && mid <= p.b + EPS)
      if (covering.length === 0 || cuts.some(([c0, c1]) => mid > c0 && mid < c1)) continue
      const top = covering.reduce((best, p) => (p.height > best.height ? p : best))
      const last = runs[runs.length - 1]
      if (last && Math.abs(last.b - a) < EPS && last.height === top.height && last.material === top.material) last.b = b
      else runs.push({ a, b, height: top.height, material: top.material })
    }
    for (const run of runs) {
      const open = (v: number) => !cuts.some(([c0, c1]) => Math.abs(v - c0) < EPS || Math.abs(v - c1) < EPS)
      const a = run.a - (open(run.a) ? THICKNESS / 2 : 0), b = run.b + (open(run.b) ? THICKNESS / 2 : 0)
      const bounds: Rect = line.axis === 'h'
        ? { x: a, z: line.at - THICKNESS / 2, width: b - a, depth: THICKNESS }
        : { x: line.at - THICKNESS / 2, z: a, width: THICKNESS, depth: b - a }
      walls.push({ id: `wall-${n++}`, bounds, height: run.height, material: run.material })
    }
  }
  return walls
}
