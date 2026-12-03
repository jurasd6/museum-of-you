import type { MuseumLayout } from '../../core/schema'

// Typy wyprowadzone ze schematu layoutu — katalog nie definiuje własnego kształtu danych.
export type Rect = MuseumLayout['collision']['solids'][number]
export type Socket = MuseumLayout['modules'][number]['sockets'][number]
export type Facing = Socket['facing']
export type Rotation = MuseumLayout['modules'][number]['rotation']
export type Point2 = readonly [x: number, z: number]
export interface Size2 { readonly width: number; readonly depth: number }

/** Stałe Modern Gallery (docs/design/art-direction-modern-gallery.md §3), 1 jednostka = 1 m. */
export const WALL_THICKNESS = 0.3
export const PORTAL_WIDTH = 3.2
export const PORTAL_HEIGHT = 3.2
/** Szerokość gniazda w siatce 1 m (schemat wymaga liczby całkowitej); otwór portalu ma PORTAL_WIDTH. */
export const SOCKET_WIDTH = 4
export const MIN_PASSAGE = 2.2

export const rotations: readonly Rotation[] = [0, 90, 180, 270]
const facings: readonly Facing[] = ['N', 'E', 'S', 'W']

/** Obrót o ćwierć obrotu zgodnie z ruchem wskazówek zegara, patrząc z góry (N→E→S→W). */
export function rotateFacing(facing: Facing, rotation: Rotation): Facing {
  const index = facings.indexOf(facing)
  return facings[(index + rotation / 90) % 4] as Facing
}

export function oppositeFacing(facing: Facing): Facing {
  return rotateFacing(facing, 180)
}

/** Rozmiar obrysu po obrocie (0/180 bez zmian, 90/270 zamienia osie). */
export function rotatedSize(size: Size2, rotation: Rotation): Size2 {
  return rotation === 90 || rotation === 270 ? { width: size.depth, depth: size.width } : { width: size.width, depth: size.depth }
}

/**
 * Obrót punktu lokalnego w obrysie `size` (minimalny narożnik w 0,0). Wynik leży w obrysie
 * `rotatedSize(size, rotation)`, również z narożnikiem w 0,0.
 */
export function rotatePoint(point: Point2, rotation: Rotation, size: Size2): [number, number] {
  const [x, z] = point
  switch (rotation) {
    case 0: return [x, z]
    case 90: return [size.depth - z, x]
    case 180: return [size.width - x, size.depth - z]
    case 270: return [z, size.width - x]
  }
}

export function rotateRect(rect: Rect, rotation: Rotation, size: Size2): Rect {
  const a = rotatePoint([rect.x, rect.z], rotation, size)
  const b = rotatePoint([rect.x + rect.width, rect.z + rect.depth], rotation, size)
  return { x: Math.min(a[0], b[0]), z: Math.min(a[1], b[1]), width: Math.abs(b[0] - a[0]), depth: Math.abs(b[1] - a[1]) }
}

export function rotateSocket(socket: Socket, rotation: Rotation, size: Size2): Socket {
  return { id: socket.id, at: rotatePoint(socket.at, rotation, size), facing: rotateFacing(socket.facing, rotation), width: socket.width }
}

export function translateRect(rect: Rect, origin: Point2): Rect {
  return { x: rect.x + origin[0], z: rect.z + origin[1], width: rect.width, depth: rect.depth }
}

export function translateSocket(socket: Socket, origin: Point2): Socket {
  return { id: socket.id, at: [socket.at[0] + origin[0], socket.at[1] + origin[1]], facing: socket.facing, width: socket.width }
}

export interface ModuleTemplate {
  readonly id: string
  /** Rola sali: atrium, galeria, hala monumentalna albo łącznik. Dozwolone rodziny sal: `museum/rooms`. */
  readonly role: 'atrium' | 'gallery' | 'hall' | 'connector'
  /** Obrys lokalny: x=0, z=0, siatka 1 m. Granice to osie ścian (ściana 0,3 m leży symetrycznie wokół granicy). */
  readonly footprint: Rect
  readonly height: number
  /** Gniazda: `at` to środek otworu na krawędzi obrysu. Id odnosi się do szablonu nieobróconego. */
  readonly sockets: readonly Socket[]
}

export interface PlacedModule {
  readonly template: string
  readonly role: ModuleTemplate['role']
  readonly rotation: Rotation
  /** Obrys w świecie (półotwarty: [x, x+width) × [z, z+depth)). */
  readonly bounds: Rect
  readonly height: number
  readonly sockets: readonly Socket[]
}

/** Ustawia szablon w świecie: obrót o ćwierć obrotu, potem przesunięcie minimalnego narożnika na `origin`. */
export function placeTemplate(template: ModuleTemplate, rotation: Rotation, origin: Point2): PlacedModule {
  const size = template.footprint
  const local = rotatedSize(size, rotation)
  return {
    template: template.id,
    role: template.role,
    rotation,
    bounds: { x: origin[0], z: origin[1], width: local.width, depth: local.depth },
    height: template.height,
    sockets: template.sockets.map(s => translateSocket(rotateSocket(s, rotation, size), origin)),
  }
}

const near = (a: number, b: number) => Math.abs(a - b) < 1e-9

/** Gniazda się łączą, gdy są współśrodkowe, mają równą szerokość i przeciwne kierunki. */
export function socketsConnect(a: Socket, b: Socket): boolean {
  return a.width === b.width && oppositeFacing(a.facing) === b.facing && near(a.at[0], b.at[0]) && near(a.at[1], b.at[1])
}

/** Czy gniazdo leży na właściwej krawędzi obrysu i mieści się w jej długości. */
export function socketOnEdge(bounds: Rect, socket: Socket): boolean {
  const [x, z] = socket.at
  const half = socket.width / 2
  const alongX = x - half >= bounds.x - 1e-9 && x + half <= bounds.x + bounds.width + 1e-9
  const alongZ = z - half >= bounds.z - 1e-9 && z + half <= bounds.z + bounds.depth + 1e-9
  switch (socket.facing) {
    case 'N': return near(z, bounds.z) && alongX
    case 'S': return near(z, bounds.z + bounds.depth) && alongX
    case 'W': return near(x, bounds.x) && alongZ
    case 'E': return near(x, bounds.x + bounds.width) && alongZ
  }
}

/** Obrys otworu drzwiowego (PORTAL_WIDTH × grubość ściany) wyśrodkowany na gnieździe. */
export function portalBounds(socket: Socket): Rect {
  const [x, z] = socket.at
  return socket.facing === 'N' || socket.facing === 'S'
    ? { x: x - PORTAL_WIDTH / 2, z: z - WALL_THICKNESS / 2, width: PORTAL_WIDTH, depth: WALL_THICKNESS }
    : { x: x - WALL_THICKNESS / 2, z: z - PORTAL_WIDTH / 2, width: WALL_THICKNESS, depth: PORTAL_WIDTH }
}
