// @vitest-environment jsdom
import { createElement } from 'react'
import { afterEach, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useAppStore } from '../app/store'
import { createMuseumSceneLabels } from '../app/museumLabels'
import { buildMuseum } from '../app/buildMuseum'
import { travelDestination } from '../museum/navigation'
import { MuseumView } from './MuseumView'

afterEach(() => {
  cleanup()
  useAppStore.getState().setLocale('en')
})

function blockRoomInterior(layout: ReturnType<typeof buildMuseum>['layout'], roomId: string) {
  const room = layout.rooms.find(r => r.id === roomId)!
  const b = room.bounds
  layout.collision.solids = [
    ...layout.collision.solids,
    { x: b.x, z: b.z, width: b.width, depth: b.depth },
  ]
}

it.fails('E1-08: mapa nie zmienia etykiety sali, gdy teleport nie ma wolnego miejsca', () => {
  const built = buildMuseum({ coffee: { value: 2, fromAge: 18 }, age: 25 }, '2026-12-04')
  const habits = built.layout.rooms.find(r => r.kind === 'habits')!
  blockRoomInterior(built.layout, habits.id)
  expect(travelDestination(built.layout, habits.id)).toBeUndefined()

  render(
    createElement(MuseumView, {
      layout: built.layout,
      onEditAnswers: () => {},
      onExitHome: () => {},
    }),
  )

  expect(screen.getByTestId('hud-room-label').textContent).toBe('Atrium')
  fireEvent.keyDown(window, { key: 'm' })
  fireEvent.click(screen.getByTestId(`map-room-${habits.id}`))
  // Poprawne: bez udanego teleportu HUD zostaje w atrium.
  expect(screen.getByTestId('hud-room-label').textContent).toBe('Atrium')
})

it.fails('E1-08: katalog bez WebGL nie obiecuje powrotu do 3D', () => {
  const built = buildMuseum({}, '2026-12-04')
  const labels = createMuseumSceneLabels('en', n => String(n))
  render(
    createElement(MuseumView, {
      layout: built.layout,
      liveScene: labels,
      onEditAnswers: () => {},
      onExitHome: () => {},
    }),
  )

  expect(screen.getByTestId('museum-no-webgl')).toBeTruthy()
  fireEvent.click(screen.getByTestId('museum-no-webgl-catalog'))
  expect(screen.getByTestId('museum-catalog-overlay')).toBeTruthy()
  expect(screen.queryByRole('button', { name: /3D/i })).toBeNull()
})
