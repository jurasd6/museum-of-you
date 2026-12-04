import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { futureRevealProgress } from '../../../accessibility/exhibitMotion'
import { FUTURE_HORIZONS } from '../../../statistics'
import { getMaterials } from '../../materials'
import { MergedBoxes } from '../../../rendering/MergedBoxes'
import { geometryForHabit } from './habit-geometry'
import { getObjectModel } from './objects'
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

/**
 * Pięć gablot horyzontów 1–50 lat z sylwetką nawyku (audyt E3-03 §5).
 * Przy reducedMotion / OS reduce-motion — pełna wysokość od razu.
 */
export function FutureScenarioView({ exhibit, label, reducedMotion = false }: ExhibitViewProps) {
  const params = exhibit.params?.type === 'future-scenario' ? exhibit.params : undefined
  const selectedYears = params?.years ?? 10
  const activity = params?.activity ?? exhibit.statistic.id.split('.')[0] ?? 'coffee'
  const [w, , d] = exhibit.size
  const base = useMemo(() => [box(-w / 2, 0, -d / 2, w / 2, 0.25, d / 2)], [w, d])
  const banner = useMemo(
    () => [box(-2.8, 3.65, -0.08, 2.8, 4.07, 0.08)],
    [],
  )
  const pillarsRef = useRef<Group>(null)
  const elapsed = useRef(0)
  const reduced = reducedMotion || prefersReducedMotion()
  const model = useMemo(() => getObjectModel(geometryForHabit(activity), 'high'), [activity])
  const materials = getMaterials()
  // Jasne materiały (ceramika, papier, woda) znikały w szkle — ciemna stal daje kontrast.
  const silMaterial = ['ceramic', 'paper', 'water', 'waterLow'].includes(model.material) ? materials.steel : materials[model.material]

  const pillars = useMemo(() => {
    const rate = ratePerDayFromExhibit(exhibit, selectedYears)
    const values = FUTURE_HORIZONS.map(years => Math.max(0, rate * years * 365.25))
    const max = Math.max(...values, 1)
    return FUTURE_HORIZONS.map((years, i) => {
      const value = values[i]!
      const x = -w / 2 + 0.7 + i * ((w - 1.4) / 4)
      const selected = years === selectedYears
      const h = Math.min(3.1, Math.max(0.15, 3.1 * (value / max)))
      const half = selected ? 0.5 : 0.46
      // E3-08: sylwetka wypełnia gablotę (0,55–0,8 m), rośnie z horyzontem.
      const targetH = Math.min(h * 0.9, 0.55 + 0.25 * (h / 3.1))
      const silScale = Math.max(2, targetH / Math.max(0.02, model.height))
      return {
        years,
        selected,
        h,
        x,
        glass: [box(x - half, 0.25, -half, x + half, 0.25 + h * (selected ? 1.12 : 1.08), half)],
        silScale,
        silY: 0.31,
      }
    })
  }, [exhibit, selectedYears, w, model.height])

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
      <MergedBoxes boxes={banner} material="oak" />
      <MergedBoxes boxes={ticks} material="brass" />
      <group ref={pillarsRef} scale={reduced ? [1, 1, 1] : [1, 0.02, 1]}>
        {pillars.map(p => (
          <group key={p.years}>
            <MergedBoxes boxes={p.glass} material="glass" />
            <mesh
              geometry={model.geometry}
              material={silMaterial}
              position={[p.x, p.silY, 0]}
              scale={p.silScale}
              castShadow
            />
            {p.selected && (
              <mesh position={[p.x, 0.28, 0]} material={materials.brass}>
                <cylinderGeometry args={[0.22, 0.24, 0.06, 16]} />
              </mesh>
            )}
          </group>
        ))}
      </group>
      {label && <PlaqueStand label={label} position={[w / 2 + 0.4, 0, d / 2]} />}
    </group>
  )
}
