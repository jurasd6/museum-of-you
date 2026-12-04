import { expect, it } from 'vitest'
import { buildSharePackage, encodeShareFragment, shareChoices } from '../sharing'
import { useAppStore } from './store'

/**
 * R-03 W1 / F-11: `#m=` must not wipe an in-memory private session without confirm.
 * Dexie stays untouched either way — this guards the UI/session store.
 */
it('R-03: openShareHash nie kasuje prywatnego activeSnapshot bez potwierdzenia', async () => {
  const store = useAppStore.getState()
  store.resetOnboarding()
  store.setMuseumName('Private In Progress')
  store.patchAnswers({ age: 30, coffee: { value: 1, fromAge: 20 } })
  store.finalizeOnboarding('2026-12-04')

  const privateSnap = useAppStore.getState().activeSnapshot
  expect(privateSnap?.name).toBe('Private In Progress')
  expect(useAppStore.getState().mode).toBe('private')

  const choices = shareChoices(privateSnap!).filter(s => s.id === 'coffee.total')
  const pkg = buildSharePackage(privateSnap!, {
    rooms: ['atrium'],
    publicSeed: privateSnap!.config.seed + 7,
    statistics: choices,
  })
  const fragment = await encodeShareFragment(pkg, 'https://museum.example/museum-of-you/')

  const opened = await useAppStore.getState().openShareHash(
    fragment,
    'https://museum.example/museum-of-you/',
  )

  expect(opened).toBe(false)
  expect(useAppStore.getState().pendingGuestShare).not.toBeNull()
  expect(useAppStore.getState().mode).toBe('private')
  expect(useAppStore.getState().activeSnapshot?.name).toBe('Private In Progress')

  useAppStore.getState().cancelPendingGuestShare()
  expect(useAppStore.getState().pendingGuestShare).toBeNull()
  expect(useAppStore.getState().mode).toBe('private')
  expect(useAppStore.getState().activeSnapshot?.name).toBe('Private In Progress')

  await useAppStore.getState().openShareHash(fragment, 'https://museum.example/museum-of-you/')
  expect(useAppStore.getState().confirmPendingGuestShare()).toBe(true)
  expect(useAppStore.getState().mode).toBe('guest')
  expect(useAppStore.getState().activeSnapshot).toBeNull()
  expect(useAppStore.getState().pendingGuestShare).toBeNull()
  expect(useAppStore.getState().guestSharePackage).not.toBeNull()
})

/** F-20 (R-03/E3-07 W1): uszkodzony `#m=` przy otwartym prywatnym muzeum — błąd w store, widok i sesja nietknięte. */
it('F-20: uszkodzony #m= przy prywatnym muzeum ustawia hashErrorCode i nie zmienia widoku ani sesji', async () => {
  const store = useAppStore.getState()
  store.resetOnboarding()
  store.setMuseumName('Private Keep')
  store.patchAnswers({ age: 30, coffee: { value: 1, fromAge: 20 } })
  store.finalizeOnboarding('2026-12-04')
  useAppStore.setState({ view: 'museum' })
  const seed = useAppStore.getState().activeSeed

  const opened = await useAppStore.getState().openShareHash('#m=0.1.corrupted_fragment!!!', 'https://museum.example/')

  const after = useAppStore.getState()
  expect(opened).toBe(false)
  expect(after.hashErrorCode).not.toBeNull()
  expect(after.view).toBe('museum')
  expect(after.mode).toBe('private')
  expect(after.activeSeed).toBe(seed)
  expect(after.activeSnapshot?.name).toBe('Private Keep')

  // demo/live bez snapshotu i seedu: prywatne muzeum na ekranie nadal zostaje
  useAppStore.setState({ view: 'museum', mode: 'private', activeSnapshot: null, activeSeed: null, hashErrorCode: null })
  await useAppStore.getState().openShareHash('#m=0.1.corrupted_fragment!!!', 'https://museum.example/')
  expect(useAppStore.getState().view).toBe('museum')
  expect(useAppStore.getState().hashErrorCode).not.toBeNull()

  useAppStore.getState().clearHashError()
  expect(useAppStore.getState().hashErrorCode).toBeNull()
})

/** F-21: poprawny `#m=` w otwartym prywatnym muzeum bez snapshotu/seedu (demo) — to samo potwierdzenie co F-11. */
it('F-21: poprawny #m= w prywatnym muzeum bez snapshotu/seedu wymaga potwierdzenia; anuluj zostaje, zgoda wchodzi jako gość', async () => {
  const store = useAppStore.getState()
  store.resetOnboarding()
  store.setMuseumName('Src')
  store.patchAnswers({ age: 30, coffee: { value: 1, fromAge: 20 } })
  store.finalizeOnboarding('2026-12-04')
  const snap = useAppStore.getState().activeSnapshot!
  const pkg = buildSharePackage(snap, {
    rooms: ['atrium'],
    publicSeed: snap.config.seed + 3,
    statistics: shareChoices(snap).filter(s => s.id === 'coffee.total'),
  })
  const base = 'https://museum.example/museum-of-you/'
  const fragment = await encodeShareFragment(pkg, base)

  const layout = useAppStore.getState().activeLayout
  useAppStore.setState({ view: 'museum', mode: 'private', activeSnapshot: null, activeSeed: null, pendingGuestShare: null })

  expect(await useAppStore.getState().openShareHash(fragment, base)).toBe(false)
  let s = useAppStore.getState()
  expect(s.pendingGuestShare).not.toBeNull()
  expect(s.mode).toBe('private')
  expect(s.view).toBe('museum')
  expect(s.activeLayout).toBe(layout)

  s.cancelPendingGuestShare()
  s = useAppStore.getState()
  expect(s.pendingGuestShare).toBeNull()
  expect(s.mode).toBe('private')
  expect(s.view).toBe('museum')

  await useAppStore.getState().openShareHash(fragment, base)
  expect(useAppStore.getState().confirmPendingGuestShare()).toBe(true)
  expect(useAppStore.getState().mode).toBe('guest')
})
