import { expect, it } from 'vitest'
import { buildSharePackage, encodeShareFragment, shareChoices } from '../sharing'
import { useAppStore } from './store'

/**
 * R-03: wejście w `#m=` nie powinno kasować prywatnej sesji w pamięci bez zgody.
 * Dziś `openShareHash` zawsze ustawia `mode: 'guest'` i czyści `activeSnapshot`.
 * Dexie pozostaje nietknięte — problem dotyczy niespisanej / otwartej sesji prywatnej.
 */
it.fails(
  'R-03: openShareHash nie kasuje prywatnego activeSnapshot bez potwierdzenia',
  async () => {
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

    await useAppStore.getState().openShareHash(fragment, 'https://museum.example/museum-of-you/')

    // Pożądane: prywatna sesja zostaje albo jest odłożona; dziś jest kasowana.
    expect(useAppStore.getState().mode).toBe('private')
    expect(useAppStore.getState().activeSnapshot?.name).toBe('Private In Progress')
  },
)
