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
