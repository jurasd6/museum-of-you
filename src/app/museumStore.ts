import { create } from 'zustand'
import type { ProfileInput } from '../core/schema'
import { BuildMuseumError, buildMuseumFromProfile, type BuildMuseumErrorCode, type BuiltMuseum } from './buildMuseum'

/**
 * Muzeum zbudowane w tej sesji: układ i statystyki żyją w pamięci (nie w localStorage).
 * `seed` przeżywa edycję odpowiedzi (D-012) i jest czyszczony dopiero przy nowym muzeum (`clear`).
 */
interface MuseumSessionState {
  museum: BuiltMuseum | null
  seed: number | null
  error: { code: BuildMuseumErrorCode; issues: readonly string[] } | null
  /** Synchronizuje seed z app store (open/finalize) — D-012 / E2-16. */
  setSeed: (seed: number | null) => void
  /** Buduje muzeum z profilu; wynik trafia do `museum` albo `error` (nigdy nie rzuca do UI). */
  build: (profile: ProfileInput) => BuiltMuseum | null
  /** Czyści wynik błędu i układ; zachowuje seed (edycja odpowiedzi, D-012). */
  clearSession: () => void
  /** Nowe muzeum od zera (landing / reset onboardingu). */
  clearAll: () => void
}

export const useMuseumStore = create<MuseumSessionState>((set, get) => ({
  museum: null,
  seed: null,
  error: null,
  setSeed: seed => set({ seed }),
  build: profile => {
    try {
      const museum = buildMuseumFromProfile(profile, get().seed ?? undefined)
      set({ museum, seed: museum.seed, error: null })
      return museum
    } catch (error) {
      const failure = error instanceof BuildMuseumError ? error : new BuildMuseumError('unexpected', [String(error)])
      console.warn('Museum build failed:', failure.message)
      set({ museum: null, error: { code: failure.code, issues: failure.issues } })
      return null
    }
  },
  clearSession: () => set({ museum: null, error: null }),
  clearAll: () => set({ museum: null, seed: null, error: null }),
}))
