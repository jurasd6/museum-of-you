import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { BoxGeometry, type Group } from 'three'
import {
  RIG_CANDELA,
  SC_HERO_FILL,
  SC_HERO_SPOT,
  SC_MATRIX_FILL,
  SC_MATRIX_SPOT_A,
  SC_MATRIX_SPOT_B,
  scaleLocalLights,
} from '../../lighting'
import { getMaterials } from '../../materials'
import { Instances } from '../../../rendering/Instances'
import { MergedBoxes } from '../../../rendering/MergedBoxes'
import { DEFAULT_QUALITY } from '../../../rendering/quality'
import { getObjectModel } from './objects'
import { PlaqueStand } from './Plaque'
import { scaleRoomLayout } from './scale-layout'
import { sampleScaleTransform } from './scale-transform'
import { box, prefersReducedMotion } from './shared'
import type { ExhibitViewProps } from './types'

const hourGeo = new BoxGeometry(0.22, 0.22, 0.22)

export interface ScaleRoomApi {
  readonly activities: readonly string[]
  readonly activity: string
  selectActivity: (activity: string) => void
  selectIndex: (index: number) => void
}

declare global {
  interface Window {
    __scaleRoom?: ScaleRoomApi
  }
}

/**
 * Instalacja Scale Room WOW (E2-10 / E2-18 §6): matryca + cokół Hero 9,5 m,
 * LOD Low≤45k, światła Low=point / Med=spot+fill / High=spot+matrix.
 * Choreografia: `scaleRevealAt` / `sampleScaleReveal` (bez zmian).
 */
export function ScaleRoomView({
  exhibit,
  label,
  reducedMotion = false,
  quality = DEFAULT_QUALITY,
}: ExhibitViewProps) {
  const candidates = useMemo(
    () => (exhibit.params?.type === 'scale-room' ? exhibit.params.candidates : undefined),
    [exhibit.params],
  )
  const [index, setIndex] = useState(0)
  const [appliedIndex, setAppliedIndex] = useState(0)
  const transformStart = useRef<number | null>(null)
  const pendingIndex = useRef<number | null>(null)
  const matrixRef = useRef<Group>(null)
  const heroRef = useRef<Group>(null)
  const reduced = reducedMotion || prefersReducedMotion()
  const low = quality === 'low'
  const lightMode = scaleLocalLights(quality)

  const layout = useMemo(
    () => scaleRoomLayout(exhibit, low, appliedIndex),
    [exhibit, low, appliedIndex],
  )
  const [w, h, d] = exhibit.size

  /**
   * F-15: wnęka galerii (tył/boki/strop) w tynku — bez stalowych płyt na bokach
   * (wcześniej `steel` czytał się jak czarna pustka).
   */
  const backdrop = useMemo(() => {
    const bh = Math.max(h + 0.5, 4.2)
    const z0 = -d / 2
    const z1 = d / 2 + 0.15
    return [
      box(-w / 2 - 0.12, 0, z0 - 0.1, w / 2 + 0.12, bh, z0),
      box(-w / 2 - 0.12, 0, z0, -w / 2, bh, z1),
      box(w / 2, 0, z0, w / 2 + 0.12, bh, z1),
      box(-w / 2 - 0.12, bh - 0.1, z0 - 0.1, w / 2 + 0.12, bh, z1),
      box(-w / 2 - 0.12, 0, z0 - 0.1, w / 2 + 0.12, 0.08, z1),
    ]
  }, [w, h, d])

  /** Cienka stalowa listwa na krawędzi wnęki (nie pełne ściany). */
  const frame = useMemo(() => {
    const bh = Math.max(h + 0.5, 4.2)
    const z0 = -d / 2
    const z1 = d / 2 + 0.15
    return [
      box(-w / 2 - 0.14, 0, z0 - 0.02, -w / 2 - 0.1, bh, z1),
      box(w / 2 + 0.1, 0, z0 - 0.02, w / 2 + 0.14, bh, z1),
      box(-w / 2 - 0.14, bh - 0.04, z0 - 0.02, w / 2 + 0.14, bh, z1),
    ]
  }, [w, h, d])

  const hero = useMemo(() => {
    const s = layout.heroSize
    const z = layout.heroZ
    return [box(-s / 2, 0, z - s / 2, s / 2, 1.0, z + s / 2)]
  }, [layout.heroSize, layout.heroZ])

  const scaleStrip = useMemo(() => {
    const z0 = 2.2
    const z1 = layout.heroZ - 1.0
    return {
      rail: [box(-0.55, 0.012, z0, 0.55, 0.05, z1)],
      brass: [box(-0.02, 0.05, z0, 0.02, 0.065, z1)],
    }
  }, [layout.heroZ])

  // Matryca: LOD sceny; Hero 1:1 zawsze high (§3.15).
  const matrixModel = layout.materialHint === 'object' ? getObjectModel(layout.geometry, quality) : null
  const heroModel = layout.materialHint === 'object' ? getObjectModel(layout.geometry, 'high') : null
  const materials = getMaterials()
  const matrixMaterial =
    matrixModel?.material === 'water' && quality === 'low' ? 'waterLow' as const : matrixModel?.material

  const selectIndex = useCallback((next: number) => {
    const max = Math.max(0, (candidates?.length ?? 1) - 1)
    const clamped = Math.min(max, Math.max(0, next))
    if (clamped === index) return
    setIndex(clamped)
    pendingIndex.current = clamped
    transformStart.current = performance.now()
    if (reduced) {
      setAppliedIndex(clamped)
      pendingIndex.current = null
      transformStart.current = null
    }
  }, [candidates, index, reduced])

  const selectActivity = useCallback((activity: string) => {
    const i = candidates?.findIndex(c => c.activity === activity) ?? -1
    if (i >= 0) selectIndex(i)
  }, [candidates, selectIndex])

  useEffect(() => {
    const api: ScaleRoomApi = {
      get activities() { return (candidates ?? []).map(c => c.activity) },
      get activity() { return layout.activity },
      selectActivity,
      selectIndex,
    }
    window.__scaleRoom = api
    return () => { if (window.__scaleRoom === api) delete window.__scaleRoom }
  }, [candidates, layout.activity, selectActivity, selectIndex])

  useFrame(() => {
    const start = transformStart.current
    if (start === null) return
    const sample = sampleScaleTransform(performance.now() - start, reduced)
    if (matrixRef.current) matrixRef.current.scale.setScalar(Math.max(0.001, sample.matrixScale))
    if (heroRef.current) heroRef.current.scale.setScalar(Math.max(0.001, sample.heroOpacity))
    // Swap przy końcu fade-out; też na wejściu w `in`/`done`, gdy klatka pominie próg <0.02.
    if (
      pendingIndex.current !== null
      && (sample.phase === 'in' || sample.done || (sample.phase === 'out' && sample.matrixScale < 0.05))
    ) {
      setAppliedIndex(pendingIndex.current)
      pendingIndex.current = null
    }
    if (sample.done) {
      transformStart.current = null
      if (matrixRef.current) matrixRef.current.scale.setScalar(1)
      if (heroRef.current) heroRef.current.scale.setScalar(1)
    }
  })

  const plaqueLabel = label
    ? {
        ...label,
        title: label.title || layout.activity,
        ...(label.scaleLegend
          ? { scaleLegend: label.scaleLegend }
          : layout.unitsPerModel > 1
            ? { scaleLegend: `1 model = ${layout.unitsPerModel}` }
            : {}),
      }
    : undefined

  const heroZ = layout.heroZ
  const [hx, hy, hz] = SC_HERO_SPOT.positionOffset
  const [fx, fy, fz] = SC_HERO_FILL.positionOffset

  return (
    <group userData={{ reducedMotion: reduced, scaleReveal: 'use scaleRevealAt / sampleScaleReveal', quality }}>
      <MergedBoxes boxes={backdrop} material="wall" />
      <MergedBoxes boxes={frame} material="steel" castShadow />
      <MergedBoxes boxes={scaleStrip.rail} material="concrete" />
      <MergedBoxes boxes={scaleStrip.brass} material="brass" />

      <group ref={matrixRef}>
        {layout.materialHint === 'hour-block' ? (
          <Instances geometry={hourGeo} material="oak" positions={layout.positions} tint={0.08} castShadow />
        ) : (
          <Instances
            geometry={matrixModel!.geometry}
            material={matrixMaterial!}
            positions={layout.positions}
            scale={layout.unitsPerModel >= 100 ? 2.2 : 1}
            tint={0.07}
            castShadow
          />
        )}
      </group>

      <group ref={heroRef}>
        <MergedBoxes boxes={hero} material="plinthDark" castShadow />
        {heroModel ? (
          <mesh
            geometry={heroModel.geometry}
            material={materials[heroModel.material]}
            position={[0, 1.05, heroZ]}
            castShadow
          />
        ) : (
          <mesh position={[0, 1.15, heroZ]} material={materials.brass} castShadow>
            <boxGeometry args={[0.18, 0.18, 0.18]} />
          </mesh>
        )}

        {/* §6.2 lokalny rig Hero / matrycy. */}
        {lightMode === 'fill' && (
          <pointLight
            position={[fx, fy, heroZ + fz]}
            intensity={SC_HERO_FILL.intensity * RIG_CANDELA}
            distance={SC_HERO_FILL.distance}
            decay={2}
            color={SC_HERO_FILL.color}
          />
        )}
        {(lightMode === 'spot+fill' || lightMode === 'spot+matrix') && (
          <spotLight
            position={[hx, hy, heroZ + hz]}
            angle={SC_HERO_SPOT.angle}
            penumbra={SC_HERO_SPOT.penumbra}
            intensity={SC_HERO_SPOT.intensity * RIG_CANDELA}
            distance={SC_HERO_SPOT.distance}
            decay={2}
            color={SC_HERO_SPOT.color}
            castShadow={false}
          >
            <object3D attach="target" position={[0, SC_HERO_SPOT.targetY, heroZ]} />
          </spotLight>
        )}
        {lightMode === 'spot+fill' && (
          <pointLight
            position={[...SC_MATRIX_FILL.position]}
            intensity={SC_MATRIX_FILL.intensity * RIG_CANDELA}
            distance={SC_MATRIX_FILL.distance}
            decay={2}
            color={SC_MATRIX_FILL.color}
          />
        )}
        {lightMode === 'spot+matrix' && (
          <>
            <spotLight
              position={[...SC_MATRIX_SPOT_A.position]}
              angle={SC_MATRIX_SPOT_A.angle}
              penumbra={SC_MATRIX_SPOT_A.penumbra}
              intensity={SC_MATRIX_SPOT_A.intensity * RIG_CANDELA}
              distance={SC_MATRIX_SPOT_A.distance}
              decay={2}
              color={SC_MATRIX_SPOT_A.color}
              castShadow={false}
            >
              <object3D attach="target" position={[...SC_MATRIX_SPOT_A.target]} />
            </spotLight>
            <spotLight
              position={[...SC_MATRIX_SPOT_B.position]}
              angle={SC_MATRIX_SPOT_B.angle}
              penumbra={SC_MATRIX_SPOT_B.penumbra}
              intensity={SC_MATRIX_SPOT_B.intensity * RIG_CANDELA}
              distance={SC_MATRIX_SPOT_B.distance}
              decay={2}
              color={SC_MATRIX_SPOT_B.color}
              castShadow={false}
            >
              <object3D attach="target" position={[...SC_MATRIX_SPOT_B.target]} />
            </spotLight>
          </>
        )}
      </group>

      {plaqueLabel && <PlaqueStand label={plaqueLabel} position={[layout.heroSize / 2 + 0.55, 0, heroZ]} />}
    </group>
  )
}
