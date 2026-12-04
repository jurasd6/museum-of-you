import {
  Component,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { EYE_HEIGHT, spawnState, type PlayerState } from '../camera'
import type { MuseumLayout } from '../core/schema'
import { disposeMaterials, LIGHT_SPECS } from '../museum/materials'
import { Architecture } from '../rendering/Architecture'
import { AtriumSculpture, atriumCenter } from '../rendering/AtriumSculpture'
import { PlayerContext } from '../rendering/player-context'
import { QUALITY_PRESETS } from '../rendering/quality'
import { SceneLighting } from '../rendering/SceneLighting'
import { useTranslation } from '../localization/useTranslation'
import { LandingAtriumDiagram } from './LandingAtriumDiagram'
import { buildLandingDemoLayout } from './landingDemoLayout'

const ORBIT_RADIUS = 9
const ORBIT_SPEED = 0.08
const LOOK_Y = 2.45

function hasWebGlSupport(): boolean {
  if (typeof document === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}

class PreviewErrorBoundary extends Component<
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

function OrbitCamera({
  center,
  animate,
}: {
  readonly center: { readonly x: number; readonly z: number }
  readonly animate: boolean
}) {
  const camera = useThree(state => state.camera)
  const angle = useRef(0.35)

  useEffect(() => {
    const a = angle.current
    camera.position.set(
      center.x + Math.sin(a) * ORBIT_RADIUS,
      EYE_HEIGHT + 0.15,
      center.z + Math.cos(a) * ORBIT_RADIUS,
    )
    camera.lookAt(center.x, LOOK_Y, center.z)
    camera.updateProjectionMatrix()
  }, [camera, center.x, center.z])

  useFrame((_, delta) => {
    if (!animate) return
    angle.current += Math.min(delta, 0.05) * ORBIT_SPEED
    const a = angle.current
    camera.position.set(
      center.x + Math.sin(a) * ORBIT_RADIUS,
      EYE_HEIGHT + 0.15,
      center.z + Math.cos(a) * ORBIT_RADIUS,
    )
    camera.lookAt(center.x, LOOK_Y, center.z)
  })

  return null
}

function LiveAtriumScene({
  layout,
  animate,
  reducedMotion,
}: {
  readonly layout: MuseumLayout
  readonly animate: boolean
  readonly reducedMotion: boolean
}) {
  const preset = QUALITY_PRESETS.low
  const player = useRef<PlayerState>(spawnState(layout))
  const center = useMemo(() => {
    if (layout.sculpture) {
      return { x: layout.sculpture.position[0], z: layout.sculpture.position[2] }
    }
    return atriumCenter(layout) ?? { x: layout.spawn[0], z: layout.spawn[2] }
  }, [layout])

  useEffect(() => {
    player.current = {
      x: center.x,
      z: center.z + ORBIT_RADIUS * 0.35,
      yaw: 0,
      pitch: 0,
    }
  }, [center.x, center.z])

  useEffect(() => () => disposeMaterials(), [])

  return (
    <Canvas
      frameloop={animate ? 'always' : 'demand'}
      dpr={[...preset.dpr]}
      gl={{
        antialias: preset.antialias,
        powerPreference: 'low-power',
        alpha: false,
      }}
      camera={{ fov: 48, near: 0.1, far: 120, position: [0, EYE_HEIGHT, ORBIT_RADIUS] }}
      style={{ width: '100%', height: '100%', touchAction: 'none', pointerEvents: 'none' }}
      onCreated={({ gl, invalidate }) => {
        gl.setClearColor(LIGHT_SPECS.hemisphereGround, 1)
        if (!animate) invalidate()
      }}
    >
      <color attach="background" args={[LIGHT_SPECS.hemisphereGround]} />
      <PlayerContext.Provider value={player}>
        <Architecture layout={layout} />
        <AtriumSculpture layout={layout} reducedMotion={reducedMotion || !animate} quality="low" />
        <SceneLighting layout={layout} preset={preset} quality="low" />
        <OrbitCamera center={center} animate={animate} />
      </PlayerContext.Provider>
    </Canvas>
  )
}

/** Live mini-scena Atrium na landingu: Low, bez Pointer Lock / sesji; SVG gdy brak WebGL. */
export function LandingMiniPreview() {
  const { t } = useTranslation()
  const webGl = useMemo(() => hasWebGlSupport(), [])
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion)
  const [visible, setVisible] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  const layout = useMemo(() => {
    try {
      return buildLandingDemoLayout()
    } catch {
      return null
    }
  }, [])

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReducedMotion(mq.matches)
    sync()
    mq.addEventListener?.('change', sync)
    return () => mq.removeEventListener?.('change', sync)
  }, [])

  useEffect(() => {
    const el = rootRef.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }
    const io = new IntersectionObserver(
      entries => {
        const entry = entries[0]
        setVisible(Boolean(entry?.isIntersecting))
      },
      { root: null, threshold: 0.12 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const live = webGl && layout !== null
  const animate = live && visible && !reducedMotion

  const diagram = (
    <div
      className="relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)] p-5"
      data-testid="landing-preview-fallback"
    >
      <LandingAtriumDiagram title={t('landing.preview.diagramTitle')} />
      <div className="flex items-center justify-between border-t border-[var(--color-border-subtle)] pt-2.5 text-xs text-[var(--color-text-secondary)]">
        <span className="font-display">{t('app.brand')}</span>
        <span className="font-mono-data text-[11px] text-[var(--color-text-muted)]">
          {t('room.kind.atrium')} · 1:10
        </span>
      </div>
    </div>
  )

  return (
    <div className="space-y-2.5" ref={rootRef}>
      {live ? (
        <div
          role="img"
          aria-label={t('landing.preview.ariaLabel')}
          data-testid="landing-preview-live"
          className="relative aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)]"
        >
          <PreviewErrorBoundary
            fallback={
              <div className="flex h-full flex-col justify-between p-5" data-testid="landing-preview-fallback">
                <LandingAtriumDiagram title={t('landing.preview.diagramTitle')} />
              </div>
            }
          >
            <div className="absolute inset-0">
              <LiveAtriumScene
                layout={layout}
                animate={animate}
                reducedMotion={reducedMotion}
              />
            </div>
          </PreviewErrorBoundary>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between border-t border-[var(--color-border-subtle)]/80 bg-[var(--color-bg-subtle)]/85 px-4 py-2 text-xs text-[var(--color-text-secondary)] backdrop-blur-[2px]">
            <span className="font-display">{t('app.brand')}</span>
            <span className="font-mono-data text-[11px] text-[var(--color-text-muted)]">
              {t('room.kind.atrium')} · demo
            </span>
          </div>
        </div>
      ) : (
        <div role="img" aria-label={t('landing.preview.fallbackAria')}>
          {diagram}
        </div>
      )}
      <p className="font-mono-data text-xs text-[var(--color-text-muted)]" data-testid="landing-preview-caption">
        {t('landing.preview.caption')}
      </p>
    </div>
  )
}
