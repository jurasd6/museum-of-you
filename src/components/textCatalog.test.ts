// @vitest-environment jsdom
import { createElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { quickAnswersToProfile } from '../core/quick'
import { MuseumLayoutSchema, type MuseumLayout } from '../core/schema'
import { calculateStatistics } from '../statistics'
import { objectWallScale } from '../museum/exhibits/definitions'
import { useAppStore } from '../app/store'
import { TextCatalog } from './TextCatalog'

afterEach(() => {
  cleanup()
  useAppStore.getState().setLocale('en')
})

function buildSampleLayout(): MuseumLayout {
  const stats = calculateStatistics(
    quickAnswersToProfile(
      { age: 25, coffee: { value: 2, fromAge: 18 }, sleep: { value: 7.5 } },
      '2026-12-03',
    ),
  )
  const coffee = stats.values.find(v => v.id === 'coffee.total')!
  const sleep = stats.values.find(v => v.id === 'sleep.hours')!
  const life = stats.values.find(v => v.id === 'life.days')!

  return MuseumLayoutSchema.parse({
    schemaVersion: 1,
    generatorVersion: 1,
    seed: 12345,
    style: 'modern-gallery',
    spawn: [0, 0, 0],
    rooms: [
      {
        schemaVersion: 1,
        id: 'room-atrium',
        kind: 'atrium',
        bounds: { x: -6, z: -6, width: 12, depth: 12 },
        entrance: [0, 0, 4],
        privacy: 'public',
      },
      {
        schemaVersion: 1,
        id: 'room-habits',
        kind: 'habits',
        bounds: { x: 8, z: -6, width: 12, depth: 12 },
        entrance: [8, 0, 0],
        privacy: 'public',
      },
      {
        schemaVersion: 1,
        id: 'room-time',
        kind: 'time',
        bounds: { x: -20, z: -6, width: 12, depth: 12 },
        entrance: [-8, 0, 0],
        privacy: 'public',
      },
    ],
    modules: [
      {
        id: 'mod-atrium',
        roomId: 'room-atrium',
        template: 'atrium-grand',
        bounds: { x: -6, z: -6, width: 12, depth: 12 },
        height: 4.8,
        rotation: 0,
        sockets: [],
      },
    ],
    walls: [],
    doors: [],
    exhibits: [
      {
        schemaVersion: 1,
        id: 'ex-life',
        type: 'life-timeline',
        roomId: 'room-atrium',
        title: 'exhibit.life-timeline.life.title',
        description: 'exhibit.life-timeline.life.desc',
        statistic: life,
        confidence: 'estimated',
        geometry: 'life-timeline',
        position: [0, 0, 0],
        yaw: 0,
        size: [7.5, 2.4, 1.2],
        space: {
          footprint: { x: -3.75, z: -0.6, width: 7.5, depth: 1.2 },
          clearance: 2.2,
          mount: 'floor',
        },
        interaction: 'inspect',
        animation: 'still',
        privacy: 'public',
      },
      {
        schemaVersion: 1,
        id: 'ex-coffee',
        type: 'object-wall',
        roomId: 'room-habits',
        title: 'exhibit.object-wall.coffee.title',
        description: 'exhibit.object-wall.coffee.desc',
        statistic: coffee,
        confidence: 'estimated',
        geometry: 'cup',
        position: [12, 0, 0],
        yaw: 0,
        size: [4.2, 2.6, 0.45],
        space: {
          footprint: { x: 9.9, z: -0.2, width: 4.2, depth: 0.45 },
          clearance: 2.7,
          mount: 'wall',
        },
        interaction: 'inspect',
        animation: 'still',
        privacy: 'public',
        scale: objectWallScale(coffee.value),
      },
      {
        schemaVersion: 1,
        id: 'ex-sleep',
        type: 'monumental-counter',
        roomId: 'room-time',
        title: 'exhibit.monumental-counter.sleep.title',
        description: 'exhibit.monumental-counter.sleep.desc',
        statistic: sleep,
        confidence: 'estimated',
        geometry: 'monumental-counter',
        position: [-14, 0, 0],
        yaw: 0,
        size: [3.0, 2.8, 0.8],
        space: {
          footprint: { x: -15.5, z: -0.4, width: 3.0, depth: 0.8 },
          clearance: 2.2,
          mount: 'floor',
        },
        interaction: 'inspect',
        animation: 'still',
        privacy: 'public',
      },
    ],
    lights: [],
    map: { rooms: [], passages: [] },
    collision: { origin: [-20, -6], cellSize: 1, width: 1, depth: 1, cells: [0], solids: [] },
    fallback: false,
  })
}

describe('TextCatalog', () => {
  it('renders rooms and exhibits from MuseumLayout without WebGL and shares panel data', () => {
    const layout = buildSampleLayout()
    const onEditExhibit = vi.fn()

    render(
      createElement(TextCatalog, {
        layout,
        museumTitle: 'Alex Museum',
        onEditExhibit,
      }),
    )

    expect(screen.getByRole('heading', { name: 'Text Catalog of Exhibits' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Atrium' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Hall of Habits' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Hall of Time' })).toBeTruthy()

    expect(screen.getByText('Coffee Cups Wall')).toBeTruthy()
    expect(screen.getByText('≈ 5,114')).toBeTruthy()
    expect(screen.getByText(/1 model = 10 items/)).toBeTruthy()
    expect(screen.getByText('Sleep Monument')).toBeTruthy()
    expect(screen.getByText('≈ 68,484')).toBeTruthy()
    expect(screen.getByText('Life Timeline')).toBeTruthy()
    expect(screen.getByText('≈ 9,131')).toBeTruthy()

    const editButtons = screen.getAllByRole('button', { name: 'Edit this data' })
    expect(editButtons).toHaveLength(3)
    fireEvent.click(editButtons[1]!)
    expect(onEditExhibit).toHaveBeenCalledWith(layout.exhibits[1])
  })
})
