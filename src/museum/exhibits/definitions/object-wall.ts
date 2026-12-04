import type { ExhibitDefinition } from '../../../core/contracts'
import type { Statistic } from '../../../core/schema'
import { objectWallScale, representedCount } from './scale'
import { selectPreferred } from './select'
import { OBJECT_WALL_PREFERRED } from './statistic-ids'

export interface ObjectKind {
  /** Identyfikator proceduralnej geometrii (`Exhibit.geometry`). */
  readonly geometry: string
  /** Moduł siatki ściany [szerokość, wysokość] w metrach na jeden model. Pole ≤ 0,012 m² — 2000 modeli mieści się w 11 × 3 m. */
  readonly pitch: readonly [number, number]
  /** Ile modeli przypada na jednostkę statystyki (obecnie wszędzie 1: woda to szklanki/dzień, unit count — Quick). */
  readonly objectsPerUnit: number
  /**
   * Jednostki statystyki, które wolno pokazać 1 model = 1 jednostka × objectsPerUnit (D-017: ID + jednostka).
   * Inna jednostka (np. woda w litrach) to inna wielkość — bez przeliczenia na sztuki (R-01 W7).
   */
  readonly units: readonly Statistic['unit'][]
}

export const objectKinds: Readonly<Record<string, ObjectKind>> = {
  'coffee.total': { geometry: 'cup', pitch: [0.10, 0.12], objectsPerUnit: 1, units: ['count'] },
  'tea.total': { geometry: 'teacup', pitch: [0.10, 0.11], objectsPerUnit: 1, units: ['count'] },
  'water.total': { geometry: 'glass', pitch: [0.09, 0.11], objectsPerUnit: 1, units: ['count'] },
  'pizza.total': { geometry: 'pizza', pitch: [0.12, 0.10], objectsPerUnit: 1, units: ['count'] },
  'reading-pages.total': { geometry: 'page', pitch: [0.08, 0.11], objectsPerUnit: 1, units: ['page', 'count'] },
  'steps.total': { geometry: 'step', pitch: [0.09, 0.11], objectsPerUnit: 1, units: ['step', 'count'] },
  'km.total': { geometry: 'kilometre', pitch: [0.10, 0.12], objectsPerUnit: 1, units: ['km'] },
}
/** E3-03 / F-15: nieznany nawyk → żeton, nie kubek kawy. */
const fallbackKind: ObjectKind = { geometry: 'token', pitch: [0.09, 0.09], objectsPerUnit: 1, units: ['count'] }

export function objectKindFor(statisticId: string): ObjectKind {
  return objectKinds[statisticId.replace(/\.year-total$/, '.total')] ?? fallbackKind
}

/** Czy statystyka (ID + jednostka) może stać na ścianie przedmiotów; nieznane ID lub obca jednostka → nie. */
export function objectWallAccepts(statistic: Pick<Statistic, 'id' | 'unit'>): boolean {
  const kind = objectKinds[statistic.id.replace(/\.year-total$/, '.total')]
  return kind !== undefined && kind.units.includes(statistic.unit)
}

/** Liczba modeli do pokazania dla statystyki (wartość × modeli na jednostkę, zaokrąglona). */
export function objectWallCount(statistic: Pick<Statistic, 'id' | 'value'>): number {
  return representedCount(statistic.value * objectKindFor(statistic.id).objectsPerUnit)
}

const PANEL_MAX_HEIGHT = 3.0
const PANEL_PADDING = 0.2
const REMAINDER_BAY_WIDTH = 1.2
const PANEL_MIN_WIDTH = 1.6
const PANEL_MIN_HEIGHT = 1.2
export const OBJECT_WALL_CLEARANCE = 2.7 // 2,2 m przejścia + 0,5 m na cokół z pojedynczym modelem (art direction §6.1)
const round2 = (v: number) => Math.round(v * 100) / 100

export const objectWallDefinition: ExhibitDefinition = {
  type: 'object-wall',
  // Tylko dozwolone pary ID–jednostka; odrzucona statystyka (np. woda w litrach) przechodzi do kolejnej w łańcuchu albo znika.
  select: statistics => selectPreferred({ ...statistics, values: statistics.values.filter(objectWallAccepts) }, OBJECT_WALL_PREFERRED),
  measure: statistic => {
    const kind = objectKindFor(statistic.id)
    const [pw, ph] = kind.pitch
    const scale = objectWallScale(objectWallCount(statistic))
    const slots = scale.fullModels
    const rowsMax = Math.max(1, Math.floor(PANEL_MAX_HEIGHT / ph + 1e-9))
    const rows = slots === 0 ? 1 : Math.min(rowsMax, Math.max(1, Math.ceil(Math.sqrt(slots * pw / ph))))
    const cols = slots === 0 ? 1 : Math.ceil(slots / rows)
    const width = Math.max(PANEL_MIN_WIDTH, cols * pw + 2 * PANEL_PADDING + (scale.remainder > 0 ? REMAINDER_BAY_WIDTH : 0))
    const height = Math.max(PANEL_MIN_HEIGHT, rows * ph + 2 * PANEL_PADDING)
    const depth = 0.3 + 0.15 * Math.min(3, Math.log10(scale.unitsPerModel))
    return { size: [round2(width), round2(height), round2(depth)], scale, clearance: OBJECT_WALL_CLEARANCE, mount: 'wall' }
  },
}
