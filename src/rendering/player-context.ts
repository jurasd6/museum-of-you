import { createContext, useContext, type MutableRefObject } from 'react'
import type { PlayerState } from '../camera'

/** Aktualny stan gracza (ref, nie stan Reacta — zmienia się co klatkę); czyta go m.in. pula świateł. */
export const PlayerContext = createContext<MutableRefObject<PlayerState> | null>(null)

export function usePlayerRef(): MutableRefObject<PlayerState> {
  const ref = useContext(PlayerContext)
  if (!ref) throw new Error('usePlayerRef wymaga <MuseumScene>')
  return ref
}
