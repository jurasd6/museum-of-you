import { expect, it } from 'vitest'
import { generateLayout } from '../museum/generator'
import { fixture } from './fixtures.test-data'
import { migrateSnapshot } from './index'

it.fails('R-01: po zmianie listy sal nie należy przywracać starej geometrii jako aktualnej', () => {
  const snap = fixture()
  snap.layout = generateLayout(snap.config)
  snap.config.rooms = ['atrium']
  let restored: typeof snap | undefined
  try { restored = migrateSnapshot(snap) } catch { return }
  // Poprawne reakcje: odrzucenie, odłożenie regeneracji lub odtworzenie aktualnego rzutu.
  expect(restored.layout?.rooms.map(r => r.kind) ?? ['atrium']).toEqual(['atrium'])
})
