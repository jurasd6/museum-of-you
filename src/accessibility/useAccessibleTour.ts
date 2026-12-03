import { useCallback, useMemo, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import type { MuseumLayout } from '../core/schema'
import {
  getExhibitTourOrder,
  getNextExhibitIndex,
  navigateToExhibit,
  navigateToRoom,
  stepExhibitTour,
  type NavigationTarget,
  type TourExhibitStop,
} from './navigation'
import { useReducedMotion } from './reducedMotion'

export interface UseAccessibleTourOptions {
  readonly reducedMotion?: boolean
  readonly wrap?: boolean
  readonly onNavigate?: (target: NavigationTarget) => void
}

export interface UseAccessibleTourResult {
  readonly reducedMotion: boolean
  readonly stops: readonly TourExhibitStop[]
  readonly activeIndex: number
  readonly currentStop: TourExhibitStop | null
  readonly goToIndex: (index: number) => NavigationTarget | null
  readonly goToExhibit: (exhibitId: string) => NavigationTarget | null
  readonly goToRoom: (roomId: string) => NavigationTarget | null
  readonly next: () => NavigationTarget | null
  readonly prev: () => NavigationTarget | null
  readonly handleKeyDown: (event: Pick<ReactKeyboardEvent, 'key' | 'shiftKey' | 'preventDefault'>) => void
}

const TOUR_KEYS = new Set(['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'])

/**
 * Hook nawigacji bez FPP: umożliwia przechodzenie między kolejnymi eksponatami
 * klawiaturą (Tab / strzałki / Home / End) oraz bezpośrednie przejście do sali.
 */
export function useAccessibleTour(
  layout: MuseumLayout,
  options: UseAccessibleTourOptions = {},
): UseAccessibleTourResult {
  const reducedMotion = useReducedMotion(options.reducedMotion)
  const wrap = options.wrap ?? true

  const stops = useMemo(
    () => getExhibitTourOrder(layout, { reducedMotion }),
    [layout, reducedMotion],
  )

  const [activeIndex, setActiveIndex] = useState<number>(() => (stops.length > 0 ? 0 : -1))

  const goToIndex = useCallback(
    (index: number): NavigationTarget | null => {
      if (index < 0 || index >= stops.length) return null
      const stop = stops[index]!
      setActiveIndex(index)
      options.onNavigate?.(stop.target)
      return stop.target
    },
    [stops, options],
  )

  const goToExhibit = useCallback(
    (exhibitId: string): NavigationTarget | null => {
      const idx = stops.findIndex(stop => stop.exhibit.id === exhibitId)
      if (idx >= 0) {
        return goToIndex(idx)
      }
      const target = navigateToExhibit(layout, exhibitId, { reducedMotion })
      if (target) options.onNavigate?.(target)
      return target
    },
    [stops, layout, reducedMotion, goToIndex, options],
  )

  const goToRoom = useCallback(
    (roomId: string): NavigationTarget | null => {
      const target = navigateToRoom(layout, roomId, { reducedMotion })
      if (!target) return null
      const firstStopInRoom = stops.findIndex(stop => stop.room.id === roomId)
      if (firstStopInRoom >= 0) setActiveIndex(firstStopInRoom)
      options.onNavigate?.(target)
      return target
    },
    [layout, reducedMotion, stops, options],
  )

  const next = useCallback(() => {
    const nextIdx = getNextExhibitIndex(activeIndex, 'next', stops.length, wrap)
    return goToIndex(nextIdx)
  }, [activeIndex, stops.length, wrap, goToIndex])

  const prev = useCallback(() => {
    const prevIdx = getNextExhibitIndex(activeIndex, 'prev', stops.length, wrap)
    return goToIndex(prevIdx)
  }, [activeIndex, stops.length, wrap, goToIndex])

  const handleKeyDown = useCallback(
    (event: Pick<ReactKeyboardEvent, 'key' | 'shiftKey' | 'preventDefault'>) => {
      if (!TOUR_KEYS.has(event.key) || stops.length === 0) return
      const nextIdx = stepExhibitTour(stops, activeIndex, event.key, {
        shiftKey: event.shiftKey,
        wrap,
      })
      if (nextIdx !== activeIndex || event.key === 'Tab') {
        event.preventDefault()
      }
      if (nextIdx >= 0 && nextIdx !== activeIndex) {
        goToIndex(nextIdx)
      }
    },
    [stops, activeIndex, wrap, goToIndex],
  )

  return {
    reducedMotion,
    stops,
    activeIndex,
    currentStop: activeIndex >= 0 && activeIndex < stops.length ? stops[activeIndex]! : null,
    goToIndex,
    goToExhibit,
    goToRoom,
    next,
    prev,
    handleKeyDown,
  }
}
