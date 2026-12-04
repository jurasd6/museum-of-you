import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { BoxGeometry, type Group } from 'three'
import { getMaterials } from '../../materials'
import { Instances } from '../../../rendering/Instances'
import { MergedBoxes } from '../../../rendering/MergedBoxes'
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
 * Instalacja Scale Room WOW (E2-10): matryca + cokół Hero 9,5 m, wybór nawyku → przemiana 0,9 s,
 * reflektor 3300K na Hero. Choreografia kamery: `sampleScaleReveal` (Play Scale Reveal / Foto F).
 * Przy `reducedMotion` przemiana jest natychmiastowa.
 */
export function ScaleRoomView({ exhibit, label, reducedMotion = false }: ExhibitViewProps) {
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

  const layout = useMemo(() => scaleRoomLayout(exhibit, true, appliedIndex), [exhibit, appliedIndex])
  const [w, h, d] = exhibit.size

  const frame = useMemo(() => [
    box(-w / 2 - 0.06, 0, -d / 2 - 0.06, w / 2 + 0.06, 0.1, d / 2 + 0.06),
    box(-w / 2 - 0.05, 0.1, -d / 2 - 0.05, -w / 2, h, d / 2 + 0.05),
    box(w / 2, 0.1, -d / 2 - 0.05, w / 2 + 0.05, h, d / 2 + 0.05),
    box(-w / 2, h - 0.06, -d / 2 - 0.05, w / 2, h, d / 2 + 0.05),
  ], [w, h, d])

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

  const objectModel = layout.materialHint === 'object' ? getObjectModel(layout.geometry) : null
  const materials = getMaterials()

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
    if (sample.phase === 'out' && sample.matrixScale < 0.02 && pendingIndex.current !== null) {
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

  return (
    <group userData={{ reducedMotion: reduced, scaleReveal: 'use scaleRevealAt / sampleScaleReveal' }}>
      <MergedBoxes boxes={frame} material="steel" castShadow />
      <MergedBoxes boxes={scaleStrip.rail} material="concrete" />
      <MergedBoxes boxes={scaleStrip.brass} material="brass" />

      <group ref={matrixRef}>
        {layout.materialHint === 'hour-block' ? (
          <Instances geometry={hourGeo} material="oak" positions={layout.positions} tint={0.08} castShadow />
        ) : (
          <Instances
            geometry={objectModel!.geometry}
            material={objectModel!.material}
            positions={layout.positions}
            scale={layout.unitsPerModel >= 100 ? 2.2 : 1}
            tint={0.07}
            castShadow
          />
        )}
      </group>

      <group ref={heroRef}>
        <MergedBoxes boxes={hero} material="plinthDark" castShadow />
        {objectModel ? (
          <mesh
            geometry={objectModel.geometry}
            material={materials[objectModel.material]}
            position={[0, 1.05, layout.heroZ]}
            castShadow
          />
        ) : (
          <mesh position={[0, 1.15, layout.heroZ]} material={materials.brass} castShadow>
            <boxGeometry args={[0.18, 0.18, 0.18]} />
          </mesh>
        )}
        {/* Ciepły akcent 3300K na cokół Hero (installations-mvp §3.15). */}
        <pointLight position={[0.35, 2.8, layout.heroZ + 1.2]} intensity={14} distance={7} decay={2} color="#FFE6C7" />
      </group>

      {plaqueLabel && <PlaqueStand label={plaqueLabel} position={[layout.heroSize / 2 + 0.55, 0, layout.heroZ]} />}
    </group>
  )
}
