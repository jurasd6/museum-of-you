import type { Exhibit } from '../../core/schema'
import type { Rect } from '../architecture'
import { roundRect } from './geometry'

/** Typy, których obrys kolizji nie zależy od danych (installations-mvp §2.5, §2.6, §3.11). [szerokość, głębokość] w m. */
export const FIXED_FOOTPRINTS: Readonly<Record<string, readonly [number, number]>> = {
  'hours-corridor': [2.6, 5.5],
  'future-scenario': [7.0, 2.4],
  'scale-room': [12.0, 4.0],
}
/** Boczne pasy kolizji korytarza godzin; środek (2,1 m) pozostaje przechodni. */
export const CORRIDOR_RAIL = 0.25
/** Cokół Hero Scale Room: kwadrat 0,8 m, środek 9,5 m przed środkiem instalacji. */
export const SCALE_HERO_PEDESTAL = { size: 0.8, distance: 9.5 } as const

/** Typy MVP, które bez `params` nie mają czego pokazać (stare typy slice'a mogą nie mieć `params`). */
export const PARAMS_REQUIRED: ReadonlySet<string> = new Set([
  'object-stack', 'wall-of-days', 'week-168', 'hourglass', 'activity-clocks', 'screen-wall', 'hours-corridor', 'cinema-screen',
  'spatial-chart', 'future-scenario', 'scale-room', 'physical-comparison', 'method-kiosk',
])

/** Prostokąty kolizji eksponatu: obrys (korytarz godzin — dwa boczne pasy wzdłuż osi) oraz osobny cokół. */
export function exhibitSolids(e: Pick<Exhibit, 'type' | 'space'>): Rect[] {
  const f = e.space.footprint
  const out: Rect[] = []
  if (e.type === 'hours-corridor') {
    const alongZ = f.depth >= f.width
    out.push(alongZ ? { x: f.x, z: f.z, width: CORRIDOR_RAIL, depth: f.depth } : { x: f.x, z: f.z, width: f.width, depth: CORRIDOR_RAIL })
    out.push(alongZ ? { x: f.x + f.width - CORRIDOR_RAIL, z: f.z, width: CORRIDOR_RAIL, depth: f.depth }
      : { x: f.x, z: f.z + f.depth - CORRIDOR_RAIL, width: f.width, depth: CORRIDOR_RAIL })
  } else out.push({ ...f })
  if (e.space.pedestalFootprint) out.push({ ...e.space.pedestalFootprint })
  return out.map(roundRect)
}

/** Obrys i cokół — wszystko, co eksponat zajmuje na podłodze (nakładanie, prześwity). */
export function exhibitBodies(e: Pick<Exhibit, 'space'>): Rect[] {
  return e.space.pedestalFootprint ? [e.space.footprint, e.space.pedestalFootprint] : [e.space.footprint]
}
