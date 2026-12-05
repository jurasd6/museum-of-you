import { Component, type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import type { PlayerState } from '../camera'
import { scaleRevealSubject, useScaleReveal } from '../camera/scaleReveal'
import { TOUCH_FOV } from '../camera/touchSpawn'
import {
  layoutWithFutureOverrides,
  readFutureControls,
  type FutureScenarioOverride,
} from '../app/futureScenarioSession'
import {
  PHOTO_FOV_DEFAULT,
  captureAspectBlob,
  photoFilename,
  triggerBlobDownload,
  type PhotoAspectId,
  type PhotoFileFormat,
} from '../app/photoCapture'
import {
  buildPrivateDownloadBlob,
  toStorageSettings,
  triggerTextDownload,
} from '../app/persistence'
import type { MuseumSettings } from '../app/settingsStore'
import { useSettingsStore } from '../app/settingsStore'
import { useAppStore } from '../app/store'
import type { Exhibit, MuseumLayout, MuseumSnapshot } from '../core/schema'
import { formatDate, resolveMaybeTranslation } from '../localization'
import { atriumCenter } from '../rendering/AtriumSculpture'
import { AtriumSculpturePanel } from './atrium/AtriumSculpturePanel'

/** Id wirtualnego celu [E] (rzeźba nie jest eksponatem ze statystyką) i zasięg interakcji w metrach od środka atrium. */
const SCULPTURE_INTERACT_ID = 'atrium-sculpture'
const SCULPTURE_REACH_M = 3.4
import { useTranslation } from '../localization/useTranslation'
import type { EmptyRoomLabels, ExhibitLabels } from '../museum/exhibits/views'
import { roomAt, travelDestination } from '../museum/navigation'
import type { MuseumSceneApi } from '../rendering/MuseumScene'
import { resolveQuality } from '../rendering/quality'
import type { DataCode } from '../profiles'
import { AtriumOrientation } from './atrium/AtriumOrientation'
import { pickAtriumTopStats } from './atrium/atriumTopStats'
import { ExhibitPanel } from './ExhibitPanel'
import { LiveMuseumSceneSlot, playerMapPosition } from './LiveMuseumSceneSlot'
import { MuseumHud } from './MuseumHud'
import { MuseumMap } from './MuseumMap'
import { MuseumMenu } from './MuseumMenu'
import { PhotoModeOverlay } from './PhotoModeOverlay'
import { ScaleCaption } from './ScaleCaption'
import { ShareDialog } from './ShareDialog'
import { TextCatalog } from './TextCatalog'
import { applyNavigationTarget, useAccessibleTour, type NavigationTarget } from '../accessibility'
import {
  MobileControls,
  createMovementInputRef,
  resetMovementInputRef,
  type InputMode,
} from '../controls/mobile'
import { buildPreviewLayout } from './previewLayout'

/**
 * Kontrakt integracyjny dla E1-06 (`MuseumView` <-> `<MuseumScene>`).
 * Scena 3D przekazywana jest jako `children` (slot), a stan zwiedzania
 * i sterowania przepływa przez poniższe propsy i callbacki.
 */
export interface MuseumViewProps {
  museumTitle?: string
  layout?: MuseumLayout
  snapshot?: MuseumSnapshot | null
  guestMode?: boolean
  isSavedLocally?: boolean
  saveWarningCode?: DataCode | null
  /** Slot na <MuseumScene>; gdy pominięty, renderuje pusty canvas dev (chyba że `liveScene`). */
  children?: ReactNode
  /** Prawdziwa scena 3D z layoutu sesji (E1-06) — etykiety z i18n aplikacji. */
  liveScene?: {
    readonly exhibitLabels: ExhibitLabels
    readonly emptyRoomLabel: EmptyRoomLabels
  }
  /** Identyfikator eksponatu w zasięgu celownika (<= 3.5 m) lub null. */
  nearestExhibitId?: string | null
  /** Opcjonalny kontrolowany identyfikator aktualnie otwartego eksponatu. */
  inspectedExhibitId?: string | null
  /** Aktualna sala gracza (Room.id z MuseumLayout.rooms). */
  currentRoomId?: string | null
  /** Pozycja gracza w świecie [x, y, z] do znacznika na mapie 2D. */
  playerPosition?: [number, number, number]
  /** Kierunek patrzenia gracza w radianach (yaw, 0 = -Z). */
  playerHeading?: number
  /** Ustawienia z store (czułość myszy, jakość grafiki, reducedMotion). */
  settings?: MuseumSettings
  /** Wywoływane przy naciśnięciu [E] lub przycisku Inspect na eksponacie. */
  onInspect?: (exhibitId: string) => void
  /** Opcjonalne zamknięcie kontrolowanego panelu eksponatu. */
  onCloseInspect?: () => void
  /** Callback powrotu do atrium (teleporacja na spawn atrium po stronie sceny). */
  returnToAtrium?: () => void
  /** Callback przejścia/teleportacji do wybranej sali (room.entrance po stronie sceny). */
  travelTo?: (roomId: string) => void
  /** Opcjonalny callback aktualizacji ustawień (domyślnie używa useSettingsStore). */
  onUpdateSettings?: (patch: Partial<MuseumSettings>) => void
  /** Zapis otwartego (np. zaimportowanego) prywatnego muzeum w tej przeglądarce. */
  onSaveLocal?: () => void
  /** Otwarcie własnego onboardingu z trybu gościa. */
  onBuildOwn?: () => void
  /** Powrót do onboardingu z zachowaniem danych (profileToQuickAnswers). */
  onEditAnswers: () => void
  /** Wyjście na stronę główną. */
  onExitHome: () => void
  /** Opcjonalny czas zaniku pomocy sterowania na HUD (ms). */
  controlsFadeMs?: number
  /** Tryb wejścia z `App` (`useInputMode`); domyślnie desktop (testy). */
  inputMode?: InputMode
}

type OverlayMode = 'none' | 'menu' | 'map' | 'catalog' | 'share'

function hasWebGlSupport(): boolean {
  if (typeof document === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}

class CanvasErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) return this.props.fallback
    return this.props.children
  }
}

function NoWebGlFallback({ onOpenCatalog }: { onOpenCatalog: () => void }) {
  const { t } = useTranslation()
  return (
    <div
      data-testid="museum-no-webgl"
      className="flex h-full w-full flex-col items-center justify-center gap-4 bg-[var(--color-bg-canvas)] px-6 text-center"
    >
      <h2 className="font-display text-2xl text-[var(--color-text-primary)]">{t('museum.noWebGl.title')}</h2>
      <p className="max-w-md text-sm leading-relaxed text-[var(--color-text-secondary)]">{t('museum.noWebGl.body')}</p>
      <button
        type="button"
        data-testid="museum-no-webgl-catalog"
        onClick={onOpenCatalog}
        className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-accent-primary)] px-6 py-2 text-sm font-medium text-[var(--color-accent-primary-text)]"
      >
        {t('museum.noWebGl.openCatalog')}
      </button>
    </div>
  )
}

function EmptyDevCanvas() {
  const webGl = useMemo(() => hasWebGlSupport(), [])
  const fallback = (
    <div
      data-testid="museum-empty-canvas"
      className="h-full w-full bg-[var(--color-bg-canvas)]"
    />
  )

  if (!webGl) return fallback

  return (
    <CanvasErrorBoundary fallback={fallback}>
      <div data-testid="museum-empty-canvas" className="h-full w-full">
        <Canvas frameloop="demand" camera={{ position: [0, 1.7, 5] }}>
          <color attach="background" args={['#eeeae1']} />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial color="#eeeae1" toneMapped={false} />
          </mesh>
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  )
}

function releasePointerLock() {
  if (typeof document !== 'undefined' && document.pointerLockElement) {
    document.exitPointerLock?.()
  }
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  )
}

export function MuseumView({
  museumTitle,
  layout: providedLayout,
  snapshot: providedSnapshot,
  guestMode = false,
  isSavedLocally = false,
  saveWarningCode = null,
  children,
  liveScene,
  nearestExhibitId = null,
  inspectedExhibitId,
  currentRoomId,
  playerPosition,
  playerHeading = 0,
  settings: providedSettings,
  onInspect,
  onCloseInspect,
  returnToAtrium,
  travelTo,
  onUpdateSettings,
  onSaveLocal,
  onBuildOwn,
  onEditAnswers,
  onExitHome,
  controlsFadeMs,
  inputMode = 'desktop',
}: MuseumViewProps) {
  const { locale, t } = useTranslation()
  const profile = useAppStore(state => state.profile)
  const storeSnapshot = useAppStore(state => state.activeSnapshot)
  const storeSettings = useSettingsStore()

  const settings: MuseumSettings = providedSettings ?? {
    mouseSensitivity: storeSettings.mouseSensitivity,
    graphicsQuality: storeSettings.graphicsQuality,
    reducedMotion: storeSettings.reducedMotion,
  }
  const updateSettings = onUpdateSettings ?? storeSettings.updateSettings

  const effectiveSnapshot =
    providedSnapshot !== undefined ? providedSnapshot : storeSnapshot

  const baseLayout = useMemo(
    () => providedLayout ?? buildPreviewLayout(profile),
    [providedLayout, profile],
  )

  const [overlay, setOverlay] = useState<OverlayMode>('none')
  const [internalExhibitId, setInternalExhibitId] = useState<string | null>(null)
  const [localRoomId, setLocalRoomId] = useState<string | null>(null)
  const [sceneNearestId, setSceneNearestId] = useState<string | null>(null)
  const [scaleActivity, setScaleActivity] = useState<string>()
  const [livePlayer, setLivePlayer] = useState<PlayerState | null>(null)
  /** Session-only future-scenario horizons/rates (E2-12); never written to IndexedDB. */
  const [futureOverrides, setFutureOverrides] = useState<
    Record<string, FutureScenarioOverride>
  >({})
  const [photoMode, setPhotoMode] = useState(false)
  /** E3-19: panel [E] na rzeźbie atrium (opis + największe liczby). */
  const [sculptureOpen, setSculptureOpen] = useState(false)
  const [photoAspect, setPhotoAspect] = useState<PhotoAspectId>('16:9')
  const [photoFov, setPhotoFov] = useState(PHOTO_FOV_DEFAULT)
  const [photoFormat, setPhotoFormat] = useState<PhotoFileFormat>('png')
  const [photoCapturing, setPhotoCapturing] = useState(false)
  const [viewportSize, setViewportSize] = useState({ width: 1280, height: 800 })

  const layout = useMemo(
    () => layoutWithFutureOverrides(baseLayout, futureOverrides) as MuseumLayout,
    [baseLayout, futureOverrides],
  )
  const sceneApi = useRef<MuseumSceneApi | undefined>(undefined)
  const movementInputRef = useRef(createMovementInputRef())
  const cancelGlideRef = useRef<(() => void) | undefined>(undefined)
  const touchControls = inputMode === 'touch'
  const sessionActive = Boolean(liveScene && providedLayout)
  const webGl = useMemo(() => hasWebGlSupport(), [])

  const effectiveRoomId =
    currentRoomId ?? localRoomId ?? layout.rooms[0]?.id ?? null

  const activeExhibitId =
    inspectedExhibitId !== undefined ? inspectedExhibitId : internalExhibitId

  const activeExhibit: Exhibit | null = useMemo(() => {
    if (!activeExhibitId) return null
    return layout.exhibits.find(e => e.id === activeExhibitId) ?? null
  }, [activeExhibitId, layout.exhibits])

  const sceneNearestOrNull = sessionActive ? sceneNearestId : nearestExhibitId
  const sculptureCenter = useMemo(() => atriumCenter(layout), [layout])
  /** Gracz przy rzeźbie atrium i żaden eksponat nie jest bliżej → [E] otwiera panel rzeźby. */
  const nearSculpture = Boolean(
    layout.sculpture &&
      sculptureCenter &&
      livePlayer &&
      !sceneNearestOrNull &&
      Math.hypot(livePlayer.x - sculptureCenter.x, livePlayer.z - sculptureCenter.z) <= SCULPTURE_REACH_M,
  )
  const effectiveNearestId = sceneNearestOrNull ?? (nearSculpture ? SCULPTURE_INTERACT_ID : null)
  const panelOpen = Boolean(activeExhibit) || sculptureOpen

  const nearestExhibit = useMemo(() => {
    if (!effectiveNearestId || effectiveNearestId === SCULPTURE_INTERACT_ID) return null
    return layout.exhibits.find(e => e.id === effectiveNearestId) ?? null
  }, [effectiveNearestId, layout.exhibits])

  const currentRoom = useMemo(() => {
    if (!effectiveRoomId) return layout.rooms[0] ?? null
    return layout.rooms.find(r => r.id === effectiveRoomId) ?? layout.rooms[0] ?? null
  }, [effectiveRoomId, layout.rooms])

  const currentRoomName = currentRoom ? t(`room.kind.${currentRoom.kind}`) : undefined
  const scaleExhibit = layout.exhibits.find(e => e.roomId === effectiveRoomId && e.type === 'scale-room' && e.space.pedestalFootprint)
  const reveal = useScaleReveal(settings.reducedMotion)
  const revealPlaying = reveal.startedAt !== null

  const displayTitle = museumTitle?.trim() || t('app.untitledMuseum')
  const asOf =
    effectiveSnapshot?.config.statistics.asOf ??
    effectiveSnapshot?.profile.answers?.asOf ??
    profile?.asOf
  const interests =
    effectiveSnapshot?.profile.answers?.interests ?? profile?.interests ?? []
  const topStats = useMemo(
    () =>
      pickAtriumTopStats(
        effectiveSnapshot?.config.statistics ??
          (layout.exhibits.length
            ? {
                schemaVersion: 1 as const,
                asOf: asOf ?? '2026-01-01',
                values: layout.exhibits.map(e => e.statistic),
              }
            : undefined),
      ),
    [effectiveSnapshot?.config.statistics, layout.exhibits, asOf],
  )
  const atriumCopy = useMemo(
    () => ({
      title: displayTitle,
      createdLabel: t('atrium.createdLabel'),
      dateLabel: asOf ? formatDate(asOf, locale) : '—',
      mapTitle: t('atrium.mapTitle'),
      hereLabel: t('atrium.hereLabel'),
      roomLabel: (_roomId: string, kind: string) => t(`room.kind.${kind}` as 'room.kind.atrium'),
    }),
    [asOf, displayTitle, locale, t],
  )
  const atriumExtras = useMemo(
    () => (
      <AtriumOrientation
        layout={layout}
        copy={atriumCopy}
        interests={interests}
        currentRoomId={effectiveRoomId}
      />
    ),
    [atriumCopy, effectiveRoomId, interests, layout],
  )
  const nearestExhibitTitle = effectiveNearestId === SCULPTURE_INTERACT_ID
    ? t('atrium.sculpture.title')
    : nearestExhibit
    ? resolveMaybeTranslation(nearestExhibit.title, locale)
    : null

  const effectivePlayerPos: [number, number, number] = sessionActive && livePlayer
    ? playerMapPosition(livePlayer)
    : (playerPosition ?? currentRoom?.entrance ?? layout.spawn)
  const effectiveHeading = sessionActive && livePlayer ? livePlayer.yaw : playerHeading
  const scenePaused = overlay !== 'none' || panelOpen || photoMode
  // Ograniczenie animacji nie może blokować chodzenia — wygasza tylko animacje i choreografie.
  const movementPaused = scenePaused || revealPlaying
  const sceneQuality = resolveQuality(settings.graphicsQuality, { touch: touchControls })

  const toggleReveal = useCallback(() => {
    if (revealPlaying) {
      reveal.stop()
      return
    }
    if (!sceneApi.current || !scaleExhibit) return
    cancelGlideRef.current?.()
    releasePointerLock()
    reveal.start()
  }, [revealPlaying, reveal.start, reveal.stop, scaleExhibit])

  useEffect(() => {
    const updateSize = () => {
      setViewportSize({
        width: typeof window !== 'undefined' ? window.innerWidth : 1280,
        height: typeof window !== 'undefined' ? window.innerHeight : 800,
      })
    }
    updateSize()
    window.addEventListener('resize', updateSize)
    return () => window.removeEventListener('resize', updateSize)
  }, [])

  const enterPhotoMode = useCallback(() => {
    releasePointerLock()
    sceneApi.current?.releasePointer()
    setOverlay('none')
    setPhotoMode(true)
    sceneApi.current?.setFov(photoFov)
  }, [photoFov])

  const exitPhotoMode = useCallback(() => {
    setPhotoMode(false)
    sceneApi.current?.setFov(touchControls ? TOUCH_FOV : PHOTO_FOV_DEFAULT)
  }, [touchControls])

  const handlePhotoCapture = useCallback(async () => {
    const canvas = sceneApi.current?.captureCanvas()
    if (!canvas) return
    setPhotoCapturing(true)
    try {
      const blob = await captureAspectBlob(canvas, photoAspect, photoFormat)
      triggerBlobDownload(blob, photoFilename(photoAspect, photoFormat))
    } finally {
      setPhotoCapturing(false)
    }
  }, [photoAspect, photoFormat])

  const handleAccessibleNavigate = useCallback((target: NavigationTarget) => {
    cancelGlideRef.current?.()
    cancelGlideRef.current = applyNavigationTarget(sceneApi.current, target, roomId => {
      setLocalRoomId(roomId)
    })
  }, [])

  useEffect(() => () => cancelGlideRef.current?.(), [])

  const accessibleTour = useAccessibleTour(layout, {
    reducedMotion: settings.reducedMotion,
    onNavigate: handleAccessibleNavigate,
  })

  const openOverlay = useCallback((mode: OverlayMode) => {
    if (mode !== 'none') releasePointerLock()
    setOverlay(mode)
  }, [])

  const handleClosePanel = useCallback(() => {
    if (inspectedExhibitId === undefined) {
      setInternalExhibitId(null)
    }
    onCloseInspect?.()
  }, [inspectedExhibitId, onCloseInspect])

  const handleSceneInspect = useCallback(
    (exhibitId: string) => {
      releasePointerLock()
      sceneApi.current?.releasePointer()
      onInspect?.(exhibitId)
      if (inspectedExhibitId === undefined) setInternalExhibitId(exhibitId)
    },
    [inspectedExhibitId, onInspect],
  )

  const handleInspectNearest = useCallback(() => {
    if (!effectiveNearestId) return
    if (effectiveNearestId === SCULPTURE_INTERACT_ID) {
      releasePointerLock()
      sceneApi.current?.releasePointer()
      setSculptureOpen(true)
      return
    }
    handleSceneInspect(effectiveNearestId)
  }, [effectiveNearestId, handleSceneInspect])

  const activeFutureControls = useMemo(() => {
    if (!activeExhibit || activeExhibit.params?.type !== 'future-scenario') return null
    return futureOverrides[activeExhibit.id] ?? readFutureControls(activeExhibit)
  }, [activeExhibit, futureOverrides])

  const handleFutureControlsChange = useCallback(
    (next: FutureScenarioOverride) => {
      if (!activeExhibitId) return
      setFutureOverrides(prev => ({ ...prev, [activeExhibitId]: next }))
    },
    [activeExhibitId],
  )

  const handleTravel = useCallback(
    (roomId: string) => {
      const dest = travelDestination(layout, roomId)
      if (dest && sceneApi.current) {
        cancelGlideRef.current?.()
        if (layout.rooms.find(room => room.id === roomId)?.kind === 'atrium') sceneApi.current.returnToAtrium()
        else sceneApi.current.teleport(dest.x, dest.z, dest.yaw)
        setLocalRoomId(roomId)
      }
      travelTo?.(roomId)
      setOverlay('none')
    },
    [layout, travelTo],
  )

  const handleReturnToAtrium = useCallback(() => {
    cancelGlideRef.current?.()
    const atrium = layout.rooms.find(r => r.kind === 'atrium') ?? layout.rooms[0]
    if (atrium) setLocalRoomId(atrium.id)
    sceneApi.current?.returnToAtrium()
    returnToAtrium?.()
    setOverlay('none')
  }, [layout.rooms, returnToAtrium])

  const handleLivePlayerChange = useCallback(
    (state: PlayerState) => {
      setLivePlayer(state)
      const roomId = roomAt(layout, state.x, state.z)
      if (roomId) setLocalRoomId(roomId)
    },
    [layout],
  )

  useEffect(() => {
    if (movementPaused) resetMovementInputRef(movementInputRef.current)
  }, [movementPaused])

  const handleExportPrivate = useCallback(() => {
    if (!effectiveSnapshot) return
    const storageSettings = toStorageSettings(locale, settings)
    const download = buildPrivateDownloadBlob(effectiveSnapshot, storageSettings)
    triggerTextDownload(download.filename, download.content)
  }, [effectiveSnapshot, locale, settings])

  // Global keyboard shortcuts: E (inspect), M (map), Esc (menu when idle), tour (reduced motion)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isEditableTarget(event.target)) return

      if (revealPlaying) {
        if (event.key === 'Escape') {
          event.preventDefault()
          reveal.stop()
        }
        return
      }

      if (event.code === 'KeyV' && !event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey &&
          !scenePaused && scaleExhibit) {
        event.preventDefault()
        toggleReveal()
        return
      }

      if (
        settings.reducedMotion &&
        overlay === 'none' &&
        !panelOpen &&
        (event.key === 'Tab' ||
          event.key === 'ArrowRight' ||
          event.key === 'ArrowLeft' ||
          event.key === 'ArrowUp' ||
          event.key === 'ArrowDown' ||
          event.key === 'Home' ||
          event.key === 'End')
      ) {
        accessibleTour.handleKeyDown(event)
        return
      }

      if (event.key === 'Escape') {
        if (photoMode) {
          event.preventDefault()
          exitPhotoMode()
          return
        }
        if (panelOpen) return
        if (overlay === 'none') {
          event.preventDefault()
          openOverlay('menu')
        } else if (overlay === 'catalog') {
          event.preventDefault()
          setOverlay('none')
        }
        return
      }

      if ((event.key === 'f' || event.key === 'F') && !panelOpen && overlay !== 'share') {
        event.preventDefault()
        if (photoMode) exitPhotoMode()
        else if (overlay === 'none' || overlay === 'menu') enterPhotoMode()
        return
      }

      if (photoMode) return

      if ((event.key === 'm' || event.key === 'M') && !panelOpen && overlay !== 'share') {
        event.preventDefault()
        openOverlay(overlay === 'map' ? 'none' : 'map')
        return
      }

      if (
        (event.key === 'e' || event.key === 'E') &&
        overlay === 'none' &&
        !panelOpen &&
        effectiveNearestId
      ) {
        event.preventDefault()
        handleInspectNearest()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [
    accessibleTour,
    panelOpen,
    effectiveNearestId,
    enterPhotoMode,
    exitPhotoMode,
    handleInspectNearest,
    openOverlay,
    overlay,
    photoMode,
    revealPlaying,
    reveal.stop,
    scaleExhibit,
    scenePaused,
    settings.reducedMotion,
    toggleReveal,
  ])

  const hudVisible = !scenePaused && !revealPlaying
  const revealSubject = revealPlaying && scaleExhibit
    ? scaleRevealSubject(scaleExhibit, sceneQuality === 'low', scaleActivity)
    : null

  return (
    <div
      data-testid="museum-view"
      className="relative h-dvh w-full overflow-hidden bg-[var(--color-bg-canvas)]"
    >
      {/* 3D Scene slot (E1-06 injects <MuseumScene> here) */}
      <div className="h-full w-full">
        {sessionActive ? (
          webGl ? (
            <LiveMuseumSceneSlot
              layout={layout}
              exhibitLabels={liveScene!.exhibitLabels}
              emptyRoomLabel={liveScene!.emptyRoomLabel}
              quality={sceneQuality}
              paused={movementPaused}
              controlMode={inputMode}
              movementInputRef={movementInputRef.current}
              reducedMotion={settings.reducedMotion}
              mouseSensitivity={settings.mouseSensitivity}
              sceneExtras={atriumExtras}
              onScaleActivityChange={setScaleActivity}
              scaleReveal={reveal.startedAt !== null && scaleExhibit
                ? { startedAt: reveal.startedAt, reducedMotion: reveal.reducedMotion }
                : null}
              {...(photoMode ? { photoFov } : {})}
              onInspect={handleSceneInspect}
              onNearestExhibitChange={id => setSceneNearestId(id ?? null)}
              onPlayerChange={handleLivePlayerChange}
              onReady={api => {
                sceneApi.current = api
              }}
            />
          ) : (
            <NoWebGlFallback onOpenCatalog={() => setOverlay('catalog')} />
          )
        ) : (
          children ?? <EmptyDevCanvas />
        )}
      </div>

      {sessionActive && webGl && scaleExhibit && !scenePaused && (
        <button
          type="button"
          aria-keyshortcuts={revealPlaying ? 'Escape' : 'V'}
          data-testid="scale-reveal-toggle"
          className="absolute top-16 left-1/2 z-30 min-h-[44px] -translate-x-1/2 cursor-pointer whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--color-hud-bg-glass)] px-4 text-sm font-medium text-[var(--color-hud-text-primary)]"
          onClick={toggleReveal}
        >
          {t(revealPlaying ? 'scale.reveal.stop' : 'scale.reveal.play')}
        </button>
      )}
      {revealSubject && <ScaleCaption step={reveal.step} {...revealSubject} reduced={reveal.reducedMotion} />}

      {/* Discreet HUD while exploring */}
      {hudVisible && touchControls && sessionActive && (
        <MobileControls
          onInput={input => {
            movementInputRef.current.current = input
          }}
          sensitivity={settings.mouseSensitivity}
          interactAvailable={Boolean(effectiveNearestId)}
          {...(nearestExhibitTitle ? { interactLabel: nearestExhibitTitle } : {})}
          {...(currentRoomName ? { roomLabel: currentRoomName } : {})}
          onInteract={handleInspectNearest}
          onMap={() => openOverlay('map')}
          onMenu={() => openOverlay('menu')}
        />
      )}

      {hudVisible && !touchControls && (
        <MuseumHud
          {...(currentRoomName ? { currentRoomName } : {})}
          nearestExhibitId={effectiveNearestId}
          nearestExhibitTitle={nearestExhibitTitle}
          reducedMotion={settings.reducedMotion}
          guestMode={guestMode}
          {...(onBuildOwn ? { onBuildOwn } : {})}
          {...(controlsFadeMs !== undefined ? { controlsFadeMs } : {})}
          onInspectNearest={handleInspectNearest}
          onOpenMap={() => openOverlay('map')}
          onOpenMenu={() => openOverlay('menu')}
        />
      )}

      {hudVisible && currentRoom?.kind === 'future' && (
        <div
          data-testid="future-room-disclaimer"
          className="pointer-events-none absolute top-16 left-1/2 z-20 max-w-[min(92vw,28rem)] -translate-x-1/2 rounded-[var(--radius-sm)] border border-[var(--color-status-estimate-fg)]/35 bg-[var(--color-hud-bg-glass)] px-3 py-1.5 text-center text-[10px] font-semibold tracking-[0.08em] text-[var(--color-status-estimate-fg)] uppercase backdrop-blur-md"
        >
          {t('future.disclaimer')}
        </div>
      )}

      {photoMode && (
        <PhotoModeOverlay
          aspectId={photoAspect}
          fov={photoFov}
          format={photoFormat}
          viewportWidth={viewportSize.width}
          viewportHeight={viewportSize.height}
          capturing={photoCapturing}
          guestMode={guestMode}
          onAspectChange={setPhotoAspect}
          onFovChange={next => {
            setPhotoFov(next)
            sceneApi.current?.setFov(next)
          }}
          onFormatChange={setPhotoFormat}
          onCapture={() => void handlePhotoCapture()}
          onExit={exitPhotoMode}
        />
      )}

      <AtriumSculpturePanel
        open={sculptureOpen && !photoMode}
        topStats={topStats}
        onClose={() => setSculptureOpen(false)}
      />

      {/* Contextual Exhibit Inspection Panel */}
      {!photoMode && (
        <ExhibitPanel
          exhibit={activeExhibit}
          onClose={handleClosePanel}
          onEditData={() => (guestMode ? onBuildOwn?.() : onEditAnswers())}
          futureControls={activeFutureControls}
          onFutureControlsChange={handleFutureControlsChange}
        />
      )}

      {/* 2D Map (M) */}
      <MuseumMap
        open={overlay === 'map'}
        layout={layout}
        currentRoomId={effectiveRoomId}
        playerPosition={effectivePlayerPos}
        playerHeading={effectiveHeading}
        onTravel={handleTravel}
        onClose={() => setOverlay('none')}
      />

      {/* Esc Pause & Settings Menu */}
      <MuseumMenu
        open={overlay === 'menu'}
        settings={settings}
        guestMode={guestMode}
        canShare={!guestMode && Boolean(effectiveSnapshot)}
        canExportPrivate={!guestMode && Boolean(effectiveSnapshot)}
        isSavedLocally={isSavedLocally}
        saveWarningCode={saveWarningCode}
        onUpdateSettings={updateSettings}
        onResume={() => setOverlay('none')}
        onReturnToAtrium={handleReturnToAtrium}
        onOpenMap={() => openOverlay('map')}
        onOpenCatalog={() => openOverlay('catalog')}
        onOpenPhoto={enterPhotoMode}
        onOpenShare={() => openOverlay('share')}
        onExportPrivate={handleExportPrivate}
        {...(onSaveLocal ? { onSaveLocal } : {})}
        {...(onBuildOwn ? { onBuildOwn } : {})}
        onEditAnswers={onEditAnswers}
        onExitHome={onExitHome}
      />

      {/* Selective Share Dialog (PRODUCT §59, D-014) */}
      {effectiveSnapshot && !guestMode && (
        <ShareDialog
          open={overlay === 'share'}
          snapshot={effectiveSnapshot}
          onClose={() => setOverlay('menu')}
        />
      )}

      {/* Accessible Text Catalog overlay */}
      {overlay === 'catalog' && (
        <div
          data-testid="museum-catalog-overlay"
          className="fixed inset-0 z-50 overflow-y-auto bg-[var(--color-bg-canvas)]"
        >
          <TextCatalog
            layout={layout}
            {...(museumTitle ? { museumTitle } : {})}
            {...(asOf ? { foundedOn: asOf } : {})}
            topStats={topStats}
            {...(!guestMode ? { onEditExhibit: () => onEditAnswers() } : {})}
            onBack={() => setOverlay('none')}
            onOpen3D={() => setOverlay('none')}
            webGlAvailable={webGl}
          />
        </div>
      )}
    </div>
  )
}
