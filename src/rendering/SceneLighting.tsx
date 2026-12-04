import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, type DirectionalLight, type HemisphereLight, type Object3D, type PointLight } from 'three'
import { EYE_HEIGHT } from '../camera'
import type { MuseumLayout } from '../core/schema'
import {
  ATR_AMBIENT,
  LIGHT_SPECS,
  SPOT_DISTANCE,
  ambientForRoomKind,
  lightCandidates,
  pickNearestLights,
  snapToTexel,
  sunIntensityFor,
} from '../museum/lighting'
import { roomAt } from '../museum/navigation'
import { usePlayerRef } from './player-context'
import type { Quality, QualityPreset } from './quality'

/**
 * Three od r155 liczy światła fizycznie (bez mnożnika π), więc wartości z art direction §2 skalujemy raz,
 * a nie per światło. Tu: jedno miejsce regulacji jasności całej sceny.
 */
/** Skala fizyczna Three — lekko niższa niż 1.6, żeby atrium nie wyglądało „zabawkowo”. */
export const LIGHT_SCALE = 1.35
/** Jedna jednostka intensywności reflektora z layoutu (cd). F-15: ciszej przy suficie. */
export const SPOT_CANDELA = 6.4
const SHADOW_HALF_EXTENT = 18

interface SceneLightingProps {
  readonly layout: MuseumLayout
  readonly preset: QualityPreset
  /** Poziom jakości — Low ma osobne atr.sun / sc.sun z §6.2. Domyślnie z cieni presetu. */
  readonly quality?: Quality
}

function qualityFromPreset(preset: QualityPreset): Quality {
  if (!preset.shadows) return 'low'
  if (preset.shadowMapSize >= 2048) return 'high'
  return 'medium'
}

function roomCenter(layout: MuseumLayout, roomId: string | undefined): readonly [number, number, number] {
  const mod = roomId ? layout.modules.find(m => m.roomId === roomId) : undefined
  const atrium = layout.rooms.find(r => r.kind === 'atrium')
  const bounds = mod?.bounds ?? layout.modules.find(m => m.roomId === atrium?.id)?.bounds
  if (!bounds) return [0, 0, 0] as const
  return [bounds.x + bounds.width / 2, 0, bounds.z + bounds.depth / 2] as const
}

/**
 * Hemisphere + Directional (per-sala §6.2 atr.sun/hemi lub sc.sun/hemi) + stała pula reflektorów
 * przydzielana najbliższym kandydatom (stała liczba świateł — bez rekompilacji shaderów).
 * Lokalny rig rzeźby / Scale (E2-18) zostaje w widokach — tu tylko sun/hemi.
 */
export function SceneLighting({ layout, preset, quality: qualityProp }: SceneLightingProps) {
  const quality = qualityProp ?? qualityFromPreset(preset)
  const player = usePlayerRef()
  const sun = useRef<DirectionalLight>(null)
  const sunTarget = useRef<Object3D>(null)
  const hemi = useRef<HemisphereLight>(null)
  const pool = useRef<(PointLight | null)[]>([])
  const candidates = useMemo(() => lightCandidates(layout), [layout])
  const colors = useMemo(() => new Map<string, Color>(), [])
  const hemiSky = useMemo(() => new Color(ATR_AMBIENT.hemiSky), [])
  const hemiGround = useMemo(() => new Color(ATR_AMBIENT.hemiGround), [])
  const sunColor = useMemo(() => new Color(ATR_AMBIENT.sunColor), [])
  const lastAmbientId = useRef<'atr' | 'sc' | null>(null)

  useEffect(() => {
    if (sun.current && sunTarget.current) sun.current.target = sunTarget.current
  }, [])

  useFrame(() => {
    const p = player.current
    const eye = [p.x, EYE_HEIGHT, p.z] as const
    const roomId = roomAt(layout, p.x, p.z)
    const kind = layout.rooms.find(r => r.id === roomId)?.kind
    const ambient = ambientForRoomKind(kind)
    const center = roomCenter(layout, roomId ?? layout.rooms.find(r => r.kind === 'atrium')?.id)

    if (hemi.current && lastAmbientId.current !== ambient.id) {
      hemiSky.set(ambient.hemiSky)
      hemiGround.set(ambient.hemiGround)
      hemi.current.color.copy(hemiSky)
      hemi.current.groundColor.copy(hemiGround)
      hemi.current.intensity = ambient.hemiSkyIntensity * LIGHT_SCALE
      lastAmbientId.current = ambient.id
    }

    if (sun.current && sunTarget.current) {
      const texel = preset.shadowMapSize > 0 ? (2 * SHADOW_HALF_EXTENT) / preset.shadowMapSize : 0
      const cx = snapToTexel(center[0], texel * 4)
      const cz = snapToTexel(center[2], texel * 4)
      sunTarget.current.position.set(cx, 0, cz)
      sun.current.position.set(cx + ambient.sunOffset[0], ambient.sunOffset[1], cz + ambient.sunOffset[2])
      sunColor.set(ambient.sunColor)
      sun.current.color.copy(sunColor)
      sun.current.intensity = sunIntensityFor(ambient, quality) * LIGHT_SCALE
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
        ref={hemi}
        args={[ATR_AMBIENT.hemiSky, ATR_AMBIENT.hemiGround, 1]}
        intensity={ATR_AMBIENT.hemiSkyIntensity * LIGHT_SCALE}
      />
      <directionalLight
        ref={sun}
        color={ATR_AMBIENT.sunColor}
        intensity={sunIntensityFor(ATR_AMBIENT, quality) * LIGHT_SCALE}
        position={[ATR_AMBIENT.sunOffset[0], ATR_AMBIENT.sunOffset[1], ATR_AMBIENT.sunOffset[2]]}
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
