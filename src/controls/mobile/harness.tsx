import { StrictMode, useCallback, useState } from 'react'
import { createRoot } from 'react-dom/client'
import type { MovementInput } from '../../core/contracts'
import '../../app/styles.css'
import { MobileControls, ZERO_MOVEMENT_INPUT, useInputMode } from './index'

function MobileHarnessApp() {
  const inputMode = useInputMode()
  const [lastInput, setLastInput] = useState<MovementInput>(ZERO_MOVEMENT_INPUT)
  const [maxForward, setMaxForward] = useState(0)
  const [interactCount, setInteractCount] = useState(0)
  const [mapCount, setMapCount] = useState(0)
  const [lookSamples, setLookSamples] = useState(0)
  const hideTelemetry =
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('clean')

  const handleInput = useCallback((input: MovementInput) => {
    setLastInput(input)
    setMaxForward(prev => Math.max(prev, input.forward))
    if (input.lookYaw !== 0 || input.lookPitch !== 0) {
      setLookSamples(prev => prev + 1)
    }
    if (input.interact) {
      setInteractCount(prev => prev + 1)
    }
  }, [])

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-[#d9d5cb] text-[var(--color-text-primary)]">
      {/* Architectural gallery backdrop for visual contrast check (no 3D runtime needed) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 390 844"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <rect x="0" y="0" width="390" height="520" fill="#e6e2d8" />
        <rect x="0" y="520" width="390" height="324" fill="#c8c2b6" />
        <line x1="0" y1="520" x2="390" y2="520" stroke="#9e9b93" strokeWidth="1" />
        <rect x="75" y="150" width="240" height="370" fill="#efece4" stroke="#b8b3a8" strokeWidth="1" />
        <rect x="135" y="210" width="120" height="240" fill="#dedad0" stroke="#9e9b93" strokeWidth="1" />
      </svg>

      {/* Center reticle matching hud.md */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-1/2 left-1/2 z-10 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--color-hud-reticle-outline)] bg-transparent ring-1 ring-[var(--color-hud-reticle)]"
      />

      {/* Non-interactive telemetry readout for dev & e2e verification */}
      {!hideTelemetry && (
        <div
          data-testid="harness-telemetry"
          className="pointer-events-none fixed inset-x-4 top-18 z-10 flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-xs)] border border-[var(--color-border-subtle)] bg-[rgba(247,246,242,0.86)] px-3 py-1.5 font-mono-data text-[11px] text-[var(--color-text-primary)]"
        >
          <span data-testid="telemetry-mode">mode:{inputMode}</span>
          <span data-testid="telemetry-forward">fwd:{lastInput.forward.toFixed(2)}</span>
          <span data-testid="telemetry-max-forward">maxFwd:{maxForward.toFixed(2)}</span>
          <span data-testid="telemetry-strafe">str:{lastInput.strafe.toFixed(2)}</span>
          <span data-testid="telemetry-look">look:{lookSamples}</span>
          <span data-testid="telemetry-interact">int:{interactCount}</span>
          <span data-testid="telemetry-map">map:{mapCount}</span>
        </div>
      )}

      <MobileControls
        onInput={handleInput}
        sensitivity={1}
        interactAvailable={true}
        interactLabel="Inspect · 5,114 Coffee Cups"
        roomLabel="Hall of Habits"
        onMap={() => setMapCount(prev => prev + 1)}
        onMenu={() => {}}
        locale="en"
      />
    </main>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MobileHarnessApp />
  </StrictMode>,
)
