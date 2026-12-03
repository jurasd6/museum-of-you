import { quickAnswersToProfile } from '../core/quick'
import { MuseumLayoutSchema, type MuseumLayout, type ProfileInput } from '../core/schema'
import { objectWallScale } from '../museum/exhibits/definitions'
import { calculateStatistics } from '../statistics'

/**
 * Tymczasowy układ podglądowy używany w MuseumView wyłącznie wtedy, gdy
 * kontener nadrzędny (E1-06) nie przekaże wygenerowanego MuseumLayout.
 */
export function buildPreviewLayout(profile?: ProfileInput | null): MuseumLayout {
  const effectiveProfile =
    profile ??
    quickAnswersToProfile(
      { age: 28, coffee: { value: 2, fromAge: 19 }, sleep: { value: 7.5 }, steps: { value: 7500 } },
      '2026-12-03',
    )

  const stats = calculateStatistics(effectiveProfile)
  const life = stats.values.find(v => v.id === 'life.days')
  const coffee = stats.values.find(v => v.id === 'coffee.total')
  const sleep = stats.values.find(v => v.id === 'sleep.hours')

  const rooms = [
    {
      schemaVersion: 1 as const,
      id: 'room-atrium',
      kind: 'atrium' as const,
      bounds: { x: -8, z: -8, width: 16, depth: 16 },
      entrance: [0, 0, 5] as [number, number, number],
      privacy: 'public' as const,
    },
    {
      schemaVersion: 1 as const,
      id: 'room-time',
      kind: 'time' as const,
      bounds: { x: -24, z: -7, width: 14, depth: 14 },
      entrance: [-12, 0, 0] as [number, number, number],
      privacy: 'public' as const,
    },
    {
      schemaVersion: 1 as const,
      id: 'room-habits',
      kind: 'habits' as const,
      bounds: { x: 10, z: -7, width: 14, depth: 14 },
      entrance: [12, 0, 0] as [number, number, number],
      privacy: 'public' as const,
    },
    {
      schemaVersion: 1 as const,
      id: 'room-scale',
      kind: 'scale' as const,
      bounds: { x: -7, z: -24, width: 14, depth: 14 },
      entrance: [0, 0, -12] as [number, number, number],
      privacy: 'public' as const,
    },
  ]

  const exhibits = [
    ...(life
      ? [
          {
            schemaVersion: 1 as const,
            id: 'ex-life',
            type: 'life-timeline',
            roomId: 'room-atrium',
            title: 'exhibit.life-timeline.life.title',
            description: 'exhibit.life-timeline.life.desc',
            statistic: life,
            confidence:
              life.kind === 'fact'
                ? ('declared' as const)
                : life.kind === 'calculated'
                  ? ('derived' as const)
                  : ('estimated' as const),
            geometry: 'life-timeline',
            position: [0, 0, 0] as [number, number, number],
            yaw: 0,
            size: [7.5, 2.4, 1.2] as [number, number, number],
            space: {
              footprint: { x: -3.75, z: -0.6, width: 7.5, depth: 1.2 },
              clearance: 2.2,
              mount: 'floor' as const,
            },
            interaction: 'inspect' as const,
            animation: 'still' as const,
            privacy: 'public' as const,
          },
        ]
      : []),
    ...(sleep
      ? [
          {
            schemaVersion: 1 as const,
            id: 'ex-sleep',
            type: 'monumental-counter',
            roomId: 'room-time',
            title: 'exhibit.monumental-counter.sleep.title',
            description: 'exhibit.monumental-counter.sleep.desc',
            statistic: sleep,
            confidence: 'estimated' as const,
            geometry: 'monumental-counter',
            position: [-17, 0, 0] as [number, number, number],
            yaw: 0,
            size: [3.0, 2.8, 0.8] as [number, number, number],
            space: {
              footprint: { x: -18.5, z: -0.4, width: 3.0, depth: 0.8 },
              clearance: 2.2,
              mount: 'floor' as const,
            },
            interaction: 'inspect' as const,
            animation: 'still' as const,
            privacy: 'public' as const,
          },
        ]
      : []),
    ...(coffee
      ? [
          {
            schemaVersion: 1 as const,
            id: 'ex-coffee',
            type: 'object-wall',
            roomId: 'room-habits',
            title: 'exhibit.object-wall.coffee.title',
            description: 'exhibit.object-wall.coffee.desc',
            statistic: coffee,
            confidence: 'estimated' as const,
            geometry: 'cup',
            position: [17, 0, 0] as [number, number, number],
            yaw: 0,
            size: [4.2, 2.6, 0.45] as [number, number, number],
            space: {
              footprint: { x: 14.9, z: -0.2, width: 4.2, depth: 0.45 },
              clearance: 2.7,
              mount: 'wall' as const,
            },
            interaction: 'inspect' as const,
            animation: 'still' as const,
            privacy: 'public' as const,
            scale: objectWallScale(coffee.value),
          },
        ]
      : []),
  ]

  return MuseumLayoutSchema.parse({
    schemaVersion: 1,
    generatorVersion: 1,
    seed: 202612,
    style: 'modern-gallery',
    spawn: [0, 0, 5],
    rooms,
    modules: rooms.map(room => ({
      id: `mod-${room.kind}`,
      roomId: room.id,
      template: room.kind === 'atrium' ? 'atrium-grand' : 'gallery-standard',
      bounds: room.bounds,
      height: room.kind === 'atrium' ? 8 : 4.2,
      rotation: 0 as const,
      sockets: [],
    })),
    walls: [],
    doors: [],
    exhibits,
    lights: [],
    map: {
      rooms: rooms.map(r => ({ roomId: r.id, bounds: r.bounds })),
      passages: [
        { doorId: 'door-atrium-time', at: [-9, 0] },
        { doorId: 'door-atrium-habits', at: [9, 0] },
        { doorId: 'door-atrium-scale', at: [0, -9] },
      ],
    },
    collision: {
      origin: [-24, -24],
      cellSize: 1,
      width: 1,
      depth: 1,
      cells: [0],
      solids: [],
    },
    fallback: true,
  })
}
