import { useEffect, useState } from 'react'

export type InputMode = 'desktop' | 'touch'

export interface InputEnvironment {
  readonly coarsePointer?: boolean
  readonly maxTouchPoints?: number
}

/**
 * Wykrywa tryb sterowania na podstawie `(pointer: coarse)` oraz `navigator.maxTouchPoints`.
 * Działa bezpiecznie w środowiskach bez DOM (SSR/Node).
 */
export function detectInputMode(env?: InputEnvironment): InputMode {
  if (env) {
    if (env.coarsePointer) return 'touch'
    if ((env.maxTouchPoints ?? 0) > 0) return 'touch'
    return 'desktop'
  }

  const hasCoarsePointer =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(pointer: coarse)').matches
      : false
  const maxTouchPoints =
    typeof navigator !== 'undefined' && typeof navigator.maxTouchPoints === 'number'
      ? navigator.maxTouchPoints
      : 0

  return hasCoarsePointer || maxTouchPoints > 0 ? 'touch' : 'desktop'
}

/**
 * Reaktywny hook zwracający `'desktop' | 'touch'`.
 * Śledzi zmianę media query `(pointer: coarse)` (np. przełączenie trybu urządzenia lub podpięcie myszy/tabletu).
 */
export function useInputMode(): InputMode {
  const [mode, setMode] = useState<InputMode>(() => detectInputMode())

  useEffect(() => {
    setMode(detectInputMode())

    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return
    }

    const mediaQuery = window.matchMedia('(pointer: coarse)')
    const handleChange = () => {
      setMode(detectInputMode())
    }

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange)
      return () => mediaQuery.removeEventListener('change', handleChange)
    }

    // Legacy Safari fallback
    mediaQuery.addListener(handleChange)
    return () => mediaQuery.removeListener(handleChange)
  }, [])

  return mode
}
