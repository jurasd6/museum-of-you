import type { ExhibitDefinition } from '../../core/contracts'
import { ExhibitParamsSchema, StatisticSchema, type Exhibit, type ExhibitParams, type MuseumConfig, type Statistic } from '../../core/schema'
import { activityClocks, futureScenario, scaleCandidates, scaleStory, type ObjectSize } from '../../statistics'
import type { Facing, Rect } from '../architecture'
import { getExhibitDefinition, objectKindFor, objectWallCount, objectWallScale } from '../exhibits/definitions'
import { FIXED_FOOTPRINTS, SCALE_HERO_PEDESTAL, facingVector, footprintFor, round4, roundRect, yawForFacing } from '../layout'
import type { RoomKind } from '../rooms'

export type Measured = ReturnType<ExhibitDefinition['measure']>

function definition(type: string): ExhibitDefinition {
  const found = getExhibitDefinition(type)
  if (!found) throw new Error(`Brak definicji eksponatu ${type}`)
  return found
}
const objectWallDefinition = definition('object-wall')
const lifeTimelineDefinition = definition('life-timeline')
const monumentalCounterDefinition = definition('monumental-counter')

/** Cokół przed instalacją: kwadrat `size`, środek `distance` m od środka obrysu w kierunku przodu. */
export interface PedestalSpec { readonly size: number; readonly distance: number }

export interface PlannedExhibit {
  readonly id: string
  readonly type: string
  readonly roomKind: RoomKind
  readonly statistic: Statistic
  readonly measured: Measured
  readonly geometry: string
  readonly title: string
  readonly description: string
  readonly params?: ExhibitParams
  readonly pedestal?: PedestalSpec
  readonly interaction: Exhibit['interaction']
  readonly animation: Exhibit['animation']
  /** Ważność typu (0 = najważniejszy) — przy braku miejsca w sali pomijamy najpierw najwyższy rank. */
  readonly rank: number
  /** Powierzchnia wymagana razem z prześwitem (m²) — hierarchia eksponatów i dobór rozmiaru sali. */
  readonly area: number
}

/** Cokół z pojedynczym modelem: 0,45 m, środek 0,25 m przed frontem ściany (w pasie 0,5 m ponad przejście 2,2 m). */
export const OBJECT_WALL_PEDESTAL: PedestalSpec = { size: 0.45, distance: 0.25 }
export const FUTURE_DEFAULT_YEARS = 10

const MIN_CLEARANCE = 2.2
const round2 = (v: number) => Math.round(v * 100) / 100
const clamp = (lo: number, hi: number, v: number) => Math.min(hi, Math.max(lo, v))
const byId = (a: { id: string }, b: { id: string }) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
const activityOf = (statisticId: string) => statisticId.split('.')[0] ?? statisticId

const RANK: Readonly<Record<string, number>> = {
  'scale-room': 0, 'future-scenario': 0, 'object-wall': 1, 'wall-of-days': 1, 'life-timeline': 1, 'screen-wall': 1,
  'monumental-counter': 2, 'week-168': 2, hourglass: 2, 'hours-corridor': 2,
  'activity-clocks': 3, 'cinema-screen': 3, 'object-stack': 3, 'physical-comparison': 4, 'spatial-chart': 4, 'method-kiosk': 4,
}
/** Tabliczka całej instalacji, nie jednej aktywności. */
const COLLECTION_TYPES = new Set(['wall-of-days', 'week-168', 'hourglass', 'activity-clocks', 'cinema-screen', 'spatial-chart', 'scale-room'])
const ANIMATION: Readonly<Record<string, Exhibit['animation']>> = {
  'monumental-counter': 'loop', hourglass: 'loop', 'activity-clocks': 'loop', 'screen-wall': 'loop', 'cinema-screen': 'loop',
  'week-168': 'on-activate', 'future-scenario': 'on-activate', 'scale-room': 'on-activate', 'physical-comparison': 'on-activate',
}
const ACTIVATE = new Set(['future-scenario', 'scale-room', 'method-kiosk'])

const TIME_COUNTERS: readonly string[] = ['sleep', 'work-study', 'movement']
const DIGITAL_COUNTERS: readonly string[] = ['screen', 'music']
const STACK_ACTIVITIES: readonly [string, 'stack' | 'volume'][] = [['reading-pages', 'stack'], ['water', 'volume'], ['coffee', 'stack']]

/** Granice modelu w muzeum (pitch ściany przedmiotów), nie pomiar prawdziwego przedmiotu. */
function modelSize(statisticId: string): ObjectSize {
  const [w, h] = objectKindFor(statisticId).pitch
  return { width: w, height: h, depth: w }
}

/** Musi odpowiadać układowi rzędów w `objectWallDefinition.measure`. */
function objectWallColumns(statistic: Statistic): number {
  const [pw, ph] = objectKindFor(statistic.id).pitch
  const slots = objectWallScale(objectWallCount(statistic)).fullModels
  if (slots === 0) return 1
  const rowsMax = Math.max(1, Math.floor(3.0 / ph + 1e-9))
  const rows = Math.min(rowsMax, Math.max(1, Math.ceil(Math.sqrt(slots * pw / ph))))
  return clamp(1, 256, Math.ceil(slots / rows))
}

function requiredArea(m: Measured, pedestal?: PedestalSpec): number {
  const [w, , d] = m.size
  const c = m.clearance
  const base = m.mount === 'wall' ? w * (d + c) : (w + 2 * c) * (d + 2 * c)
  return base + (pedestal && pedestal.distance > d / 2 + c ? (pedestal.size + 2 * MIN_CLEARANCE) ** 2 : 0)
}

const floor = (w: number, h: number, d: number, clearance = MIN_CLEARANCE): Measured =>
  ({ size: [round2(w), round2(h), round2(d)], clearance, mount: 'floor' })
const wall = (w: number, h: number, d: number, clearance = MIN_CLEARANCE): Measured =>
  ({ size: [round2(w), round2(h), round2(d)], clearance, mount: 'wall' })

interface Draft {
  type: string
  roomKind: RoomKind
  statistic: Statistic
  measured: Measured
  geometry?: string
  params?: ExhibitParams
  pedestal?: PedestalSpec
  /** Sufiks ID i kluczy i18n zamiast domyślnego (np. sala dla kiosku). */
  key?: string
}

function plan(d: Draft): PlannedExhibit {
  const idPart = d.key ?? d.statistic.id
  const sliceType = d.type === 'life-timeline' || d.type === 'monumental-counter' || d.type === 'object-wall'
  const textBase = sliceType ? `exhibit.${d.type}.${d.statistic.id}` : d.key !== undefined ? `exhibit.${d.type}.${d.key}`
    : COLLECTION_TYPES.has(d.type) ? `exhibit.${d.type}` : `exhibit.${d.type}.${activityOf(d.statistic.id)}`
  return {
    id: `exhibit.${d.type}.${idPart}`, type: d.type, roomKind: d.roomKind, statistic: d.statistic, measured: d.measured,
    geometry: d.geometry ?? d.type, title: `${textBase}.title`, description: `${textBase}.description`,
    ...(d.params && { params: d.params }), ...(d.pedestal && { pedestal: d.pedestal }),
    interaction: ACTIVATE.has(d.type) ? 'activate' : 'inspect', animation: ANIMATION[d.type] ?? 'still',
    rank: RANK[d.type] ?? 5, area: requiredArea(d.measured, d.pedestal),
  }
}

const largest = (stats: readonly Statistic[]) => [...stats].sort((a, b) => b.value - a.value || byId(a, b))[0]

/**
 * Kroki §11.1–3 (v2, 16 typów instalacji + rzeźba w `layout.sculpture`): analiza statystyk i projekcji `config.mvp`,
 * pomiar i przydział do aktywnych sal (installations-mvp §3). Brak danych → brak instalacji, nigdy fikcyjna tabliczka.
 * Reguła przydziału:
 * - habits: ściana przedmiotów dla każdego nawyku; stos dla pierwszego z czytanie/woda/kawa; porównanie fizyczne
 *   (gdy habits nieaktywna — w scale) dla pierwszego nawyku z udokumentowanym odniesieniem;
 * - time: oś życia, ściana dni, tydzień 168 h, klepsydra (projekcje mvp), zegary aktywności, licznik największego z sen/praca/ruch;
 * - digital: ściana ekranów (ekran), korytarz godzin (muzyka, inaczej ekran), licznik większego z ekran/muzyka,
 *   sala kinowa (stawki ekran/muzyka/praca), wykres przestrzenny (roczne godziny ≥ 2 aktywności, w tym cyfrowa);
 * - future: scenariusz dla pierwszego kandydata skali ze stawką > 0, kiosk tej aktywności;
 * - scale: instalacja Scale Room z kandydatów skali, kiosk wyboru nawyku.
 * Wynik posortowany hierarchicznie: większa wymagana powierzchnia najpierw, remisy po ID.
 */
export function planExhibits(config: Pick<MuseumConfig, 'statistics' | 'rooms' | 'mvp'>): PlannedExhibit[] {
  const { statistics, rooms, mvp } = config
  const active = (k: RoomKind) => rooms.includes(k)
  const stat = (id: string) => statistics.values.find(s => s.id === id && Number.isFinite(s.value))
  const out: PlannedExhibit[] = []
  const walls = objectWallDefinition.select(statistics).filter(s => Number.isFinite(s.value))

  if (active('habits')) {
    for (const s of walls) {
      const measured = objectWallDefinition.measure(s)
      out.push(plan({ type: 'object-wall', roomKind: 'habits', statistic: s, measured, geometry: objectKindFor(s.id).geometry,
        params: { type: 'object-wall', columns: objectWallColumns(s) },
        pedestal: { size: OBJECT_WALL_PEDESTAL.size, distance: measured.size[2] / 2 + OBJECT_WALL_PEDESTAL.distance } }))
    }
    for (const [activity, arrangement] of STACK_ACTIVITIES) {
      const s = walls.find(w => activityOf(w.id) === activity && w.value > 0)
      if (!s) continue
      const height = clamp(1.6, 3.2, 1.6 + 0.4 * Math.max(0, Math.log10(s.value) - 3))
      out.push(plan({ type: 'object-stack', roomKind: 'habits', statistic: s, measured: { ...floor(2.4, height, 2.4), scale: objectWallScale(objectWallCount(s)) },
        geometry: objectKindFor(s.id).geometry, params: { type: 'object-stack', arrangement } }))
      break
    }
  }
  const comparisonRoom: RoomKind | null = active('habits') ? 'habits' : active('scale') ? 'scale' : null
  if (comparisonRoom) {
    for (const s of walls) {
      if (!(s.value > 0)) continue
      const story = scaleStory(s, modelSize(s.id))
      if (!story.some(x => x.source.startsWith('ref.') && x.source !== 'ref.group-of-ten')) continue
      out.push(plan({ type: 'physical-comparison', roomKind: comparisonRoom, statistic: s, measured: floor(6.0, 1.4, 1.6),
        params: { type: 'physical-comparison', scaleStory: story.slice(0, 4) } }))
      break
    }
  }

  if (active('time')) {
    for (const s of lifeTimelineDefinition.select(statistics)) {
      out.push(plan({ type: 'life-timeline', roomKind: 'time', statistic: s, measured: lifeTimelineDefinition.measure(s),
        ...(mvp?.timeline && { params: mvp.timeline }) }))
    }
    const days = stat('life.days')
    if (days && mvp?.days) out.push(plan({ type: 'wall-of-days', roomKind: 'time', statistic: days, measured: wall(8.45, 2.8, 0.2), params: mvp.days }))
    const topRate = (activities: readonly { activity: string }[]) =>
      largest(activities.map(a => stat(`${a.activity}.rate`)).filter((s): s is Statistic => s !== undefined))
    const weekStat = mvp?.week && topRate(mvp.week.activities)
    if (mvp?.week && weekStat) out.push(plan({ type: 'week-168', roomKind: 'time', statistic: weekStat, measured: floor(2.8, 2.2, 2.4), params: mvp.week }))
    const glassStat = mvp?.hourglass && topRate(mvp.hourglass.activities)
    if (mvp?.hourglass && glassStat) out.push(plan({ type: 'hourglass', roomKind: 'time', statistic: glassStat, measured: floor(1.8, 3.2, 1.8), params: mvp.hourglass }))
    const clocks = activityClocks(statistics).slice(0, 256)
    const clockStat = largest(clocks.map(c => c.statistic))
    if (clockStat) {
      out.push(plan({ type: 'activity-clocks', roomKind: 'time', statistic: clockStat, measured: wall(3.2, 2.2, 0.25),
        params: { type: 'activity-clocks', clocks } }))
    }
    const counter = largest(monumentalCounterDefinition.select(statistics).filter(s => TIME_COUNTERS.includes(activityOf(s.id))))
    if (counter) out.push(counterPlan(counter, 'time'))
  }

  if (active('digital')) {
    const screen = stat('screen.hours') ?? stat('screen.year-hours')
    const music = stat('music.hours') ?? stat('music.year-hours')
    if (screen) {
      const unit = [100, 500, 1000, 5000, 10000, 50000, 100000].find(u => screen.value / u <= 128) ?? 1e6
      const panels = clamp(1, 128, Math.ceil(screen.value / unit))
      out.push(plan({ type: 'screen-wall', roomKind: 'digital', statistic: screen, measured: wall(4.8 + 3.2 * panels / 128, 3.0, 0.35),
        params: { type: 'screen-wall', panels } }))
    }
    const corridor = music ?? screen
    if (corridor) {
      const [w, d] = FIXED_FOOTPRINTS['hours-corridor'] as readonly [number, number]
      out.push(plan({ type: 'hours-corridor', roomKind: 'digital', statistic: corridor, measured: floor(w, 2.8, d),
        params: { type: 'hours-corridor', sections: clamp(8, 16, Math.ceil(corridor.value / 1000)) } }))
    }
    const counter = largest(monumentalCounterDefinition.select(statistics).filter(s => DIGITAL_COUNTERS.includes(activityOf(s.id))))
    if (counter) out.push(counterPlan(counter, 'digital'))
    const chapters = ['screen', 'music', 'work-study'].map(a => stat(`${a}.rate`)).filter((s): s is Statistic => s?.unit === 'hour')
    if (chapters[0] && chapters.some(c => DIGITAL_COUNTERS.includes(activityOf(c.id)))) {
      out.push(plan({ type: 'cinema-screen', roomKind: 'digital', statistic: chapters[0], measured: wall(4.0, 2.6, 0.4, 2.4),
        params: { type: 'cinema-screen', chapters } }))
    }
    const columns = statistics.values.filter(s => s.unit === 'hour' && s.id.endsWith('.year-hours') && s.value > 0)
      .sort((a, b) => b.value - a.value || byId(a, b)).slice(0, 32)
    if (columns[0] && columns.length >= 2 && columns.some(c => DIGITAL_COUNTERS.includes(activityOf(c.id)))) {
      out.push(plan({ type: 'spatial-chart', roomKind: 'digital', statistic: columns[0], measured: floor(3.2, 2.2, 2.2),
        params: { type: 'spatial-chart', columns } }))
    }
  }

  const candidates = scaleCandidates(statistics)
  if (active('future')) {
    const activities = [...candidates.map(c => c.activity),
      ...statistics.values.filter(s => s.id.endsWith('.rate')).map(s => s.id.slice(0, -5)).sort()]
    const activity = activities.find(a => (stat(`${a}.rate`)?.value ?? 0) > 0)
    const rate = activity !== undefined ? stat(`${activity}.rate`) : undefined
    const scenario = activity !== undefined ? futureScenario(statistics, activity, FUTURE_DEFAULT_YEARS) : undefined
    if (activity !== undefined && rate && scenario) {
      const [w, d] = FIXED_FOOTPRINTS['future-scenario'] as readonly [number, number]
      const max = rate.value * 3
      // Pełny pierścień 2,4 m nie mieści 7 m w 11,7 m wnętrza gallery-standard; 2,3 m wciąż > MIN_PASSAGE.
      out.push(plan({ type: 'future-scenario', roomKind: 'future', statistic: scenario, measured: floor(w, 3.4, d, 2.3),
        params: { type: 'future-scenario', activity, rate, years: FUTURE_DEFAULT_YEARS, slider: { min: 0, max, step: max / 100 } } }))
      out.push(plan({ type: 'method-kiosk', roomKind: 'future', statistic: rate, measured: floor(1.4, 1.55, 0.8), key: 'future',
        params: { type: 'method-kiosk', activity } }))
    }
  }
  if (active('scale') && candidates[0]) {
    const [w, d] = FIXED_FOOTPRINTS['scale-room'] as readonly [number, number]
    const first = candidates[0]
    out.push(plan({ type: 'scale-room', roomKind: 'scale', statistic: first.statistic, measured: wall(w, 6.8, d, 2.5),
      pedestal: SCALE_HERO_PEDESTAL, params: { type: 'scale-room', candidates: candidates.slice(0, 32) } }))
    out.push(plan({ type: 'method-kiosk', roomKind: 'scale', statistic: first.statistic, measured: floor(1.4, 1.55, 0.8), key: 'scale',
      params: { type: 'method-kiosk', activity: first.activity } }))
  }
  return out.sort((a, b) => b.area - a.area || byId(a, b))
}

function counterPlan(s: Statistic, roomKind: RoomKind): PlannedExhibit {
  return plan({ type: 'monumental-counter', roomKind, statistic: s, measured: monumentalCounterDefinition.measure(s),
    params: { type: 'monumental-counter', comparisons: scaleStory(s).slice(0, 4) } })
}

/** Obrys cokołu dla eksponatu o obrysie `footprint` zwróconego przodem w `facing`. */
export function pedestalRect(footprint: Rect, facing: Facing, spec: PedestalSpec): Rect {
  const [vx, vz] = facingVector(facing)
  const cx = footprint.x + footprint.width / 2 + vx * spec.distance
  const cz = footprint.z + footprint.depth / 2 + vz * spec.distance
  return { x: cx - spec.size / 2, z: cz - spec.size / 2, width: spec.size, depth: spec.size }
}

const CONFIDENCE: Readonly<Record<Statistic['kind'], Exhibit['confidence']>> = { fact: 'declared', calculated: 'derived', estimate: 'estimated' }

/** Buduje rekord Exhibit (§29) dla eksponatu postawionego w `center` (XZ, podłoga Y=0), przodem w kierunku `facing`. */
export function buildExhibit(p: PlannedExhibit, roomId: string, center: readonly [number, number], facing: Facing): Exhibit {
  const { measured, statistic } = p
  const size: [number, number, number] = [round4(measured.size[0]), round4(measured.size[1]), round4(measured.size[2])]
  const footprint = roundRect(footprintFor(center, size, facing))
  const exhibit: Exhibit = {
    schemaVersion: 1, id: p.id, type: p.type, roomId, title: p.title, description: p.description,
    statistic: StatisticSchema.parse(statistic), confidence: CONFIDENCE[statistic.kind], geometry: p.geometry,
    position: [round4(center[0]), 0, round4(center[1])], yaw: yawForFacing(facing), size,
    space: {
      footprint, ...(p.pedestal && { pedestalFootprint: roundRect(pedestalRect(footprint, facing, p.pedestal)) }),
      clearance: measured.clearance, mount: measured.mount,
    },
    ...(p.params && { params: ExhibitParamsSchema.parse(p.params) }),
    interaction: p.interaction, animation: p.animation, privacy: 'private',
  }
  if (measured.scale) exhibit.scale = { ...measured.scale }
  return exhibit
}
