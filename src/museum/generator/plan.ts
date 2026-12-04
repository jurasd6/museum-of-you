import {
  getModuleTemplate, oppositeFacing, placeTemplate, rotateFacing, rotations, type Facing, type ModuleTemplate, type PlacedModule,
  type Rotation, type Socket,
} from '../architecture'
import { expandRect, interiorOf, rectsOverlap } from '../layout'
import { templatesForRoom, type RoomKind } from '../rooms'
import type { PlannedExhibit } from './exhibits'
import { bodiesOf, cachedFurnisher, doorApproachZones, type Furnisher, type PlacedExhibit } from './furnish'

/** Minimalny odstęp (m) między modułami, które nie są połączone drzwiami — brak wspólnych ścian i przypadkowych styków. */
export const MODULE_GAP = 1
const ATRIUM_TEMPLATE = 'atrium-grand'
const FACINGS: readonly Facing[] = ['N', 'E', 'S', 'W']

/** Warianty ramion (łańcuchy łączników między gniazdem a salą). Kolejność katalogowa — zmiana = nowa generatorVersion. */
export const ARM_OPTIONS: readonly (readonly string[])[] = [
  [], ['connector-straight'], ['connector-corner'], ['connector-straight', 'connector-corner'], ['connector-straight', 'connector-straight'],
]
export const FALLBACK_ARM = 1

export interface ModuleNode { readonly id: string; readonly roomId: string; readonly placed: PlacedModule }
export interface SocketRef { readonly moduleId: string; readonly socketId: string }
export interface Link { readonly from: SocketRef; readonly to: SocketRef; /** Gniazdo po stronie `from` (świat). */ readonly socket: Socket }
export interface RoomDraft {
  readonly kind: RoomKind
  readonly mainId: string
  /** Gniazdo sali (po jej stronie), przez które się do niej wchodzi; null dla atrium. */
  readonly doorSocket: Socket | null
  readonly exhibits: readonly PlacedExhibit[]
}
export interface Draft {
  readonly modules: readonly ModuleNode[]
  readonly links: readonly Link[]
  readonly rooms: readonly RoomDraft[]
  /** Strona atrium, przy której stoi spawn (wolna, gdy sal jest ≤ 3). */
  readonly entranceSide: Facing
}

/** Źródło decyzji przebiegu: losowe (seed) w próbach albo stałe w układzie awaryjnym. */
export interface Choices {
  entranceIndex(): number
  swapLaterals(): boolean
  sideFirst(): boolean
  armOrder(): readonly number[]
  rotationOffset(): number
}

export function randomChoices(next: () => number): Choices {
  const pick = (n: number) => Math.min(n - 1, Math.floor(next() * n))
  return {
    entranceIndex: () => pick(4),
    swapLaterals: () => next() < 0.5,
    sideFirst: () => next() < 0.5,
    armOrder: () => {
      const order = ARM_OPTIONS.map((_, i) => i)
      for (let i = order.length - 1; i > 0; i--) {
        const j = pick(i + 1)
        const t = order[i] as number
        order[i] = order[j] as number
        order[j] = t
      }
      return order
    },
    rotationOffset: () => pick(4),
  }
}

/**
 * Układ awaryjny „krzyż”: wejście od południa, sale na N/E/W(/S), prosty łącznik, bez losowania.
 * Sale ponad cztery strony atrium dochodzą do wolnych gniazd sal — wtedy także pozostałe warianty ramion, w stałej kolejności.
 */
export const fallbackChoices: Choices = {
  entranceIndex: () => 2, swapLaterals: () => false, sideFirst: () => true,
  armOrder: () => [FALLBACK_ARM, ...ARM_OPTIONS.map((_, i) => i).filter(i => i !== FALLBACK_ARM)], rotationOffset: () => 0,
}

/**
 * Kolejność sal (priorytet z danych): Scale Room naprzeciw wejścia (D-022), dalej sale z większą powierzchnią
 * instalacji, puste na końcu; remisy w kolejności kanonicznej konfiguracji.
 */
export function roomPriority(rooms: readonly RoomKind[], plansByRoom: (kind: RoomKind) => readonly PlannedExhibit[]): RoomKind[] {
  const area = (k: RoomKind) => plansByRoom(k).reduce((s, p) => s + p.area, 0)
  const weight = (k: RoomKind) => k === 'scale' && plansByRoom(k).length > 0 ? Infinity : area(k)
  return rooms.filter(k => k !== 'atrium').map((k, i) => ({ k, i, w: weight(k) }))
    .sort((a, b) => b.w - a.w || a.i - b.i).map(x => x.k)
}

/**
 * Budżet sali: instalacje muszą się zmieścić w największym szablonie przy każdym gnieździe wejścia i obu kolejnościach ścian
 * (tak samo jak w próbach i w układzie awaryjnym). Gdy się nie mieszczą, pomijamy kolejno najmniej ważną (najwyższy rank,
 * potem najmniejsza powierzchnia, potem ID). Zwraca zachowane plany i liczbę pominiętych.
 */
export function fitRoomPlans(kind: RoomKind, plans: readonly PlannedExhibit[], furnish: Furnisher = cachedFurnisher()): { plans: PlannedExhibit[]; omitted: number } {
  const templates = templatesForRoom(kind)
  const largest = [...templates].sort((a, b) => areaOf(b) - areaOf(a) || (a.id < b.id ? -1 : 1))[0]
  let kept = [...plans]
  if (!largest || kept.length === 0) return { plans: kept, omitted: 0 }
  const fitsEverywhere = (list: readonly PlannedExhibit[]) => ([0, 90] as const).every(rotation => {
    const placed = placeTemplate(largest, rotation, [0, 0])
    return placed.sockets.every(s => [true, false].every(sideFirst => furnish(placed.bounds, s, sideFirst, list, false) !== null))
  })
  while (kept.length > 0 && !fitsEverywhere(kept)) {
    const worst = [...kept].sort((a, b) => b.rank - a.rank || a.area - b.area || (a.id < b.id ? 1 : -1))[0] as PlannedExhibit
    kept = kept.filter(p => p !== worst)
  }
  return { plans: kept, omitted: plans.length - kept.length }
}

interface Candidate { readonly placed: PlacedModule; readonly socketId: string }

/** Wszystkie ustawienia szablonu, w których jedno z jego gniazd łączy się z gniazdem `anchor` (kolejność obrotów zadana). */
function attachCandidates(template: ModuleTemplate, anchor: Socket, rotationOrder: readonly Rotation[]): Candidate[] {
  const out: Candidate[] = []
  const wanted = oppositeFacing(anchor.facing)
  for (const rotation of rotationOrder) {
    const local = placeTemplate(template, rotation, [0, 0])
    for (const s of local.sockets) {
      if (s.facing !== wanted || s.width !== anchor.width) continue
      out.push({ placed: placeTemplate(template, rotation, [anchor.at[0] - s.at[0], anchor.at[1] - s.at[1]]), socketId: s.id })
    }
  }
  return out
}

function fits(placed: PlacedModule, modules: readonly ModuleNode[], anchorId: string): boolean {
  const grown = expandRect(placed.bounds, MODULE_GAP)
  return modules.every(m => m.id === anchorId ? !rectsOverlap(placed.bounds, m.placed.bounds) : !rectsOverlap(grown, m.placed.bounds))
}

const areaOf = (t: ModuleTemplate) => { const i = interiorOf(t.footprint); return i.width * i.depth }

/** Kolejność szablonów sali: od najmniejszego, który ma powierzchnię dla eksponatów i dojścia (krok §11.4), w górę. */
export function roomTemplateOrder(kind: RoomKind, plans: readonly PlannedExhibit[]): ModuleTemplate[] {
  const sorted = [...templatesForRoom(kind)].sort((a, b) => areaOf(a) - areaOf(b) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
  const needed = plans.reduce((sum, p) => sum + p.area, 0) + (plans.length > 0 ? 13.2 : 0)
  const start = sorted.findIndex(t => areaOf(t) >= needed)
  return start === -1 ? sorted.slice(-1) : sorted.slice(start)
}

interface ArmResult { readonly added: ModuleNode[]; readonly links: Link[]; readonly room: RoomDraft }

interface ArmContext {
  readonly kind: RoomKind
  readonly plans: readonly PlannedExhibit[]
  readonly template: ModuleTemplate
  readonly chain: readonly string[]
  readonly rotationOrder: readonly Rotation[]
  readonly sideFirst: boolean
  readonly strictView: boolean
  readonly furnish: Furnisher
}

function extendArm(ctx: ArmContext, modules: readonly ModuleNode[], anchor: ModuleNode, anchorSocket: Socket, index: number): ArmResult | null {
  const isRoom = index === ctx.chain.length
  const template = isRoom ? ctx.template : getModuleTemplate(ctx.chain[index] as string)
  if (!template) return null
  const id = isRoom ? `${ctx.kind}.main` : `${ctx.kind}.connector-${index + 1}`
  for (const cand of attachCandidates(template, anchorSocket, ctx.rotationOrder)) {
    if (!fits(cand.placed, modules, anchor.id)) continue
    const node: ModuleNode = { id, roomId: ctx.kind, placed: cand.placed }
    const link: Link = { from: { moduleId: anchor.id, socketId: anchorSocket.id }, to: { moduleId: id, socketId: cand.socketId }, socket: anchorSocket }
    const entry = cand.placed.sockets.find(s => s.id === cand.socketId) as Socket
    if (isRoom) {
      const exhibits = ctx.furnish(cand.placed.bounds, entry, ctx.sideFirst, ctx.plans, ctx.strictView)
      if (exhibits) return { added: [node], links: [link], room: { kind: ctx.kind, mainId: id, doorSocket: entry, exhibits } }
      continue
    }
    for (const next of cand.placed.sockets) {
      if (next.id === cand.socketId) continue
      const rest = extendArm(ctx, [...modules, node], node, next, index + 1)
      if (rest) return { added: [node, ...rest.added], links: [link, ...rest.links], room: rest.room }
    }
  }
  return null
}

const usedKey = (r: SocketRef) => `${r.moduleId}/${r.socketId}`

/**
 * Kroki §11.5–7 i 9–10: graf z atrium jako węzłem centralnym, rozmieszczenie modułów na siatce 1 m z obrotami,
 * łączenie gniazd, wyposażenie sal. Sala o najwyższym priorytecie trafia naprzeciw wejścia, kolejne na boki,
 * czwarta na stronę wejścia, dalsze do wolnych gniazd już postawionych sal. Null = próba nieudana.
 */
export function planMuseum(rooms: readonly RoomKind[], plansByRoom: (kind: RoomKind) => readonly PlannedExhibit[], choices: Choices, furnish: Furnisher = cachedFurnisher()): Draft | null {
  const atriumTemplate = getModuleTemplate(ATRIUM_TEMPLATE)
  if (!atriumTemplate) return null
  const atrium: ModuleNode = { id: 'atrium.main', roomId: 'atrium', placed: placeTemplate(atriumTemplate, 0, [0, 0]) }
  const modules: ModuleNode[] = [atrium]
  const links: Link[] = []
  const drafts: RoomDraft[] = [{ kind: 'atrium', mainId: atrium.id, doorSocket: null, exhibits: [] }]
  const entranceSide = FACINGS[choices.entranceIndex()] as Facing
  const laterals: Facing[] = [rotateFacing(entranceSide, 90), rotateFacing(entranceSide, 270)]
  if (choices.swapLaterals()) laterals.reverse()
  const sideOrder: Facing[] = [oppositeFacing(entranceSide), ...laterals, entranceSide]
  const used = new Set<string>()

  const others = rooms.filter(k => k !== 'atrium')
  for (let i = 0; i < others.length; i++) {
    const kind = others[i] as RoomKind
    const plans = plansByRoom(kind)
    const sideFirst = choices.sideFirst()
    const armOrder = choices.armOrder()
    const offset = choices.rotationOffset()
    const rotationOrder = rotations.map((_, k) => rotations[(k + offset) % 4] as Rotation)

    // Kandydaci gniazd: preferowana strona atrium, reszta stron atrium wg kolejności, potem wolne gniazda sal.
    const anchors: { node: ModuleNode; socket: Socket }[] = []
    const preferred = sideOrder[i]
    const atriumSides = preferred ? [preferred, ...sideOrder.filter(f => f !== preferred)] : sideOrder
    for (const side of atriumSides) {
      const socket = atrium.placed.sockets.find(s => s.facing === side)
      if (socket && !used.has(usedKey({ moduleId: atrium.id, socketId: socket.id }))) anchors.push({ node: atrium, socket })
    }
    for (const d of drafts) {
      if (d.kind === 'atrium') continue
      const node = modules.find(m => m.id === d.mainId) as ModuleNode
      for (const socket of node.placed.sockets) {
        if (used.has(usedKey({ moduleId: node.id, socketId: socket.id }))) continue
        // Nowe drzwi nie mogą wejść w strefę eksponatów już wyposażonej sali.
        const zone = doorApproachZones(node.placed.bounds, [socket])[0]
        if (zone && d.exhibits.some(e => bodiesOf(e).some(b => rectsOverlap(b, zone)))) continue
        anchors.push({ node, socket })
      }
    }

    let result: ArmResult | null = null
    // Najpierw rozmieszczenie z czystymi pasami widoku we wszystkich wariantach, dopiero potem bez tej preferencji.
    search: for (const strictView of [true, false]) {
      for (const anchor of anchors) {
        for (const template of roomTemplateOrder(kind, plans)) {
          for (const arm of armOrder) {
            const chain = ARM_OPTIONS[arm]
            if (!chain) continue
            result = extendArm({ kind, plans, template, chain, rotationOrder, sideFirst, strictView, furnish }, modules, anchor.node, anchor.socket, 0)
            if (result) break search
          }
        }
      }
    }
    if (!result) return null
    modules.push(...result.added)
    links.push(...result.links)
    for (const l of result.links) { used.add(usedKey(l.from)); used.add(usedKey(l.to)) }
    drafts.push(result.room)
  }
  return { modules, links, rooms: drafts, entranceSide }
}
