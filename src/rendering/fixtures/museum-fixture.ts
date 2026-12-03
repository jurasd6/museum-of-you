import type { ExhibitDefinition } from '../../core/contracts'
import { quickAnswersToProfile, type QuickAnswers } from '../../core/quick'
import type { Exhibit, LifeStatistics, MuseumLayout, Statistic } from '../../core/schema'
import { MuseumLayoutSchema } from '../../core/schema'
import { PORTAL_HEIGHT, getModuleTemplate, placeTemplate, portalBounds, socketsConnect, type PlacedModule } from '../../museum/architecture'
import { exhibitDefinitions } from '../../museum/exhibits/definitions'
import { buildCollisionGrid } from '../../museum/physics'
import { calculateStatistics } from '../../statistics'
import { SCULPTURE_RADIUS } from '../sculpture'
import { buildWalls } from './walls'

type Rect = MuseumLayout['collision']['solids'][number]
type Module = MuseumLayout['modules'][number]

/** Dzień odniesienia fixture — stały, żeby statystyki i rzut były powtarzalne. */
export const FIXTURE_AS_OF = '2026-12-03'

/** Odpowiedzi Quick fikcyjnej osoby (przykład, nie dane użytkownika). Pokrywają wszystkie progi skali ściany przedmiotów. */
export const FIXTURE_ANSWERS: QuickAnswers = {
  age: 34,
  sleep: { value: 7.5 },
  'work-study': { value: 8, daysPerWeek: 5 },
  screen: { value: 5.5 },
  coffee: { value: 2, fromAge: 20 }, // ≈ 10 227 → grupy po 10 + reszta
  tea: { value: 1, fromAge: 30 }, // ≈ 1 461 → 1:1
  water: { value: 6, fromAge: 6 }, // ≈ 61 000 → bloki po 1000 + reszta 1:1
  steps: { value: 8000, fromAge: 10 }, // ≈ 70 mln → bloki po 100 000 + reszta jako model częściowy
  music: { value: 1.5 },
  movement: { value: 3 },
}

export function fixtureStatistics(): LifeStatistics {
  return calculateStatistics(quickAnswersToProfile(FIXTURE_ANSWERS, FIXTURE_AS_OF))
}

const rect = (x: number, z: number, width: number, depth: number): Rect => ({ x, z, width, depth })
const round3 = (v: number) => Math.round(v * 1000) / 1000

/** Prostokąt lokalny (x0..x1 × z0..z1 wokół `position`, obrócony o yaw wokół Y) → AABB w świecie. Lokalne +Z → (sin, cos), +X → (cos, −sin). */
function worldRect(position: readonly [number, number, number], yaw: number, x0: number, z0: number, x1: number, z1: number): Rect {
  const s = Math.sin(yaw), c = Math.cos(yaw)
  const corners = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([lx, lz]) => [position[0] + (lx as number) * c + (lz as number) * s, position[2] - (lx as number) * s + (lz as number) * c])
  const xs = corners.map(p => p[0] as number), zs = corners.map(p => p[1] as number)
  const minX = Math.min(...xs), minZ = Math.min(...zs)
  return rect(round3(minX), round3(minZ), round3(Math.max(...xs) - minX), round3(Math.max(...zs) - minZ))
}

type Side = 'N' | 'E' | 'S' | 'W'
/** Front eksponatu przy ścianie `side` (yaw: N → front na południe 0, E → front na zachód −π/2, S → π, W → π/2). */
const FRONT_YAW: Record<Side, number> = { N: 0, E: -Math.PI / 2, S: Math.PI, W: Math.PI / 2 }

interface Placement {
  readonly room: string
  readonly definition: ExhibitDefinition['type']
  readonly statisticId: string
  /** Ściana, przy której stoi (montaż ścienny i licznik) albo środek sali (oś życia). */
  readonly side: Side
  /** Współrzędna wzdłuż ściany (X dla N/S, Z dla E/W). */
  readonly along: number
  /** Głębokość wnętrza do ściany (wewnętrzna płaszczyzna ściany = granica modułu ∓ 0,15 m). */
  readonly wallAt: number
}

const INNER = 0.15

function fixtureExhibit(statistics: LifeStatistics, p: Placement): { exhibit: Exhibit; solids: Rect[] } {
  const definition = exhibitDefinitions.find(d => d.type === p.definition) as ExhibitDefinition
  const statistic = definition.select(statistics).find(s => s.id.startsWith(p.statisticId)) as Statistic
  const measured = definition.measure(statistic)
  const [w, , d] = measured.size
  const yaw = FRONT_YAW[p.side]
  const inner = p.side === 'N' || p.side === 'W' ? p.wallAt + INNER : p.wallAt - INNER
  const sign = p.side === 'N' || p.side === 'W' ? 1 : -1
  const depthOffset = p.definition === 'life-timeline' ? 0 : sign * (d / 2 + (p.definition === 'monumental-counter' ? 0.05 : 0))
  const position: [number, number, number] = p.side === 'N' || p.side === 'S'
    ? [p.along, 0, p.definition === 'life-timeline' ? p.wallAt : inner + depthOffset]
    : [p.definition === 'life-timeline' ? p.wallAt : inner + depthOffset, 0, p.along]

  let footprint: Rect
  const solids: Rect[] = []
  if (p.definition === 'object-wall') {
    footprint = worldRect(position, yaw, -w / 2, -d / 2, w / 2, d / 2 + 0.5)
    solids.push(footprint)
  } else if (p.definition === 'monumental-counter') {
    footprint = worldRect(position, yaw, -w / 2 - 0.1, -d / 2 - 0.1, w / 2 + 0.85, d / 2 + 0.45)
    solids.push(footprint)
  } else {
    footprint = worldRect(position, yaw, -w / 2, -0.6, w / 2, 0.6) // oś życia — do przejścia, bez bryły kolizji
    solids.push(worldRect(position, yaw, -w / 2 - 0.95, -0.2, -w / 2 - 0.25, 0.2)) // tylko pulpit z tabliczką
  }
  const confidence = { fact: 'declared', calculated: 'derived', estimate: 'estimated' } as const
  const geometry = p.definition === 'object-wall' ? (statistic.id.startsWith('tea') ? 'teacup' : statistic.id.startsWith('water') ? 'glass' : statistic.id.startsWith('steps') ? 'step' : statistic.id.startsWith('reading') ? 'page' : 'cup') : p.definition
  const id = `${p.definition}-${statistic.id}`
  const exhibit: Exhibit = {
    schemaVersion: 1, id, type: p.definition, roomId: p.room,
    title: `exhibit.${statistic.id}.title`, description: `exhibit.${statistic.id}.description`,
    statistic, confidence: confidence[statistic.kind], geometry, position, yaw: round3(yaw), size: measured.size,
    space: { footprint, clearance: measured.clearance, mount: measured.mount },
    interaction: 'inspect', animation: 'still', privacy: 'private',
    ...(measured.scale && { scale: measured.scale }),
  }
  return { exhibit, solids }
}

/**
 * Ręczny MuseumLayout do pracy nad sceną przed scaleniem generatora: atrium 24 × 24 m (sufit 8 m) i trzy galerie
 * 12 × 14 m (4,2 m) — Czas na północy, Nawyki na wschodzie, Cyfrowa na zachodzie. Eksponaty z prawdziwych
 * `exhibitDefinitions` i `calculateStatistics` (fikcyjna osoba, `FIXTURE_ANSWERS`).
 *
 * Konwencje layoutu użyte przez renderer (do uzgodnienia z generatorem):
 *  - `position` = środek obrysu w XZ i dół bryły `size` w Y; `yaw` obraca wokół Y (front = lokalne +Z → (sin yaw, cos yaw));
 *  - `space.footprint` = bryła zajęta na podłodze (przy ścianie przedmiotów: tablica + cokół i pulpit, 0,5 m przed tablicą);
 *  - `solids` = ściany + footprinty eksponatów (oś życia: tylko pulpit z tabliczką) + kwadrat 3,6 × 3,6 m rzeźby w środku atrium.
 */
export function createFixtureLayout(statistics: LifeStatistics = fixtureStatistics()): MuseumLayout {
  const tpl = (id: string) => getModuleTemplate(id) as NonNullable<ReturnType<typeof getModuleTemplate>>
  const placed: { id: string; roomId: string; kind: 'atrium' | 'time' | 'habits' | 'digital'; module: PlacedModule }[] = [
    { id: 'm-atrium', roomId: 'atrium', kind: 'atrium', module: placeTemplate(tpl('atrium-grand'), 0, [0, 0]) },
    { id: 'm-time', roomId: 'time', kind: 'time', module: placeTemplate(tpl('gallery-standard'), 0, [6, -14]) },
    { id: 'm-habits', roomId: 'habits', kind: 'habits', module: placeTemplate(tpl('gallery-standard'), 0, [24, 5]) },
    { id: 'm-digital', roomId: 'digital', kind: 'digital', module: placeTemplate(tpl('gallery-standard'), 0, [-12, 5]) },
  ]
  const modules: Module[] = placed.map(({ id, roomId, module }) => ({
    id, roomId, template: module.template, bounds: module.bounds, height: module.height, rotation: module.rotation,
    sockets: module.sockets.map(s => ({ ...s, at: [s.at[0], s.at[1]] as [number, number] })),
  }))

  const atrium = modules[0] as Module
  const doors: MuseumLayout['doors'] = []
  for (const other of modules.slice(1)) {
    for (const a of atrium.sockets) {
      const b = other.sockets.find(s => socketsConnect(a, s))
      if (!b) continue
      doors.push({
        id: `door-${other.roomId}`, from: { moduleId: atrium.id, socketId: a.id }, to: { moduleId: other.id, socketId: b.id },
        bounds: portalBounds(a), height: PORTAL_HEIGHT,
      })
    }
  }

  const placements: Placement[] = [
    // Czas (x 6..18, z −14..0): oś życia pośrodku, licznik snu przy północnej ścianie.
    { room: 'time', definition: 'life-timeline', statisticId: 'life.days', side: 'N', along: 12, wallAt: -7 },
    { room: 'time', definition: 'monumental-counter', statisticId: 'sleep.', side: 'N', along: 12, wallAt: -14 },
    // Nawyki (x 24..36, z 5..19): kawa (N), herbata (E), woda (S), kroki (W, na południe od drzwi).
    { room: 'habits', definition: 'object-wall', statisticId: 'coffee.', side: 'N', along: 30, wallAt: 5 },
    { room: 'habits', definition: 'object-wall', statisticId: 'tea.', side: 'E', along: 12, wallAt: 36 },
    { room: 'habits', definition: 'object-wall', statisticId: 'water.', side: 'S', along: 30, wallAt: 19 },
    { room: 'habits', definition: 'object-wall', statisticId: 'steps.', side: 'W', along: 16.4, wallAt: 24 },
    // Cyfrowa (x −12..0, z 5..19): ekran (W) i praca/nauka (N).
    { room: 'digital', definition: 'monumental-counter', statisticId: 'screen.', side: 'W', along: 12, wallAt: -12 },
    { room: 'digital', definition: 'monumental-counter', statisticId: 'work-study.', side: 'N', along: -6, wallAt: 5 },
  ]
  const exhibits: Exhibit[] = []
  const exhibitSolids: Rect[] = []
  for (const p of placements) {
    const made = fixtureExhibit(statistics, p)
    exhibits.push(made.exhibit)
    exhibitSolids.push(...made.solids)
  }

  const walls = buildWalls(modules, doors)
  const walkable: Rect[] = [...modules.map(m => m.bounds), ...doors.map(d => d.bounds)]
  const centre = { x: atrium.bounds.x + atrium.bounds.width / 2, z: atrium.bounds.z + atrium.bounds.depth / 2 }
  const sculpture = rect(centre.x - SCULPTURE_RADIUS, centre.z - SCULPTURE_RADIUS, 2 * SCULPTURE_RADIUS, 2 * SCULPTURE_RADIUS)
  const collision = buildCollisionGrid({ walkable, solids: [...walls.map(w => w.bounds), ...exhibitSolids, sculpture] })

  const rooms: MuseumLayout['rooms'] = placed.map(({ roomId, kind, module }) => {
    const door = doors.find(d => d.id === `door-${roomId}`)
    const entrance: [number, number, number] = door
      ? [door.bounds.x + door.bounds.width / 2, 0, door.bounds.z + door.bounds.depth / 2]
      : [module.bounds.x + module.bounds.width / 2, 0, module.bounds.z + module.bounds.depth - 2]
    return { schemaVersion: 1, id: roomId, kind, bounds: module.bounds, entrance, privacy: 'private' }
  })

  const lights: MuseumLayout['lights'] = [
    ...modules.map(m => ({ roomId: m.roomId, type: 'ambient' as const, position: [m.bounds.x + m.bounds.width / 2, m.height - 0.5, m.bounds.z + m.bounds.depth / 2] as [number, number, number], color: '#fffdf8', intensity: 0.35 })),
    // Atrium: cztery reflektory pod sufitem 8 m; sale: reflektor przed każdym eksponatem (jak w `exhibitSpotPosition`).
    ...([[6, 6], [18, 6], [6, 18], [18, 18]] as const).map(([x, z]) => ({ roomId: 'atrium', type: 'point' as const, position: [x, 6.4, z] as [number, number, number], color: '#ffe6c7', intensity: 1.4 })),
    ...exhibits.map(e => {
      const front = e.size[2] / 2 + 1.4
      return { roomId: e.roomId, type: 'point' as const, position: [round3(e.position[0] + Math.sin(e.yaw) * front), 3.6, round3(e.position[2] + Math.cos(e.yaw) * front)] as [number, number, number], color: '#ffe6c7', intensity: 1 }
    }),
  ]

  const layout: MuseumLayout = {
    schemaVersion: 1, generatorVersion: 1, seed: 20261203, style: 'modern-gallery',
    spawn: [12, 0, 20], rooms, modules, walls, doors, exhibits, lights,
    map: {
      rooms: rooms.map(r => ({ roomId: r.id, bounds: r.bounds })),
      passages: doors.map(d => ({ doorId: d.id, at: [d.bounds.x + d.bounds.width / 2, d.bounds.z + d.bounds.depth / 2] as [number, number] })),
    },
    collision, fallback: false,
  }
  return MuseumLayoutSchema.parse(layout)
}
