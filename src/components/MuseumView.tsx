import { Canvas } from '@react-three/fiber'
import { ArrowLeft, SlidersHorizontal } from 'lucide-react'
import { useTranslation } from '../localization/useTranslation'

interface MuseumViewProps {
  museumTitle?: string
  onEditAnswers: () => void
  onExitHome: () => void
}

export function MuseumView({
  museumTitle,
  onEditAnswers,
  onExitHome,
}: MuseumViewProps) {
  const { t } = useTranslation()
  const displayTitle = museumTitle?.trim() || t('app.untitledMuseum')

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[var(--color-bg-canvas)]">
      <Canvas frameloop="demand" camera={{ position: [2, 2, 3] }}>
        <color attach="background" args={['#eeeae1']} />
        <mesh>
          <boxGeometry />
          <meshNormalMaterial />
        </mesh>
      </Canvas>

      {/* Minimal top-left overlay bar (Dark Glass HUD token) */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-wrap items-center justify-between gap-2 p-4">
        <div className="pointer-events-auto rounded-[var(--radius-xs)] border border-[var(--color-hud-border)] bg-[var(--color-hud-bg-glass)] px-3 py-1.5 text-[var(--color-hud-text-primary)] backdrop-blur-md">
          <p className="text-xs font-medium tracking-wide">{displayTitle}</p>
          <p className="text-[11px] text-[var(--color-hud-text-secondary)]">
            {t('app.museum.placeholderDesc')}
          </p>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onEditAnswers}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-hud-border)] bg-[var(--color-hud-bg-glass)] px-3 py-1.5 text-xs font-medium text-[var(--color-hud-text-primary)] backdrop-blur-md hover:bg-[var(--color-hud-bg-solid)]"
          >
            <SlidersHorizontal size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>{t('app.editAnswers')}</span>
          </button>

          <button
            type="button"
            onClick={onExitHome}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-hud-border)] bg-[var(--color-hud-bg-glass)] px-3 py-1.5 text-xs font-medium text-[var(--color-hud-text-primary)] backdrop-blur-md hover:bg-[var(--color-hud-bg-solid)]"
          >
            <ArrowLeft size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>{t('app.exitHome')}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
