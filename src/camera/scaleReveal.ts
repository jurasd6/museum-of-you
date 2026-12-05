import { useCallback, useEffect, useState } from 'react'
import type { Exhibit } from '../core/schema'
import { scaleCaptionStepAt, type ScaleCaptionStep } from '../localization/scaleCaption'
import { SCALE_REVEAL_DURATION } from '../museum/exhibits/views/scale-reveal'
import { scaleRoomLayout } from '../museum/exhibits/views/scale-layout'

/** Po ostatnim ujęciu kamera stoi jeszcze chwilę (podpis kroku 4 czytelny), potem wraca do gracza. */
export const SCALE_REVEAL_END_HOLD = 1.5
/** Reduced-motion: dwa statyczne ujęcia (krok 1, potem 4) po tyle sekund — bez lotu kamery (§6.5). */
export const SCALE_REVEAL_REDUCED_HOLD = 2.5

export interface ScaleRevealFrame {
  /** Czas choreografii podawany do `sampleScaleReveal` (s). */
  readonly t: number
  readonly step: ScaleCaptionStep
  readonly done: boolean
}

/**
 * Zegar choreografii Scale Reveal: czas od startu (s) → czas ujęcia, krok podpisu (1–4), koniec.
 * Pełny ruch: kroki 1–4 wg `scaleCaptionStepAt` w 9,5 s + 1,5 s postoju. Reduced-motion: krok 1, potem 4.
 */
export function scaleRevealFrame(elapsedSeconds: number, reducedMotion: boolean): ScaleRevealFrame {
  const e = Number.isFinite(elapsedSeconds) ? Math.max(0, elapsedSeconds) : 0
  if (reducedMotion) {
    const second = e >= SCALE_REVEAL_REDUCED_HOLD
    return { t: second ? SCALE_REVEAL_DURATION : 0, step: second ? 4 : 1, done: e >= 2 * SCALE_REVEAL_REDUCED_HOLD }
  }
  const t = Math.min(SCALE_REVEAL_DURATION, e)
  return { t, step: scaleCaptionStepAt(t), done: e >= SCALE_REVEAL_DURATION + SCALE_REVEAL_END_HOLD }
}

/** Dane podpisu dla aktywnego kandydata Scale Room (statystyka + „1 model = N”). */
export function scaleRevealSubject(
  exhibit: Exhibit,
  low: boolean,
  activity?: string,
): { readonly statistic: Exhibit['statistic']; readonly unitsPerModel: number } {
  const candidates = exhibit.params?.type === 'scale-room' ? exhibit.params.candidates : []
  const index = Math.max(0, candidates.findIndex(c => c.activity === activity))
  const layout = scaleRoomLayout(exhibit, low, index)
  return { statistic: candidates[index]?.statistic ?? exhibit.statistic, unitsPerModel: layout.unitsPerModel }
}

export interface ScaleRevealState {
  /** `performance.now()` startu (ms) — wspólny zegar podpisu (DOM) i kamery (R3F), albo null. */
  readonly startedAt: number | null
  readonly step: ScaleCaptionStep
  readonly reducedMotion: boolean
  readonly start: () => void
  readonly stop: () => void
}

/**
 * Hook odtwarzania Scale Reveal dla aplikacji: `start()` (przycisk / klawisz) uruchamia zegar,
 * `step` steruje `ScaleCaption`, `startedAt` + `reducedMotion` idą do `MuseumScene.scaleReveal` (kamera).
 * Kończy się sam po ostatnim ujęciu; `stop()` przerywa (np. Esc, wyjście z sali).
 */
export function useScaleReveal(reducedMotion: boolean): ScaleRevealState {
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [step, setStep] = useState<ScaleCaptionStep>(1)
  const start = useCallback(() => {
    setStep(1)
    setStartedAt(performance.now())
  }, [])
  const stop = useCallback(() => setStartedAt(null), [])

  useEffect(() => {
    if (startedAt === null) return
    let raf = 0
    let lastStep: ScaleCaptionStep = 1
    const tick = () => {
      const frame = scaleRevealFrame((performance.now() - startedAt) / 1000, reducedMotion)
      if (frame.done) {
        setStartedAt(null)
        return
      }
      if (lastStep !== frame.step) {
        lastStep = frame.step
        setStep(frame.step)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [startedAt, reducedMotion])

  return { startedAt, step, reducedMotion, start, stop }
}
