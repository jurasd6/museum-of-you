import { SOCKET_WIDTH, type ModuleTemplate, type Socket } from './geometry'

const socket = (id: string, at: [number, number], facing: Socket['facing']): Socket => ({ id, at, facing, width: SOCKET_WIDTH })
const fourSides = (w: number, d: number): Socket[] => [
  socket('n', [w / 2, 0], 'N'), socket('e', [w, d / 2], 'E'), socket('s', [w / 2, d], 'S'), socket('w', [0, d / 2], 'W'),
]
const template = (id: string, role: ModuleTemplate['role'], width: number, depth: number, height: number, sockets: Socket[]): ModuleTemplate => ({
  id, role, footprint: { x: 0, z: 0, width, depth }, height, sockets,
})

/**
 * Katalog modułów Modern Gallery (stały porządek — zmiana wymaga podniesienia generatorVersion, D-012).
 * Wymiary w metrach, X = width (wschód), Z = depth (południe), obrys z narożnikiem w 0,0.
 */
export const moduleTemplates: readonly ModuleTemplate[] = Object.freeze([
  template('atrium-grand', 'atrium', 24, 24, 8, fourSides(24, 24)),
  template('gallery-small', 'gallery', 8, 8, 4.2, fourSides(8, 8)),
  template('gallery-standard', 'gallery', 12, 14, 4.2, fourSides(12, 14)),
  template('gallery-large', 'gallery', 16, 18, 4.2, fourSides(16, 18)),
  template('hall-monumental', 'hall', 16, 24, 8, fourSides(16, 24)),
  template('connector-straight', 'connector', 6, 8, 4.2, [socket('n', [3, 0], 'N'), socket('s', [3, 8], 'S')]),
  template('connector-corner', 'connector', 6, 6, 4.2, [socket('n', [3, 0], 'N'), socket('e', [6, 3], 'E')]),
])

export function getModuleTemplate(id: string): ModuleTemplate | undefined {
  return moduleTemplates.find(t => t.id === id)
}
