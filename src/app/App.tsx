import { useEffect } from 'react'
import { useAppStore } from './store'
import { useSettingsStore, type MuseumSettings } from './settingsStore'
import { LandingPage } from '../components/LandingPage'
import { BuildingScreen } from '../components/BuildingScreen'
import { MuseumView } from '../components/MuseumView'
import { QuickOnboardingShell } from '../onboarding/QuickOnboardingShell'
import { StepFields } from '../onboarding/StepFields'
import {
  STEP_ANSWER_KEYS,
  STEP_SUBTITLE_KEYS,
  STEP_TITLE_KEYS,
  TOTAL_QUICK_STEPS,
} from '../onboarding/stepMeta'
import { validateStep } from '../onboarding/validateStep'
import { useTranslation } from '../localization/useTranslation'
import { QuickAnswersSchema } from '../core/quick'

export function App() {
  const view = useAppStore(state => state.view)
  const mode = useAppStore(state => state.mode)
  const setView = useAppStore(state => state.setView)
  const step = useAppStore(state => state.onboardingStep)
  const setStep = useAppStore(state => state.setOnboardingStep)
  const museumName = useAppStore(state => state.museumName)
  const setMuseumName = useAppStore(state => state.setMuseumName)
  const answers = useAppStore(state => state.answers)
  const patchAnswers = useAppStore(state => state.patchAnswers)
  const clearStepAnswers = useAppStore(state => state.clearStepAnswers)
  const finalizeOnboarding = useAppStore(state => state.finalizeOnboarding)
  const beginEditAnswers = useAppStore(state => state.beginEditAnswers)
  const resetOnboarding = useAppStore(state => state.resetOnboarding)
  const activeSnapshot = useAppStore(state => state.activeSnapshot)
  const activeLayout = useAppStore(state => state.activeLayout)
  const isSavedLocally = useAppStore(state => state.isSavedLocally)
  const saveWarningCode = useAppStore(state => state.saveWarningCode)
  const hashErrorCode = useAppStore(state => state.hashErrorCode)
  const savedMuseums = useAppStore(state => state.savedMuseums)
  const refreshSavedMuseums = useAppStore(state => state.refreshSavedMuseums)
  const persistActiveSnapshot = useAppStore(state => state.persistActiveSnapshot)
  const openSavedMuseum = useAppStore(state => state.openSavedMuseum)
  const deleteSavedMuseum = useAppStore(state => state.deleteSavedMuseum)
  const deleteAllMuseums = useAppStore(state => state.deleteAllMuseums)
  const openImportedFile = useAppStore(state => state.openImportedFile)
  const openShareHash = useAppStore(state => state.openShareHash)
  const clearHashError = useAppStore(state => state.clearHashError)
  const startOwnFromGuest = useAppStore(state => state.startOwnFromGuest)
  const exitToLanding = useAppStore(state => state.exitToLanding)

  const settings = useSettingsStore()
  const { t } = useTranslation()

  // Initial load: refresh local museums + check #m= share fragment on mount & hashchange
  useEffect(() => {
    void refreshSavedMuseums()

    const handleHash = () => {
      if (typeof window === 'undefined') return
      if (window.location.hash.startsWith('#m=')) {
        void openShareHash(window.location.hash, window.location.href)
      }
    }
    handleHash()
    window.addEventListener('hashchange', handleHash)
    return () => window.removeEventListener('hashchange', handleHash)
  }, [openShareHash, refreshSavedMuseums])

  const handleUpdateSettings = (patch: Partial<MuseumSettings>) => {
    settings.updateSettings(patch)
    const persistsInRow =
      patch.graphicsQuality !== undefined || patch.reducedMotion !== undefined
    if (persistsInRow && mode === 'private' && activeSnapshot && isSavedLocally) {
      void persistActiveSnapshot()
    }
  }

  if (view === 'landing') {
    const latestSaved = savedMuseums[0]
    const hasSessionOrSaved = Boolean(activeLayout) || savedMuseums.length > 0

    return (
      <LandingPage
        onStartOnboarding={() => {
          resetOnboarding()
          setView('onboarding')
        }}
        hasSavedMuseum={hasSessionOrSaved}
        onResumeMuseum={() => {
          if (activeLayout) {
            setView('museum')
            return
          }
          if (latestSaved) {
            void openSavedMuseum(latestSaved.profileId, latestSaved.id)
          }
        }}
        savedMuseums={savedMuseums}
        onOpenSavedMuseum={openSavedMuseum}
        onDeleteSavedMuseum={deleteSavedMuseum}
        onDeleteAllMuseums={deleteAllMuseums}
        onImportFile={openImportedFile}
        hashErrorCode={hashErrorCode}
        onDismissHashError={clearHashError}
      />
    )
  }

  if (view === 'onboarding') {
    const titleKey = STEP_TITLE_KEYS[step - 1] ?? 'onboarding.step1.title'
    const subtitleKey = STEP_SUBTITLE_KEYS[step - 1] ?? 'onboarding.step1.subtitle'
    const canProceed = validateStep(step, answers, museumName)

    const finishOrAdvance = () => {
      if (step >= TOTAL_QUICK_STEPS) {
        QuickAnswersSchema.parse(useAppStore.getState().answers)
        finalizeOnboarding()
        setView('building')
        return
      }
      setStep(step + 1)
    }

    const handleSkip = () => {
      if (step === 1) setMuseumName('')
      clearStepAnswers(STEP_ANSWER_KEYS[step] ?? [])
      finishOrAdvance()
    }

    const handleNext = () => {
      if (!canProceed) return
      finishOrAdvance()
    }

    const handleBack = () => {
      if (step <= 1) {
        exitToLanding()
        return
      }
      setStep(step - 1)
    }

    return (
      <QuickOnboardingShell
        step={step}
        title={t(titleKey)}
        subtitle={t(subtitleKey)}
        canProceed={canProceed}
        onBack={handleBack}
        onSkip={handleSkip}
        onNext={handleNext}
      >
        <StepFields
          step={step}
          museumName={museumName}
          answers={answers}
          onMuseumName={setMuseumName}
          onAnswers={patchAnswers}
        />
      </QuickOnboardingShell>
    )
  }

  if (view === 'building') {
    return (
      <BuildingScreen
        onEnterMuseum={() => setView('museum')}
        onEditAnswers={beginEditAnswers}
      />
    )
  }

  const trimmedTitle =
    mode === 'guest'
      ? t('guest.badge')
      : activeSnapshot?.name ?? (museumName.trim() || undefined)

  return (
    <MuseumView
      {...(trimmedTitle ? { museumTitle: trimmedTitle } : {})}
      {...(activeLayout ? { layout: activeLayout } : {})}
      snapshot={activeSnapshot}
      guestMode={mode === 'guest'}
      isSavedLocally={isSavedLocally}
      saveWarningCode={saveWarningCode}
      settings={{
        mouseSensitivity: settings.mouseSensitivity,
        graphicsQuality: settings.graphicsQuality,
        reducedMotion: settings.reducedMotion,
      }}
      onUpdateSettings={handleUpdateSettings}
      onSaveLocal={() => void persistActiveSnapshot()}
      onBuildOwn={startOwnFromGuest}
      onEditAnswers={beginEditAnswers}
      onExitHome={exitToLanding}
    />
  )
}
