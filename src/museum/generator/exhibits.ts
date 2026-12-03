import type { ExhibitDefinition } from '../../core/contracts'
import type { Exhibit, LifeStatistics, Statistic } from '../../core/schema'
import type { Facing } from '../architecture'
import { exhibitDefinitions, objectKindFor } from '../exhibits/definitions'
import { footprintFor, round4, roundRect, yawForFacing } from '../layout'
import type { RoomKind } from '../rooms'

export type Measured = ReturnType<ExhibitDefinition['measure']>

export interface PlannedExhibit {
  readonly id: string
  readonly type: string
  readonly roomKind: RoomKind
  readonly statistic: Statistic
  readonly measured: Measured
  readonly geometry: string
  /** Powierzchnia wymagana razem z prześwitem (m²) — hierarchia eksponatów i dobór rozmiaru sali. */
  readonly area: number
}

/** Liczniki czasu życia → Sala Czasu; liczniki cyfrowe → Sala Cyfrowa (prefiks id statystyki, D-017). */
const TIME_COUNTERS: readonly string[] = ['sleep', 'work-study', 'movement']
const DIGITAL_COUNTERS: readonly string[] = ['screen', 'music']

/**
 * Reguła przydziału (v1): ściana przedmiotów (nawyki) → habits; oś życia (life.days) → time;
 * licznik snu/pracy-nauki/ruchu → time; licznik ekranu/muzyki → digital. Inne typy/ID → brak sali (pominięte).
 */
export function roomForExhibit(type: string, statisticId: string): RoomKind | null {
  const prefix = statisticId.split('.')[0] ?? ''
  switch (type) {
    case 'object-wall': return 'habits'
    case 'life-timeline': return 'time'
    case 'monumental-counter':
      return TIME_COUNTERS.includes(prefix) ? 'time' : DIGITAL_COUNTERS.includes(prefix) ? 'digital' : null
    default: return null
  }
}

function requiredArea(m: Measured): number {
  const [w, , d] = m.size
  const c = m.clearance
  return m.mount === 'wall' ? w * (d + c) : (w + 2 * c) * (d + 2 * c)
}

const byId = (a: { id: string }, b: { id: string }) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)

/**
 * Kroki §11.1–3: analiza statystyk przez rejestr definicji (stała kolejność), pomiar i przydział do aktywnych sal.
 * Wynik posortowany hierarchicznie: większa wymagana powierzchnia najpierw, remisy po ID.
 */
export function planExhibits(statistics: LifeStatistics, activeRooms: readonly RoomKind[]): PlannedExhibit[] {
  const out: PlannedExhibit[] = []
  for (const definition of exhibitDefinitions) {
    for (const statistic of definition.select(statistics)) {
      if (!Number.isFinite(statistic.value)) continue
      const roomKind = roomForExhibit(definition.type, statistic.id)
      if (roomKind === null || !activeRooms.includes(roomKind)) continue
      const measured = definition.measure(statistic)
      out.push({
        id: `exhibit.${definition.type}.${statistic.id}`, type: definition.type, roomKind, statistic, measured,
        geometry: definition.type === 'object-wall' ? objectKindFor(statistic.id).geometry : definition.type,
        area: requiredArea(measured),
      })
    }
  }
  return out.sort((a, b) => b.area - a.area || byId(a, b))
}

const CONFIDENCE: Readonly<Record<Statistic['kind'], Exhibit['confidence']>> = { fact: 'declared', calculated: 'derived', estimate: 'estimated' }
const ANIMATION: Readonly<Record<string, Exhibit['animation']>> = { 'object-wall': 'still', 'life-timeline': 'still', 'monumental-counter': 'loop' }

/** Buduje rekord Exhibit (§29) dla eksponatu postawionego w `center` (XZ, podłoga Y=0), przodem w kierunku `facing`. */
export function buildExhibit(plan: PlannedExhibit, roomId: string, center: readonly [number, number], facing: Facing): Exhibit {
  const { measured, statistic } = plan
  const size: [number, number, number] = [round4(measured.size[0]), round4(measured.size[1]), round4(measured.size[2])]
  const footprint = roundRect(footprintFor(center, size, facing))
  const exhibit: Exhibit = {
    schemaVersion: 1, id: plan.id, type: plan.type, roomId,
    title: `${plan.id}.title`, description: `${plan.id}.description`,
    statistic: { ...statistic, inputs: statistic.inputs.map(i => ({ ...i })) },
    confidence: CONFIDENCE[statistic.kind], geometry: plan.geometry,
    position: [round4(center[0]), 0, round4(center[1])], yaw: yawForFacing(facing), size,
    space: { footprint, clearance: measured.clearance, mount: measured.mount },
    interaction: 'inspect', animation: ANIMATION[plan.type] ?? 'still', privacy: 'private',
  }
  if (measured.scale) exhibit.scale = { ...measured.scale }
  return exhibit
}
