import { expect, it } from 'vitest'
import { generateLayout } from '../museum/generator'
import { fixture } from './fixtures.test-data'
import { migrateSnapshot } from './index'

it('R-01: po zmianie listy sal nie należy przywracać starej geometrii jako aktualnej', () => {
  const snap = fixture()
  snap.layout = generateLayout(snap.config)
  snap.config.rooms = ['atrium']
  const restored = migrateSnapshot(snap)
  expect(restored.layout).toBeUndefined()
  expect(generateLayout(restored.config).rooms.map(r => r.kind)).toEqual(['atrium'])
  expect(snap.layout.rooms.length).toBeGreaterThan(1)
})
