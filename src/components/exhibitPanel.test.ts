// @vitest-environment jsdom
import { createElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { quickAnswersToProfile } from '../core/quick'
import { ExhibitSchema, type Exhibit } from '../core/schema'
import { calculateStatistics } from '../statistics'
import { objectWallScale } from '../museum/exhibits/definitions'
import { useAppStore } from '../app/store'
import { ExhibitPanel } from './ExhibitPanel'

afterEach(() => {
  cleanup()
  useAppStore.getState().setLocale('en')
})

function buildCoffeeExhibit(): Exhibit {
  const stats = calculateStatistics(
    quickAnswersToProfile({ age: 25, coffee: { value: 2, fromAge: 18 } }, '2026-12-03'),
  )
  const coffee = stats.values.find(v => v.id === 'coffee.total')!
  const scale = objectWallScale(coffee.value)
  return ExhibitSchema.parse({
    schemaVersion: 1,
    id: 'exhibit-coffee',
    type: 'object-wall',
    roomId: 'room-habits',
    title: 'exhibit.object-wall.coffee.title',
    description: 'exhibit.object-wall.coffee.desc',
    statistic: coffee,
    confidence: 'estimated',
    geometry: 'cup',
    position: [0, 0, 0],
    yaw: 0,
    size: [4.2, 2.6, 0.45],
    space: {
      footprint: { x: -2.1, width: 4.2, z: -0.2, depth: 0.45 },
      clearance: 2.7,
      mount: 'wall',
    },
    interaction: 'inspect',
    animation: 'still',
    privacy: 'public',
    scale,
  })
}

function buildWorkdayExhibit(): Exhibit {
  const stats = calculateStatistics(
    quickAnswersToProfile({ 'work-study': { value: 8 } }, '2026-12-03'),
  )
  const workday = stats.values.find(v => v.id === 'work-study.workday-hours')!
  return ExhibitSchema.parse({
    schemaVersion: 1,
    id: 'exhibit-workday',
    type: 'monumental-counter',
    roomId: 'room-time',
    title: 'exhibit.monumental-counter.work-study.title',
    description: 'exhibit.monumental-counter.work-study.desc',
    statistic: workday,
    confidence: 'declared',
    geometry: 'monumental-counter',
    position: [2, 0, 0],
    yaw: 0,
    size: [3.0, 2.4, 0.8],
    space: {
      footprint: { x: 0.5, width: 3.0, z: -0.4, depth: 0.8 },
      clearance: 2.2,
      mount: 'floor',
    },
    interaction: 'inspect',
    animation: 'still',
    privacy: 'public',
  })
}

describe('ExhibitPanel', () => {
  it('renders nothing when exhibit is null', () => {
    const { container } = render(
      createElement(ExhibitPanel, {
        exhibit: null,
        onClose: vi.fn(),
        onEditData: vi.fn(),
      }),
    )
    expect(container.firstChild).toBeNull()
  })

  it('displays rounded estimate with ≈, certainty badge, scale legend 1 model = N, method with inputs, and source', () => {
    const exhibit = buildCoffeeExhibit()
    const onClose = vi.fn()
    const onEditData = vi.fn()

    render(createElement(ExhibitPanel, { exhibit, onClose, onEditData }))

    expect(screen.getByRole('dialog')).toBeTruthy()
    expect(screen.getByText('Coffee Cups Wall')).toBeTruthy()
    expect(screen.getByText('≈ 5,114')).toBeTruthy()
    expect(screen.getByText('Estimate')).toBeTruthy()
    expect(screen.getByText('1 model = 10 items')).toBeTruthy()
    expect(screen.getByText(/511 models \+ 4 remainder/)).toBeTruthy()
    expect(screen.getByText(/365\.25 = 5,114 items/)).toBeTruthy()
    expect(screen.getByText('Declared: Coffee')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Edit this data' }))
    expect(onEditData).toHaveBeenCalledWith(exhibit)

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('renders fact exhibit without ≈ and without scale legend when no multi-unit scale', () => {
    useAppStore.getState().setLocale('pl')
    const exhibit = buildWorkdayExhibit()
    render(
      createElement(ExhibitPanel, {
        exhibit,
        onClose: vi.fn(),
        onEditData: vi.fn(),
      }),
    )

    expect(screen.getByText('Monolit pracy i nauki')).toBeTruthy()
    expect(screen.getByText('8')).toBeTruthy()
    expect(screen.queryByText(/≈/)).toBeNull()
    expect(screen.getByText('Fakt')).toBeTruthy()
    expect(screen.queryByText(/1 model =/)).toBeNull()
  })
})
