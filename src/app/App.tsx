import { useEffect, useMemo } from 'react'
import { useAppStore } from './store'
import { useSettingsStore } from './settingsStore'
import { useMuseumStore } from './museumStore'
import { createMuseumSceneLabels } from './museumLabels'
import { LandingPage } from '../components/LandingPage'
import { BuildingScreen } from '../components/BuildingScreen'
import { BuildErrorScreen } from '../components/BuildErrorScreen'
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
  const settings = useSettingsStore()
  const museum = useMuseumStore(state => state.museum)
  const buildError = useMuseumStore(state => state.error)
  const buildMuseum = useMuseumStore(state => state.build)
  const clearMuseumSession = useMuseumStore(state => state.clearSession)
  const clearMuseumAll = useMuseumStore(state => state.clearAll)
  const { t, num, locale } = useTranslation()
  const inputMode = useInputMode()

  const sceneLabels = useMemo(() => createMuseumSceneLabels(locale, num), [locale, num])

  useEffect(() => {
    if (view !== 'building' || !profile || museum || buildError) return
    buildMuseum(profile)
  }, [view, profile, museum, buildError, buildMuseum])

  if (view === 'landing') {
    return (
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
        clearMuseumSession()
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
        setView('landing')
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
    if (buildError) {
      return (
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
      )
    }
    return (
      <BuildingScreen
        ready={museum !== null}
        onEnterMuseum={() => setView('museum')}
        onEditAnswers={() => {
          clearMuseumSession()
          beginEditAnswers()
        }}
      />
    )
  }

  if (!museum) {
    return (
      <BuildingScreen
        ready={false}
        onEnterMuseum={() => setView('building')}
        onEditAnswers={beginEditAnswers}
      />
    )
  }

  const trimmedTitle = museumName.trim()

  return (
    <MuseumView
      {...(trimmedTitle ? { museumTitle: trimmedTitle } : {})}
      layout={museum.layout}
      liveScene={sceneLabels}
      settings={{
        mouseSensitivity: settings.mouseSensitivity,
        graphicsQuality: settings.graphicsQuality,
        reducedMotion: settings.reducedMotion,
      }}
      onEditAnswers={() => {
        clearMuseumSession()
        beginEditAnswers()
      }}
      onExitHome={() => {
        clearMuseumAll()
        setView('landing')
      }}
      inputMode={inputMode}
    />
  )
}