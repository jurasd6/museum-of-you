import { useAppStore } from './store'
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
  const setView = useAppStore(state => state.setView)
  const step = useAppStore(state => state.onboardingStep)
  const setStep = useAppStore(state => state.setOnboardingStep)
  const museumName = useAppStore(state => state.museumName)
  const setMuseumName = useAppStore(state => state.setMuseumName)
  const answers = useAppStore(state => state.answers)
  const patchAnswers = useAppStore(state => state.patchAnswers)
  const clearStepAnswers = useAppStore(state => state.clearStepAnswers)
  const resetOnboarding = useAppStore(state => state.resetOnboarding)
  const { t } = useTranslation()

  if (view === 'landing') {
    return (
      <LandingPage
        onStartOnboarding={() => {
          resetOnboarding()
          setView('onboarding')
        }}
      />
    )
  }

  if (view === 'onboarding') {
    const titleKey = STEP_TITLE_KEYS[step - 1] ?? 'onboarding.step1.title'
    const subtitleKey = STEP_SUBTITLE_KEYS[step - 1] ?? 'onboarding.step1.subtitle'
    const canProceed = validateStep(step, answers, museumName)

    const finishOrAdvance = (nextAnswers = answers) => {
      if (step >= TOTAL_QUICK_STEPS) {
        QuickAnswersSchema.parse(nextAnswers)
        setView('building')
        return
      }
      setStep(step + 1)
    }

    const handleSkip = () => {
      if (step === 1) setMuseumName('')
      clearStepAnswers(STEP_ANSWER_KEYS[step] ?? [])
      finishOrAdvance(
        Object.fromEntries(
          Object.entries(answers).filter(([key]) => !(STEP_ANSWER_KEYS[step] ?? []).includes(key as keyof typeof answers)),
        ),
      )
    }

    const handleNext = () => {
      if (!canProceed) return
      if (step === TOTAL_QUICK_STEPS && answers.style === undefined) {
        const withStyle = { ...answers, style: 'modern-gallery' as const }
        patchAnswers({ style: 'modern-gallery' })
        finishOrAdvance(withStyle)
        return
      }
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
    return (
      <BuildingScreen
        onEnterMuseum={() => setView('museum')}
        onEditAnswers={() => {
          setStep(1)
          setView('onboarding')
        }}
      />
    )
  }

  const trimmedTitle = museumName.trim()

  return (
    <MuseumView
      {...(trimmedTitle ? { museumTitle: trimmedTitle } : {})}
      onEditAnswers={() => {
        setStep(1)
        setView('onboarding')
      }}
      onExitHome={() => setView('landing')}
    />
  )
}
