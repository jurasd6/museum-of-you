import type { MakeConfig } from '../../core/contracts'
import { MuseumConfigSchema, RoomSchema, type MuseumConfig, type MuseumLayout } from '../../core/schema'
import { validateLayout } from '../layout'
import type { RoomKind } from '../rooms'
import { assembleLayout } from './assemble'
import { planExhibits, type PlannedExhibit } from './exhibits'
import { cachedFurnisher, type Furnisher } from './furnish'
import { fallbackChoices, fitRoomPlans, planMuseum, randomChoices, roomPriority, type Choices } from './plan'
import { GENERATOR_VERSION, createRandom } from './random'

/** Sale pionowego wycinka (etap 1): atrium + Czas + Nawyki + Cyfrowa. */
export const SLICE_ROOMS: readonly RoomKind[] = ['atrium', 'time', 'habits', 'digital']
/** Sześć sal MVP (etap 2). */
export const MVP_ROOMS: readonly RoomKind[] = ['atrium', 'time', 'habits', 'digital', 'future', 'scale']
/** Maksymalna liczba deterministycznych prób przed układem awaryjnym (ARCHITECTURE §4). */
export const MAX_ATTEMPTS = 8

export type GenerationErrorCode = 'UNSUPPORTED_GENERATOR_VERSION' | 'INVALID_CONFIG' | 'FALLBACK_FAILED'

/** Błąd generatora z czytelnym kodem — UI zatrzymuje wejście do 3D i pokazuje dane tekstowo. */
export class GenerationError extends Error {
  readonly code: GenerationErrorCode
  readonly issues: readonly string[]
  constructor(code: GenerationErrorCode, issues: readonly string[]) {
    super(`${code}: ${issues.slice(0, 5).join('; ')}`)
    this.name = 'GenerationError'
    this.code = code
    this.issues = issues
  }
}

/**
 * Konfiguracja muzeum: dozwolone sale w kanonicznej kolejności (atrium zawsze), komplet statystyk, seed i wersja.
 * Rzuca błąd Zod, gdy statystyki lub seed są niepoprawne.
 */
export const makeConfig: MakeConfig = (statistics, seed, rooms) => MuseumConfigSchema.parse({
  schemaVersion: 1, generatorVersion: GENERATOR_VERSION, seed, style: 'modern-gallery',
  rooms: RoomSchema.shape.kind.options.filter(k => k === 'atrium' || rooms.includes(k)), statistics,
})

export interface GenerateOptions {
  /** Liczba prób przed układem awaryjnym (domyślnie 8; 0 wymusza fallback — do testów). */
  readonly maxAttempts?: number
}

export interface GenerationReport {
  readonly layout: MuseumLayout
  /** Numer udanej próby (0…7) albo −1 dla układu awaryjnego. */
  readonly attempt: number
  /** Powody odrzucenia kolejnych prób (pusty plan albo błędy walidatora). */
  readonly rejected: readonly (readonly string[])[]
}

interface BuildContext {
  readonly config: MuseumConfig
  readonly plansByRoom: (k: RoomKind) => readonly PlannedExhibit[]
  /** Atrium, potem sale wg priorytetu (kolejność rozmieszczania). */
  readonly order: readonly RoomKind[]
  readonly omitted: (k: RoomKind) => number
  readonly furnish: Furnisher
}

function tryBuild(ctx: BuildContext, choices: Choices, fallback: boolean): { layout: MuseumLayout | null; issues: readonly string[] } {
  const draft = planMuseum(ctx.order, ctx.plansByRoom, choices, ctx.furnish)
  if (!draft) return { layout: null, issues: ['plan: nie udało się rozmieścić sal'] }
  let layout: MuseumLayout
  try {
    layout = assembleLayout(ctx.config, draft, fallback, ctx.omitted)
  } catch (error) {
    return { layout: null, issues: [`assemble: ${error instanceof Error ? error.message : String(error)}`] }
  }
  const issues = validateLayout(layout)
  return { layout: issues.length === 0 ? layout : null, issues }
}

/** Jak `generateLayout`, ale zwraca też numer próby i powody odrzuceń (diagnostyka, testy). */
export function generateLayoutReport(input: MuseumConfig, options: GenerateOptions = {}): GenerationReport {
  const parsed = MuseumConfigSchema.safeParse(input)
  if (!parsed.success) throw new GenerationError('INVALID_CONFIG', parsed.error.issues.map(i => `${i.path.join('.')}: ${i.message}`))
  const config = parsed.data
  if (config.generatorVersion !== GENERATOR_VERSION) {
    throw new GenerationError('UNSUPPORTED_GENERATOR_VERSION', [`generatorVersion ${config.generatorVersion} ≠ ${GENERATOR_VERSION}`])
  }
  const unsafe = config.statistics.values.find(s => Math.abs(s.value) > Number.MAX_SAFE_INTEGER)
  if (unsafe) throw new GenerationError('INVALID_CONFIG', [`statistic-range: ${unsafe.id}`])
  const planned = planExhibits(config)
  const furnish = cachedFurnisher()
  const fitted = new Map(config.rooms.map(kind => [kind, fitRoomPlans(kind, planned.filter(p => p.roomKind === kind), furnish)]))
  const plansByRoom = (kind: RoomKind) => fitted.get(kind)?.plans ?? []
  const context: BuildContext = {
    config, plansByRoom, furnish, order: ['atrium', ...roomPriority(config.rooms, plansByRoom)],
    omitted: kind => fitted.get(kind)?.omitted ?? 0,
  }
  const random = createRandom(config.seed)
  const choices = randomChoices(random)
  const rejected: (readonly string[])[] = []
  const attempts = Math.max(0, Math.min(MAX_ATTEMPTS, options.maxAttempts ?? MAX_ATTEMPTS))
  for (let attempt = 0; attempt < attempts; attempt++) {
    const { layout, issues } = tryBuild(context, choices, false)
    if (layout) return { layout, attempt, rejected }
    rejected.push(issues)
  }
  const { layout, issues } = tryBuild(context, fallbackChoices, true)
  if (!layout) throw new GenerationError('FALLBACK_FAILED', issues)
  return { layout, attempt: -1, rejected }
}

/**
 * Museum Generation Engine v2 (§11, MVP): deterministyczny, zwalidowany MuseumLayout z konfiguracji (statystyki + opcjonalne `mvp`).
 * Do 8 prób z jednego strumienia `createRandom(seed)`, potem układ awaryjny „krzyż” (fallback=true).
 * Błąd fallbacku → GenerationError('FALLBACK_FAILED').
 */
export function generateLayout(config: MuseumConfig, options: GenerateOptions = {}): MuseumLayout {
  return generateLayoutReport(config, options).layout
}
