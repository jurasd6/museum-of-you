import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CanvasTexture,
  LinearMipmapLinearFilter,
  SRGBColorSpace,
  type MeshStandardMaterial,
} from 'three'
import type { MuseumLayout } from '../../core/schema'
import type { Locale } from '../../localization'
import { getMaterials } from '../../museum/materials'
import { MATERIAL_SPECS } from '../../museum/materials/palette'
import { buildAtriumTitlePose, buildAtriumWallMapPose, museumSymbolParams } from './atriumSignage'
import { drawTitlePlate, drawWallMap } from './atriumTextures'

export interface AtriumOrientationCopy {
  readonly title: string
  readonly createdLabel: string
  readonly dateLabel: string
  readonly mapTitle: string
  readonly hereLabel: string
  readonly roomLabel: (roomId: string, kind: string) => string
}

export interface AtriumOrientationProps {
  readonly layout: MuseumLayout
  readonly locale: Locale
  readonly copy: AtriumOrientationCopy
  readonly interests?: readonly string[]
  readonly currentRoomId?: string | null
}

function useCanvasTexture(
  width: number,
  height: number,
  paint: (ctx: CanvasRenderingContext2D) => void,
  deps: readonly unknown[],
): CanvasTexture | undefined {
  const texture = useMemo(() => {
    if (typeof document === 'undefined') return undefined
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const t = new CanvasTexture(canvas)
    t.colorSpace = SRGBColorSpace
    t.anisotropy = 4
    t.minFilter = LinearMipmapLinearFilter
    return t
  }, [width, height])

  const paintRef = useRef(paint)
  paintRef.current = paint
  const paintKey = deps.map(String).join('\u0001')
  const [, setTick] = useState(0)
  useEffect(() => {
    if (!texture) return
    const canvas = texture.image as HTMLCanvasElement
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    paintRef.current(ctx)
    texture.needsUpdate = true
    setTick(n => n + 1)
  }, [texture, paintKey])

  useEffect(() => () => texture?.dispose(), [texture])
  return texture
}

function usePlaqueMaterial(texture: CanvasTexture | undefined): MeshStandardMaterial | undefined {
  const material = useMemo(() => getMaterials().plaque.clone(), [])
  useEffect(() => () => material.dispose(), [material])
  useEffect(() => {
    if (!texture) return
    material.map = texture
    material.emissive.set('#ffffff')
    material.emissiveMap = texture
    material.emissiveIntensity = 0.14
    material.needsUpdate = true
  }, [material, texture])
  return material
}

function Panel({
  position,
  rotationY,
  width,
  height,
  depth = 0.04,
  texture,
  frame = 'steel',
}: {
  position: readonly [number, number, number]
  rotationY: number
  width: number
  height: number
  depth?: number
  texture: CanvasTexture | undefined
  frame?: 'steel' | 'oak'
}) {
  const face = usePlaqueMaterial(texture)
  return (
    <group position={[...position]} rotation={[0, rotationY, 0]}>
      <mesh material={getMaterials()[frame]} castShadow>
        <boxGeometry args={[width + 0.04, height + 0.04, depth]} />
      </mesh>
      {face && (
        <mesh position={[0, 0, depth / 2 + 0.001]} material={face}>
          <planeGeometry args={[width, height]} />
        </mesh>
      )}
    </group>
  )
}

function MuseumSymbol({ seed, interests }: { seed: number; interests: readonly string[] }) {
  const params = useMemo(() => museumSymbolParams(seed, interests), [seed, interests])
  return (
    <group userData={{ museumSymbol: true }}>
      <mesh rotation={[Math.PI / 2, 0, params.frameRot]} material={getMaterials().brass} castShadow>
        <torusGeometry args={[0.42 * params.ringScale, 0.035, 12, 32]} />
      </mesh>
      <mesh rotation={[0, params.wedgeRot, 0]} material={getMaterials().brass} castShadow>
        <boxGeometry args={[0.55, 0.04, 0.55]} />
      </mesh>
      <mesh
        rotation={[0, params.wedgeRot + Math.PI / 4, 0]}
        position={[0, 0.06, 0]}
        material={getMaterials().brass}
        castShadow
      >
        <cylinderGeometry args={[0.08, 0.12, 0.18, 5]} />
      </mesh>
      <mesh position={[0, -0.12, 0]} material={getMaterials().steel}>
        <boxGeometry args={[0.7, 0.08, 0.2]} />
      </mesh>
    </group>
  )
}

/**
 * Stałe elementy Atrium §15: nazwa/data/symbol i mapa ścienna.
 * E3-15: bez drogowskazów nad portalami (wchodziły w grubość ściany → czarne, poszarpane paski widoczne
 * z sal) i bez stojących tablic top statystyk (exhibit-copy §5.3 — największe liczby tylko w katalogu tekstowym
 * i panelu [E]). Lista sal z atrium nadal w katalogu (`buildAtriumSignposts`).
 */
export function AtriumOrientation({
  layout,
  locale,
  copy,
  interests = [],
  currentRoomId = 'atrium',
}: AtriumOrientationProps) {
  const atrium = layout.rooms.find(r => r.kind === 'atrium')
  const titlePose = useMemo(() => buildAtriumTitlePose(layout), [layout])
  const mapPose = useMemo(() => buildAtriumWallMapPose(layout), [layout])

  const titleTex = useCanvasTexture(
    1536,
    512,
    ctx =>
      drawTitlePlate(ctx, {
        title: copy.title,
        dateLabel: copy.dateLabel,
        createdLabel: copy.createdLabel,
      }),
    [copy.title, copy.dateLabel, copy.createdLabel],
  )

  const mapTex = useCanvasTexture(
    1280,
    896,
    ctx =>
      drawWallMap(ctx, layout, {
        title: copy.mapTitle,
        hereLabel: copy.hereLabel,
        currentRoomId,
        roomLabel: roomId => {
          const room = layout.rooms.find(r => r.id === roomId)
          return room ? copy.roomLabel(roomId, room.kind) : roomId
        },
      }),
    [layout, copy.mapTitle, copy.hereLabel, currentRoomId, locale],
  )

  if (!atrium) return null

  const sculpture = layout.sculpture?.position
  const symbolPos: [number, number, number] = sculpture
    ? [sculpture[0], 1.35, sculpture[2] + 2.05]
    : [
        atrium.bounds.x + atrium.bounds.width / 2,
        1.35,
        atrium.bounds.z + atrium.bounds.depth / 2 + 2.05,
      ]

  return (
    <group data-testid="atrium-orientation">
      {titlePose && (
        <Panel
          position={titlePose.position}
          rotationY={titlePose.rotationY}
          width={3.2}
          height={0.9}
          texture={titleTex}
        />
      )}

      {mapPose && (
        <Panel
          position={mapPose.position}
          rotationY={mapPose.rotationY}
          width={2.6}
          height={1.8}
          depth={0.06}
          texture={mapTex}
          frame="oak"
        />
      )}

      <group position={symbolPos}>
        <MuseumSymbol seed={layout.seed} interests={interests} />
      </group>

      {/* Invisible marker for tests / Foto — not captured as HUD DOM. */}
      <mesh visible={false} userData={{ atriumOrientation: true, color: MATERIAL_SPECS.brass.color }}>
        <boxGeometry args={[0.01, 0.01, 0.01]} />
      </mesh>
    </group>
  )
}
