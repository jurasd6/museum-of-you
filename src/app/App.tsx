import { useEffect, useMemo } from 'react'
import { useAppStore } from './store'
import { useSettingsStore, type MuseumSettings } from './settingsStore'
import { useMuseumStore } from './museumStore'
import { createMuseumSceneLabels } from './museumLabels'
import { LandingPage } from '../components/LandingPage'
import { BuildingScreen } from '../components/BuildingScreen'
import { BuildErrorScreen } from '../components/BuildErrorScreen'
import { GuestShareConfirmDialog } from '../components/GuestShareConfirmDialog'
import { HashErrorToast } from '../components/HashErrorToast'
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
import { exampleProfiles } from '../museum/generator/fixtures/profiles'
import { useInputMode } from '../controls/mobile'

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
  const profile = useAppStore(state => state.profile)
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
  const pendingGuestShare = useAppStore(state => state.pendingGuestShare)
  const confirmPendingGuestShare = useAppStore(state => state.confirmPendingGuestShare)
  const cancelPendingGuestShare = useAppStore(state => state.cancelPendingGuestShare)
  const clearHashError = useAppStore(state => state.clearHashError)
  const startOwnFromGuest = useAppStore(state => state.startOwnFromGuest)
  const exitToLanding = useAppStore(state => state.exitToLanding)
  const settings = useSettingsStore()
  const museum = useMuseumStore(state => state.museum)
  const buildError = useMuseumStore(state => state.error)
  const buildMuseum = useMuseumStore(state => state.build)
  const clearMuseumSession = useMuseumStore(state => state.clearSession)
  const clearMuseumAll = useMuseumStore(state => state.clearAll)
  const { t, num, locale } = useTranslation()
  const inputMode = useInputMode()

  const sceneLabels = useMemo(() => createMuseumSceneLabels(locale, num, inputMode), [locale, num, inputMode])
  // Live scene from museumStore (E1-06) wins; saved/guest/import fall back to activeLayout (E2-08).
  const sessionLayout = museum?.layout ?? activeLayout

  useEffect(() => {
    if (view !== 'building' || !profile || museum || buildError) return
    // E2-16 / D-012: build must use app activeSeed (e.g. after openSavedMuseum cold start).
    const seed = useAppStore.getState().activeSeed
    if (seed !== null) useMuseumStore.getState().setSeed(seed)
    buildMuseum(profile)
  }, [view, profile, museum, buildError, buildMuseum])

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

  const guestShareConfirm = pendingGuestShare ? (
    <GuestShareConfirmDialog
      onConfirm={() => {
        clearMuseumSession()
        confirmPendingGuestShare()
      }}
      onCancel={() => cancelPendingGuestShare()}
    />
  ) : null

  if (view === 'landing') {
    const latestSaved = savedMuseums[0]
    const hasSessionOrSaved = Boolean(sessionLayout) || savedMuseums.length > 0

    return (
      <>
        {guestShareConfirm}
        <LandingPage
          onStartOnboarding={() => {
            resetOnboarding()
            clearMuseumAll()
            setView('onboarding')
          }}
          onExploreDemo={() => {
            const demo = exampleProfiles.find(p => p.id === 'example-full')
            if (!demo) return
            clearMuseumAll()
            resetOnboarding()
            useAppStore.setState({
              answers: demo.answers,
              museumName: '',
              profile: demo.profile,
              view: 'building',
            })
          }}
          hasSavedMuseum={hasSessionOrSaved}
          onResumeMuseum={() => {
            if (sessionLayout) {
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
      </>
    )
  }

  if (view === 'onboarding') {
    const titleKey = STEP_TITLE_KEYS[step - 1] ?? 'onboarding.step1.title'
    const subtitleKey = STEP_SUBTITLE_KEYS[step - 1] ?? 'onboarding.step1.subtitle'
    const canProceed = validateStep(step, answers, museumName)

    const finishOrAdvance = () => {
      if (step >= TOTAL_QUICK_STEPS) {
        QuickAnswersSchema.parse(useAppStore.getState().answers)
        clearMuseumSession()
        finalizeOnboarding()
        setView('building')
        return
      }
      setStep(step + 1)
    }

    const handleSkip = () => {
      // First-time onboarding may clear name; edit flow must keep it (E2-16 / ROADMAP #15).
      if (step === 1 && useAppStore.getState().activeSeed === null) setMuseumName('')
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
      <>
        {guestShareConfirm}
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
      </>
    )
  }

  if (view === 'building') {
    if (buildError) {
      return (
        <>
          {guestShareConfirm}
          <BuildErrorScreen
            code={buildError.code}
            onRetry={() => {
              if (profile) buildMuseum(profile)
            }}
            onEditAnswers={() => {
              clearMuseumSession()
              beginEditAnswers()
            }}
          />
        </>
      )
    }
    return (
      <>
        {guestShareConfirm}
        <BuildingScreen
          ready={museum !== null}
          onEnterMuseum={() => setView('museum')}
          onEditAnswers={() => {
            clearMuseumSession()
            beginEditAnswers()
          }}
        />
      </>
    )
  }

  if (!sessionLayout) {
    return (
      <>
        {guestShareConfirm}
        <BuildingScreen
          ready={false}
          onEnterMuseum={() => setView('building')}
          onEditAnswers={beginEditAnswers}
        />
      </>
    )
  }

  const trimmedTitle =
    mode === 'guest'
      ? t('guest.badge')
      : activeSnapshot?.name ?? (museumName.trim() || undefined)

  return (
    <>
      {guestShareConfirm}
      {hashErrorCode && <HashErrorToast code={hashErrorCode} onDismiss={clearHashError} />}
      <MuseumView
        {...(trimmedTitle ? { museumTitle: trimmedTitle } : {})}
        layout={sessionLayout}
        liveScene={sceneLabels}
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
        onEditAnswers={() => {
          clearMuseumSession()
          beginEditAnswers()
        }}
        onExitHome={() => {
          clearMuseumAll()
          exitToLanding()
        }}
        inputMode={inputMode}
      />
    </>
  )
}
