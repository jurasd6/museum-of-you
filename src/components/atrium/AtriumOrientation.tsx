import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CanvasTexture,
  LinearMipmapLinearFilter,
  SRGBColorSpace,
  type MeshStandardMaterial,
} from 'three'
import type { MuseumLayout, Statistic } from '../../core/schema'
import {
  formatStatisticHeadline,
  formatStatisticMethod,
  formatUnitLabel,
  resolveMaybeTranslation,
  type Locale,
} from '../../localization'
import { getMaterials } from '../../museum/materials'
import { MATERIAL_SPECS } from '../../museum/materials/palette'
import {
  buildAtriumSignposts,
  buildAtriumTitlePose,
  buildAtriumTopStatPoses,
  buildAtriumWallMapPose,
  museumSymbolParams,
} from './atriumSignage'
import { drawSignpost, drawTitlePlate, drawTopStat, drawWallMap } from './atriumTextures'

export interface AtriumOrientationCopy {
  readonly title: string
  readonly createdLabel: string
  readonly dateLabel: string
  readonly mapTitle: string
  readonly hereLabel: string
  readonly topStatsTitle: string
  readonly roomLabel: (roomId: string, kind: string) => string
  readonly arrowFor: (facing: 'N' | 'E' | 'S' | 'W') => string
  readonly kindLabel: (kind: Statistic['kind']) => string
}

export interface AtriumOrientationProps {
  readonly layout: MuseumLayout
  readonly locale: Locale
  readonly copy: AtriumOrientationCopy
  readonly topStats: readonly Statistic[]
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

/** Stałe elementy Atrium §15: nazwa/data/symbol, mapa ścienna, drogowskazy, top stats. */
export function AtriumOrientation({
  layout,
  locale,
  copy,
  topStats,
  interests = [],
  currentRoomId = 'atrium',
}: AtriumOrientationProps) {
  const atrium = layout.rooms.find(r => r.kind === 'atrium')
  const signposts = useMemo(() => buildAtriumSignposts(layout), [layout])
  const titlePose = useMemo(() => buildAtriumTitlePose(layout), [layout])
  const mapPose = useMemo(() => buildAtriumWallMapPose(layout), [layout])
  const statPoses = useMemo(
    () => buildAtriumTopStatPoses(layout, topStats.length),
    [layout, topStats.length],
  )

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

      {signposts.map(sign => (
        <SignpostMesh
          key={sign.roomId}
          label={copy.roomLabel(sign.roomId, sign.roomKind)}
          arrow={copy.arrowFor(sign.facing)}
          position={sign.position}
          rotationY={sign.rotationY}
        />
      ))}

      {topStats.map((stat, index) => {
        const pose = statPoses[index]
        if (!pose) return null
        return (
          <TopStatMesh
            key={stat.id}
            locale={locale}
            statistic={stat}
            title={resolveMaybeTranslation(
              // Prefer exhibit title when present in layout; else statistic id.
              layout.exhibits.find(e => e.statistic.id === stat.id)?.title ?? stat.id,
              locale,
            )}
            kindLabel={copy.kindLabel(stat.kind)}
            position={pose.position}
            rotationY={pose.rotationY}
          />
        )
      })}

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

function SignpostMesh({
  label,
  arrow,
  position,
  rotationY,
}: {
  label: string
  arrow: string
  position: readonly [number, number, number]
  rotationY: number
}) {
  const texture = useCanvasTexture(
    1280,
    192,
    ctx => drawSignpost(ctx, { label, arrow }),
    [label, arrow],
  )
  return (
    <Panel
      position={position}
      rotationY={rotationY}
      width={3.2}
      height={0.32}
      depth={0.06}
      texture={texture}
    />
  )
}

function TopStatMesh({
  locale,
  statistic,
  title,
  kindLabel,
  position,
  rotationY,
}: {
  locale: Locale
  statistic: Statistic
  title: string
  kindLabel: string
  position: readonly [number, number, number]
  rotationY: number
}) {
  const headline = formatStatisticHeadline(statistic, locale)
  const value = `${headline.formatted} ${formatUnitLabel(headline.rounded, statistic.unit, locale)}`
  const method = formatStatisticMethod(statistic, locale).description
  const texture = useCanvasTexture(
    1024,
    640,
    ctx =>
      drawTopStat(ctx, {
        kindLabel,
        title,
        value,
        method,
      }),
    [kindLabel, title, value, method],
  )
  return (
    <group position={[...position]}>
      <mesh position={[0, -0.85, 0]} material={getMaterials().steel} castShadow>
        <boxGeometry args={[0.08, 1.1, 0.08]} />
      </mesh>
      <Panel
        position={[0, 0, 0]}
        rotationY={rotationY}
        width={1.1}
        height={1.4}
        texture={texture}
      />
    </group>
  )
}
