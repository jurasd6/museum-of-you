import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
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
 * Scale Room WOW (E3-03 P0): ściana półek galeryjnych jak object-wall §371,
 * Hero 1:1 na dębowym cokole 9,5 m przed instalacją, jasna wnęka za półkami.
 * Transformacja przy zmianie nawyku bez zmian choreografii 9,5 s reveal.
 */
export function ScaleRoomView({
  exhibit,
  label,
  labelFor,
  reducedMotion = false,
  quality = DEFAULT_QUALITY,
  onScaleActivityChange,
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
  useEffect(() => onScaleActivityChange?.(layout.activity), [layout.activity, onScaleActivityChange])
  const [, , d] = exhibit.size
  const { frame, faceZ, shelfDepth, shelfThickness, shelves, remainderBayWidth } = layout

  /** Jasna wnęka galerii za instalacją — zakaz czarnego void (audyt §4 / F-15). */
  const backdrop = useMemo(() => {
    const bh = Math.max(frame.height + 0.4, 4.2)
    const z0 = -d / 2
    const z1 = d / 2 + 0.15
    return [
      box(-frame.width / 2 - 0.12, 0, z0 - 0.1, frame.width / 2 + 0.12, bh, z0),
      box(-frame.width / 2 - 0.12, 0, z0, -frame.width / 2, bh, z1),
      box(frame.width / 2, 0, z0, frame.width / 2 + 0.12, bh, z1),
      box(-frame.width / 2 - 0.12, bh - 0.1, z0 - 0.1, frame.width / 2 + 0.12, bh, z1),
      box(-frame.width / 2 - 0.12, 0, z0 - 0.1, frame.width / 2 + 0.12, 0.08, z1),
    ]
  }, [frame.width, frame.height, d])

  /** Stelaż: cienka rama steel + płyta nośna. */
  const steelFrame = useMemo(() => {
    const hw = frame.width / 2
    const fh = frame.height
    const z0 = faceZ - frame.depth
    return [
      box(-hw - 0.04, 0, z0, -hw, fh, faceZ),
      box(hw, 0, z0, hw + 0.04, fh, faceZ),
      box(-hw, fh - 0.04, z0, hw, fh, faceZ),
      box(-hw, 0, z0, hw, 0.04, faceZ),
    ]
  }, [frame.width, frame.height, frame.depth, faceZ])

  const shelfBoxes = useMemo(
    () => shelves.map(s => box(s.x0, s.y, faceZ, s.x1, s.y + shelfThickness, faceZ + shelfDepth)),
    [shelves, faceZ, shelfDepth, shelfThickness],
  )

  const uprights = useMemo(() => {
    const hw = frame.width / 2
    const z0 = faceZ - 0.04
    const posts = [
      box(-hw + 0.08, 0.04, z0, -hw + 0.12, frame.height - 0.04, faceZ),
      box(hw - 0.12, 0.04, z0, hw - 0.08, frame.height - 0.04, faceZ),
    ]
    if (remainderBayWidth > 0) {
      const x = hw - remainderBayWidth - 0.02
      posts.push(box(x - 0.02, 0.04, z0, x + 0.02, frame.height - 0.04, faceZ))
    }
    return posts
  }, [frame.width, frame.height, faceZ, remainderBayWidth])

  const hero = useMemo(() => {
    const s = layout.heroSize
    const z = layout.heroZ
    const ph = layout.heroPlinthHeight
    // E3-12 (audyt §3): cofnięty cokół 6 cm (cień-szczelina przy posadzce); E3-21: korpus dębowy (faktura) zamiast płaskiej czerni.
    return [
      box(-s / 2 + 0.03, 0, z - s / 2 + 0.03, s / 2 - 0.03, 0.06, z + s / 2 - 0.03),
      box(-s / 2, 0.06, z - s / 2, s / 2, ph, z + s / 2),
    ]
  }, [layout.heroSize, layout.heroZ, layout.heroPlinthHeight])

  /** Mosiężna listwa na górnej krawędzi cokołu Hero — odcina eksponat od korpusu. */
  const heroTrim = useMemo(() => {
    const s = layout.heroSize / 2 + 0.006
    const z = layout.heroZ
    const ph = layout.heroPlinthHeight
    return [box(-s, ph - 0.018, z - s, s, ph - 0.004, z + s)]
  }, [layout.heroSize, layout.heroZ, layout.heroPlinthHeight])

  const scaleStrip = useMemo(() => {
    const z0 = 2.2
    const z1 = layout.heroZ - 1.0
    return {
      rail: [box(-0.55, 0.012, z0, 0.55, 0.05, z1)],
      brass: [box(-0.02, 0.05, z0, 0.02, 0.065, z1)],
    }
  }, [layout.heroZ])

  const matrixModel = getObjectModel(layout.geometry, quality)
  const heroModel = getObjectModel(layout.geometry, 'high')
  const materials = getMaterials()
  const matrixMaterial =
    matrixModel.material === 'water' && quality === 'low' ? 'waterLow' as const : matrixModel.material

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

  // Tabliczka zawsze dotyczy AKTYWNEGO kandydata (jego statystyka, jednostka, grupa) — nie pierwszego z generatora.
  const plaqueLabel = useMemo(() => {
    if (!label) return undefined
    const candidate = layout.candidates[layout.candidateIndex]
    let base = label
    if (candidate && labelFor) {
      const represented = Math.round(candidate.statistic.value)
      base = labelFor({
        ...exhibit,
        statistic: candidate.statistic,
        scale: {
          mode: 'groups',
          unitsPerModel: layout.unitsPerModel,
          fullModels: layout.count,
          remainder: Math.max(0, represented - layout.count * layout.unitsPerModel),
        },
      })
    }
    return { ...base, title: base.title || layout.activity }
  }, [label, labelFor, exhibit, layout])

  const heroZ = layout.heroZ
  const heroY = layout.heroPlinthHeight
  const [hx, hy, hz] = SC_HERO_SPOT.positionOffset
  const [fx, fy, fz] = SC_HERO_FILL.positionOffset

  return (
    <group userData={{ reducedMotion: reduced, scaleReveal: 'use scaleRevealAt / sampleScaleReveal', quality }}>
      <MergedBoxes boxes={backdrop} material="wall" />
      <MergedBoxes boxes={steelFrame} material="steel" castShadow />
      <MergedBoxes boxes={uprights} material="steel" />
      <MergedBoxes boxes={shelfBoxes} material="oak" />
      <MergedBoxes boxes={scaleStrip.rail} material="concrete" />
      <MergedBoxes boxes={scaleStrip.brass} material="brass" />

      <group ref={matrixRef}>
        <Instances
          geometry={matrixModel.geometry}
          material={matrixMaterial}
          positions={layout.positions}
          scale={layout.itemScale}
          tint={0.07}
          castShadow
        />
      </group>

      <group ref={heroRef}>
        <MergedBoxes boxes={hero} material="oak" castShadow />
        <MergedBoxes boxes={heroTrim} material="brass" />
        <mesh
          geometry={heroModel.geometry}
          material={materials[heroModel.material]}
          position={[0, heroY, heroZ]}
          castShadow
        />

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
