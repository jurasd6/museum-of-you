import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { futureRevealProgress } from '../../../accessibility/exhibitMotion'
import { FUTURE_HORIZONS } from '../../../statistics'
import { MergedBoxes } from '../../../rendering/MergedBoxes'
import { PlaqueStand } from './Plaque'
import { box, prefersReducedMotion } from './shared'
import type { ExhibitViewProps } from './types'

function ratePerDayFromExhibit(
  exhibit: ExhibitViewProps['exhibit'],
  years: number,
): number {
  const params = exhibit.params?.type === 'future-scenario' ? exhibit.params : undefined
  const fromInput = exhibit.statistic.inputs.find(i => i.key === 'rate')
  if (typeof fromInput?.value === 'number' && Number.isFinite(fromInput.value)) {
    return Math.max(0, fromInput.value)
  }
  if (params && years > 0) {
    return Math.max(0, exhibit.statistic.value / (years * 365.25))
  }
  return Math.max(0, params?.rate.value ?? 0)
}

/** Pięć filarów horyzontów 1–50 lat; wybrany horyzont z params.years. Przy reducedMotion / OS reduce-motion — pełna wysokość od razu. */
export function FutureScenarioView({ exhibit, label, reducedMotion = false }: ExhibitViewProps) {
  const params = exhibit.params?.type === 'future-scenario' ? exhibit.params : undefined
  const selectedYears = params?.years ?? 10
  const [w, , d] = exhibit.size
  const base = useMemo(() => [box(-w / 2, 0, -d / 2, w / 2, 0.25, d / 2)], [w, d])
  const pillarsRef = useRef<Group>(null)
  const elapsed = useRef(0)
  // Jak ScaleRoomView / AtriumSculpture: prop ustawień ∪ prefers-reduced-motion (R-02 D1).
  const reduced = reducedMotion || prefersReducedMotion()

  const pillars = useMemo(() => {
    const rate = ratePerDayFromExhibit(exhibit, selectedYears)
    const values = FUTURE_HORIZONS.map(years => Math.max(0, rate * years * 365.25))
    const max = Math.max(...values, 1)
    return FUTURE_HORIZONS.map((years, i) => {
      const value = values[i]!
      const x = -w / 2 + 0.7 + i * ((w - 1.4) / 4)
      const selected = years === selectedYears
      const h = Math.min(3.1, Math.max(0.15, 3.1 * (value / max)))
      return {
        years,
        selected,
        base: [box(x - 0.375, 0.25, -0.375, x + 0.375, 0.25 + h, 0.375)],
        glass: [
          box(
            x - (selected ? 0.5 : 0.46),
            0.25,
            -(selected ? 0.5 : 0.46),
            x + (selected ? 0.5 : 0.46),
            0.25 + h * (selected ? 1.12 : 1.08),
            selected ? 0.5 : 0.46,
          ),
        ],
      }
    })
  }, [exhibit, selectedYears, w])

  const ticks = useMemo(
    () =>
      FUTURE_HORIZONS.map((_, i) => {
        const x = -w / 2 + 0.7 + i * ((w - 1.4) / 4)
        return box(x - 0.08, 0.25, d / 2 - 0.2, x + 0.08, 0.28, d / 2 - 0.05)
      }),
    [w, d],
  )

  useFrame((_, dt) => {
    if (!pillarsRef.current) return
    // Na żywo: zmiana OS mid-session bez resetSettings też zatrzymuje narastanie.
    if (reducedMotion || prefersReducedMotion()) {
      pillarsRef.current.scale.set(1, 1, 1)
      return
    }
    elapsed.current += dt
    const p = futureRevealProgress(elapsed.current, 1.2, { reducedMotion: false })
    pillarsRef.current.scale.set(1, Math.max(0.02, p), 1)
  })

  return (
    <group userData={{ reducedMotion: reduced }}>
      <MergedBoxes boxes={base} material="plinthDark" castShadow />
      <MergedBoxes boxes={ticks} material="brass" />
      <group ref={pillarsRef} scale={reduced ? [1, 1, 1] : [1, 0.02, 1]}>
        {pillars.map(p => (
          <group key={p.years}>
            <MergedBoxes boxes={p.base} material={p.selected ? 'brass' : 'oak'} castShadow />
            <MergedBoxes boxes={p.glass} material="glass" />
          </group>
        ))}
      </group>
      {label && <PlaqueStand label={label} position={[w / 2 + 0.4, 0, d / 2]} />}
    </group>
  )
}
