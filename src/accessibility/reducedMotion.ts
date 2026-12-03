import { useEffect, useState } from 'react'

export interface ReducedMotionEnvironment {
  readonly reducedMotion?: boolean
}

/**
 * Sprawdza preferencję `prefers-reduced-motion: reduce`.
 * Bezpieczne w Node/SSR (zwraca `false`, gdy brak DOM).
 */
export function prefersReducedMotion(env?: ReducedMotionEnvironment): boolean {
  if (env?.reducedMotion !== undefined) {
    return env.reducedMotion
  }
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Hook zwracający aktywny stan ograniczonego ruchu (preferencja systemu lub jawne ustawienie aplikacji).
 */
export function useReducedMotion(userOverride?: boolean): boolean {
  const [systemReduced, setSystemReduced] = useState<boolean>(() => prefersReducedMotion())

  useEffect(() => {
    setSystemReduced(prefersReducedMotion())

    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return
    }

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const handleChange = () => setSystemReduced(mediaQuery.matches)

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange)
      return () => mediaQuery.removeEventListener('change', handleChange)
    }

    mediaQuery.addListener(handleChange)
    return () => mediaQuery.removeListener(handleChange)
  }, [])

  return userOverride ?? systemReduced
}
