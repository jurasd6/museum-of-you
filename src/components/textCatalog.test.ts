// @vitest-environment jsdom
import { createElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { SLICE_ROOMS, generateLayout, makeConfig, seedFromProfile } from '../museum/generator'
import { exampleProfiles } from '../museum/generator/fixtures/profiles'
import { calculateStatistics } from '../statistics'
import { useAppStore } from '../app/store'
import { pickAtriumTopStats } from './atrium/atriumTopStats'
import { TextCatalog } from './TextCatalog'

afterEach(() => {
  cleanup()
  useAppStore.getState().setLocale('en')
})

describe('TextCatalog', () => {
  it('renders rooms and exhibits from real generateLayout without WebGL and shares panel data', () => {
    const profile = exampleProfiles[0]!.profile
    const layout = generateLayout(
      makeConfig(calculateStatistics(profile), seedFromProfile(profile), [...SLICE_ROOMS]),
    )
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
    expect(screen.getByRole('heading', { name: 'Hall of Time' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Hall of Habits' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Digital Hall' })).toBeTruthy()
    expect(screen.getByTestId('catalog-atrium-overview').textContent).toContain('Alex Museum')

    expect(screen.getByText('Wall: coffee')).toBeTruthy()
    expect(screen.getByText('Sleep Monument')).toBeTruthy()
    expect(screen.getByText('Life Timeline')).toBeTruthy()
    expect(screen.getByText('Screen Monument')).toBeTruthy()

    const editButtons = screen.getAllByRole('button', { name: 'Edit this data' })
    expect(editButtons.length).toBe(layout.exhibits.length)
    fireEvent.click(editButtons[0]!)
    expect(onEditExhibit).toHaveBeenCalledTimes(1)
  })

  it('E3-15: atrium highlights and gallery directions are text in the catalog, EN and PL', () => {
    const profile = exampleProfiles[0]!.profile
    const statistics = calculateStatistics(profile)
    const layout = generateLayout(
      makeConfig(statistics, seedFromProfile(profile), [...SLICE_ROOMS]),
    )
    const topStats = pickAtriumTopStats(statistics, 3)
    expect(topStats.length).toBeGreaterThan(0)
    const cases = [
      { locale: 'en' as const, highlights: 'The biggest numbers in your museum', galleries: 'Galleries from this atrium' },
      { locale: 'pl' as const, highlights: 'Największe liczby w Twoim muzeum', galleries: 'Sale wychodzące z atrium' },
    ]
    for (const c of cases) {
      useAppStore.getState().setLocale(c.locale)
      const view = render(createElement(TextCatalog, { layout, topStats }))
      expect(screen.getAllByText(c.highlights).length).toBeGreaterThan(0)
      expect(screen.getAllByText(c.galleries).length).toBeGreaterThan(0)
      view.unmount()
    }
  })

  it('displays calm room.empty guidance when a room has no data (example-senior without digital stats)', () => {
    const seniorProfile = exampleProfiles[1]!.profile
    const layout = generateLayout(
      makeConfig(calculateStatistics(seniorProfile), seedFromProfile(seniorProfile), [...SLICE_ROOMS]),
    )

    render(createElement(TextCatalog, { layout }))

    expect(screen.getByRole('heading', { name: 'Digital Hall' })).toBeTruthy()
    expect(screen.getAllByText(/This room is quiet for now/i).length).toBeGreaterThanOrEqual(1)
  })
})
