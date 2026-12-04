import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, type DirectionalLight, type Object3D, type PointLight } from 'three'
import { EYE_HEIGHT } from '../camera'
import type { MuseumLayout } from '../core/schema'
import { LIGHT_SPECS, SPOT_DISTANCE, SUN_OFFSET, lightCandidates, pickNearestLights, snapToTexel } from '../museum/lighting'
import { usePlayerRef } from './player-context'
import type { QualityPreset } from './quality'

/**
 * Three od r155 liczy światła fizycznie (bez mnożnika π), więc wartości z art direction §2 skalujemy raz,
 * a nie per światło. Tu: jedno miejsce regulacji jasności całej sceny.
 */
/** Skala fizyczna Three — lekko niższa niż 1.6, żeby atrium nie wyglądało „zabawkowo”. */
export const LIGHT_SCALE = 1.35
/** Jedna jednostka intensywności reflektora z layoutu (cd). */
export const SPOT_CANDELA = 8.5
const SHADOW_HALF_EXTENT = 18

interface SceneLightingProps {
  readonly layout: MuseumLayout
  readonly preset: QualityPreset
}

/**
 * Hemisphere (światło ogólne) + jedno Directional z cieniem (tylko Medium/High) + stała pula reflektorów
 * przydzielana najbliższym kandydatom (stała liczba świateł — bez rekompilacji shaderów).
 */
export function SceneLighting({ layout, preset }: SceneLightingProps) {
  const player = usePlayerRef()
  const sun = useRef<DirectionalLight>(null)
  const sunTarget = useRef<Object3D>(null)
  const pool = useRef<(PointLight | null)[]>([])
  const candidates = useMemo(() => lightCandidates(layout), [layout])
  const colors = useMemo(() => new Map<string, Color>(), [])

  useEffect(() => {
    if (sun.current && sunTarget.current) sun.current.target = sunTarget.current
  }, [])

  useFrame(() => {
    const p = player.current
    const eye = [p.x, EYE_HEIGHT, p.z] as const
    if (sun.current && sunTarget.current) {
      const texel = preset.shadowMapSize > 0 ? (2 * SHADOW_HALF_EXTENT) / preset.shadowMapSize : 0
      const tx = snapToTexel(p.x, texel * 4), tz = snapToTexel(p.z, texel * 4)
      sunTarget.current.position.set(tx, 0, tz)
      sun.current.position.set(tx + SUN_OFFSET[0], SUN_OFFSET[1], tz + SUN_OFFSET[2])
      sunTarget.current.updateMatrixWorld()
    }
    const picks = pickNearestLights(candidates, eye, preset.spotLights)
    pool.current.forEach((light, i) => {
      if (!light) return
      const pick = picks[i]
      if (!pick) { light.intensity = 0; return }
      light.position.set(pick.position[0], pick.position[1], pick.position[2])
      let color = colors.get(pick.color)
      if (!color) { color = new Color(pick.color); colors.set(pick.color, color) }
      light.color.copy(color)
      light.intensity = pick.intensity * SPOT_CANDELA
    })
  })

  return (
    <>
      <hemisphereLight
        args={[LIGHT_SPECS.hemisphereSky, LIGHT_SPECS.hemisphereGround, 1]}
        intensity={LIGHT_SPECS.hemisphereSkyIntensity * LIGHT_SCALE}
      />
      <directionalLight
        ref={sun}
        color={LIGHT_SPECS.sun}
        intensity={LIGHT_SPECS.sunIntensity * LIGHT_SCALE}
        position={[SUN_OFFSET[0], SUN_OFFSET[1], SUN_OFFSET[2]]}
        castShadow={preset.shadows}
        shadow-mapSize={[Math.max(1, preset.shadowMapSize), Math.max(1, preset.shadowMapSize)]}
        shadow-camera-left={-SHADOW_HALF_EXTENT}
        shadow-camera-right={SHADOW_HALF_EXTENT}
        shadow-camera-top={SHADOW_HALF_EXTENT}
        shadow-camera-bottom={-SHADOW_HALF_EXTENT}
        shadow-camera-near={1}
        shadow-camera-far={60}
        shadow-bias={LIGHT_SPECS.shadowBias}
        shadow-normalBias={0.05}
      />
      <object3D ref={sunTarget} />
      {Array.from({ length: preset.spotLights }, (_, i) => (
        <pointLight
          key={i}
          ref={light => { pool.current[i] = light }}
          color={LIGHT_SPECS.spot}
          intensity={0}
          distance={SPOT_DISTANCE}
          decay={2}
        />
      ))}
    </>
  )
}
