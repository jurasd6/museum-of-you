import { useEffect, useMemo, useRef, type CSSProperties, type ReactNode } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { PerspectiveCamera } from 'three'
import { spawnState, type PlayerState } from '../camera'
import { DesktopControls } from '../controls/desktop/DesktopControls'
import { MobileSceneControls, type MovementInputRef } from '../controls/mobile'
import type { MuseumLayout } from '../core/schema'
import type { EmptyRoomLabels, ExhibitLabels } from '../museum/exhibits/views'
import { disposeMaterials, LIGHT_SPECS, setTextureQuality } from '../museum/materials'
import { Architecture } from './Architecture'
import { AtriumSculpture } from './AtriumSculpture'
import { ContactShadows } from './ContactShadows'
import { EmptyRoomNotices } from './EmptyRoomNotices'
import { PlaqueQualityContext } from '../museum/exhibits/views/Plaque'
import { Exhibits } from './Exhibits'
import { GalleryEnvironment } from './GalleryEnvironment'
import {
  PHOTO_SHOTS,
  applyWorldPose,
  captureFrame,
  getPhotoShot,
  restoreCamera,
  shotAnchors,
  snapshotCamera,
  worldPoseForShot,
  type CaptureOptions,
  type CaptureResult,
  type PhotoShot,
} from './photo'
import { PlayerContext } from './player-context'
import { DEFAULT_QUALITY, QUALITY_PRESETS, type Quality } from './quality'
import { ScaleRevealCamera, type ScaleRevealPlayback } from './ScaleRevealCamera'
import { TOUCH_FOV, touchSpawnState } from '../camera/touchSpawn'
import { SceneLighting } from './SceneLighting'

export type { Quality } from './quality'
export type { ScaleRevealPlayback } from './ScaleRevealCamera'
export type { ExhibitLabel, ExhibitLabels } from '../museum/exhibits/views'
export type { CaptureOptions, CaptureResult, CaptureAspect, CaptureMime, PhotoShot, PhotoShotId } from './photo'
export { PHOTO_SHOTS, PHOTO_SHOT_IDS, getPhotoShot, capturePixelSize, aspectRatio } from './photo'

/** Statystyki ostatniej klatki (`renderer.info`). */
export interface RenderStats {
  readonly drawCalls: number
  readonly triangles: number
  readonly geometries: number
  readonly textures: number
}

/** Uchwyt do sterowania sceną z aplikacji (HUD, mapa, testy, Foto F). */
export interface MuseumSceneApi {
  /** Powrót do atrium: `layout.spawn`. */
  returnToAtrium: () => void
  /** Ustawia gracza (np. skok do sali z mapy); pozycja musi być wolna — inaczej kontroler zresetuje do spawnu. */
  teleport: (x: number, z: number, yaw?: number) => void
  getPlayer: () => PlayerState
  getRenderStats: () => RenderStats
  /** Zwalnia kursor (Pointer Lock), np. gdy aplikacja otwiera panel. */
  releasePointer: () => void
  /** FOV kamery perspektywy (tryb Foto, 45–90). */
  setFov: (fov: number) => void
  /** Canvas WebGL po ostatniej klatce (wymaga `preserveDrawingBuffer`). */
  captureCanvas: () => HTMLCanvasElement | null
  /** 7 presetów kamery §6.4 (lokalne definicje). */
  listPhotoShots: () => readonly PhotoShot[]
  /**
   * Ustawia kamerę na preset (światowe współrzędne z layoutu).
   * Zwraca false gdy brak atrum/scale-room lub nieznane id. HUD chowa Frontend.
   */
  applyPhotoShot: (shotId: string) => boolean
  /**
   * Render → PNG/JPEG (9:16 | 1:1 | 16:9 | 4:5). Canvas WebGL bez HTML HUD.
   * Opcjonalnie `shotId`: ustawia kamerę na czas klatki, potem przywraca.
   */
  capturePhoto: (options: CaptureOptions & { readonly shotId?: string }) => Promise<CaptureResult>
}

export interface MuseumSceneProps {
  /** Jedyne źródło świata: serializowalny rzut muzeum. */
  readonly layout: MuseumLayout
  /** Teksty tabliczek 3D (gotowe stringi od aplikacji). */
  readonly labels: ExhibitLabels
  /** Tabliczka sali bez eksponatów (brak danych, klucz `room.empty`). Bez propa sale bez eksponatów nie dostają tabliczki. */
  readonly emptyRoomLabel?: EmptyRoomLabels
  /** E przy najbliższym eksponacie w zasięgu i polu widzenia. Kursor zostaje zwolniony. */
  readonly onInspect: (exhibitId: string) => void
  /** Esc przy zwolnionym kursorze (pierwszy Esc zwalnia Pointer Lock). */
  readonly onExit?: () => void
  readonly quality?: Quality
  /** Aplikacja pokazuje nakładkę (menu, mapa, panel eksponatu): ruch i E wstrzymane. */
  readonly paused?: boolean
  /** Najbliższy eksponat do podpowiedzi HUD (undefined = brak). Wywoływane tylko przy zmianie. */
  readonly onNearestExhibitChange?: (exhibitId: string | undefined) => void
  /** Stan gracza ~10 razy na sekundę, gdy się zmienia. */
  readonly onPlayerChange?: (state: PlayerState) => void
  readonly onPointerLockChange?: (locked: boolean) => void
  readonly onReady?: (api: MuseumSceneApi) => void
  /** `touch` włącza `MobileSceneControls` zamiast desktop Pointer Lock. */
  readonly controlMode?: 'desktop' | 'touch'
  /** Wymagane przy `controlMode: 'touch'` — bufor wejścia z `MobileControls`. */
  readonly movementInputRef?: MovementInputRef
  /** Wyłącza dekoracyjne animacje (Scale Reveal, Future, rzeźba atrium). */
  readonly reducedMotion?: boolean
  /** Mnożnik czułości myszy z ustawień (1 = domyślna). */
  readonly mouseSensitivity?: number
  /** FOV kamery w trybie Foto; gdy brak — domyślne 70°. */
  readonly photoFov?: number
  /** Odtwarzanie Scale Reveal (E3-21): kamera prowadzona choreografią §2.6; null/brak = widok gracza. */
  readonly scaleReveal?: ScaleRevealPlayback | null
  readonly onScaleActivityChange?: ((activity: string) => void) | undefined
  /** Dodatkowe obiekty R3F w atrium (nazwa, mapa, drogowskazy) — DOM/HUD zostaje poza canvasem. */
  readonly sceneExtras?: ReactNode
  readonly className?: string
  readonly style?: CSSProperties
}

type SceneBridgeApi = Omit<
  MuseumSceneApi,
  'getRenderStats' | 'releasePointer' | 'setFov' | 'captureCanvas' | 'listPhotoShots' | 'applyPhotoShot' | 'capturePhoto'
>

function SceneBridge({
  api,
  layout,
  onReady,
  photoFov,
}: {
  api: SceneBridgeApi
  layout: MuseumLayout
  onReady: ((api: MuseumSceneApi) => void) | undefined
  photoFov: number | undefined
}) {
  const gl = useThree(state => state.gl)
  const scene = useThree(state => state.scene)
  const camera = useThree(state => state.camera)
  const invalidate = useThree(state => state.invalidate)

  useEffect(() => {
    if (photoFov === undefined) return
    if (!(camera instanceof PerspectiveCamera)) return
    camera.fov = photoFov
    camera.updateProjectionMatrix()
    invalidate()
  }, [camera, invalidate, photoFov])

  useEffect(() => {
    onReady?.({
      ...api,
      getRenderStats: () => ({
        drawCalls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
        geometries: gl.info.memory.geometries,
        textures: gl.info.memory.textures,
      }),
      releasePointer: () => {
        if (document.pointerLockElement === gl.domElement) document.exitPointerLock()
      },
      setFov: fov => {
        if (!(camera instanceof PerspectiveCamera)) return
        camera.fov = fov
        camera.updateProjectionMatrix()
        invalidate()
      },
      captureCanvas: () => gl.domElement,
      listPhotoShots: () => PHOTO_SHOTS,
      applyPhotoShot: (shotId: string) => {
        const shot = getPhotoShot(shotId)
        const anchors = shotAnchors(layout)
        if (!shot || !anchors || !(camera instanceof PerspectiveCamera)) return false
        const pose = worldPoseForShot(shot, anchors)
        if (!pose) return false
        applyWorldPose(camera, pose)
        return true
      },
      capturePhoto: async options => {
        if (!(camera instanceof PerspectiveCamera)) throw new Error('capturePhoto: perspective camera required')
        const snap = snapshotCamera(camera)
        try {
          if (options.shotId) {
            const shot = getPhotoShot(options.shotId)
            const anchors = shotAnchors(layout)
            const pose = shot && anchors ? worldPoseForShot(shot, anchors) : null
            if (!pose) throw new Error(`capturePhoto: cannot resolve shot ${options.shotId}`)
            applyWorldPose(camera, pose, options.aspect)
          }
          return await captureFrame(gl, scene, camera, options)
        } finally {
          restoreCamera(camera, snap)
        }
      },
    })
  }, [api, camera, gl, invalidate, layout, onReady, scene])
  return null
}

/**
 * Zwiedzalne muzeum 3D w pierwszej osobie, odtwarzane wyłącznie z `MuseumLayout`: architektura, eksponaty z rejestru
 * widoków, światło Modern Gallery i kontroler desktop (Pointer Lock, WASD, E, Home/R).
 * Jakość: rozwiązany poziom `low | medium | high` (preferencję `auto` rozwiązuje app przez `resolveQuality`).
 */
export function MuseumScene({
  layout, labels, emptyRoomLabel, onInspect, onExit, quality = DEFAULT_QUALITY, paused = false,
  onNearestExhibitChange, onPlayerChange, onPointerLockChange, onReady,
  controlMode = 'desktop', movementInputRef, reducedMotion = false, mouseSensitivity = 1,
  photoFov, sceneExtras, scaleReveal, onScaleActivityChange, className, style,
}: MuseumSceneProps) {
  // Preset wyłącznie z QUALITY_PRESETS — World (E2-10) czyta te same pola cieni / spotLights.
  const preset = QUALITY_PRESETS[quality]
  const viewFov = controlMode === 'touch' ? TOUCH_FOV : 70
  setTextureQuality(quality) // audyt §2: Low = mapy 256², przed pierwszym getMaterials()
  const spawn = useMemo(() => controlMode === 'touch' ? touchSpawnState(layout) : spawnState(layout), [controlMode, layout])
  const player = useRef<PlayerState>(spawn)
  const api = useMemo(() => ({
    returnToAtrium: () => { player.current = spawn },
    teleport: (x: number, z: number, yaw?: number) => { player.current = { x, z, yaw: yaw ?? player.current.yaw, pitch: 0 } },
    getPlayer: () => player.current,
  }), [spawn])
  useEffect(() => () => disposeMaterials(), [])

  return (
    <div className={className} style={{ position: 'relative', width: '100%', height: '100%', ...style }}>
      <Canvas
        key={quality}
        shadows={preset.shadows ? 'percentage' : false}
        dpr={[...preset.dpr]}
        // preserveDrawingBuffer: capture Foto (E2-13) czyta ostatnią klatkę z canvas.
        gl={{ antialias: preset.antialias, powerPreference: 'high-performance', preserveDrawingBuffer: true }}
        camera={{ fov: photoFov ?? viewFov, near: 0.05, far: 200 }}
        style={{ touchAction: 'none' }}
      >
        <color attach="background" args={[LIGHT_SPECS.hemisphereGround]} />
        <PlayerContext.Provider value={player}>
          <PlaqueQualityContext.Provider value={quality}>
          <GalleryEnvironment />
          <Architecture layout={layout} quality={quality} reducedMotion={reducedMotion} />
          <AtriumSculpture layout={layout} reducedMotion={reducedMotion} quality={quality} />
          <Exhibits layout={layout} exhibits={layout.exhibits} labels={labels} reducedMotion={reducedMotion} quality={quality} onScaleActivityChange={onScaleActivityChange} />
          {/* E3-09: contact shadows osobno od materiałów (E3-08) i tabliczek (E3-10). */}
          <ContactShadows layout={layout} quality={quality} />
          <EmptyRoomNotices layout={layout} label={emptyRoomLabel} />
          {sceneExtras}
          <SceneLighting layout={layout} preset={preset} quality={quality} />
          {controlMode === 'touch' && movementInputRef ? (
            <MobileSceneControls
              layout={layout}
              movement={movementInputRef}
              onInspect={onInspect}
              onNearestExhibitChange={onNearestExhibitChange}
              onPlayerChange={onPlayerChange}
              paused={paused}
            />
          ) : (
            <DesktopControls
              layout={layout}
              onInspect={onInspect}
              onExit={onExit}
              onNearestExhibitChange={onNearestExhibitChange}
              onPlayerChange={onPlayerChange}
              onPointerLockChange={onPointerLockChange}
              paused={paused}
              mouseSensitivity={mouseSensitivity}
            />
          )}
          {/* Kontroler aktualizuje kamerę z priorytetem -1, a Reveal nadpisuje jej pozę przed renderem. */}
          {scaleReveal && <ScaleRevealCamera key={scaleReveal.startedAt} layout={layout} playback={scaleReveal} restoreFov={viewFov} />}
          <SceneBridge api={api} layout={layout} onReady={onReady} photoFov={photoFov} />
          </PlaqueQualityContext.Provider>
        </PlayerContext.Provider>
      </Canvas>
    </div>
  )
}
