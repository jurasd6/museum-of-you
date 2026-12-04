import { QUICK_ACTIVITIES, QUICK_MUSEUM_NAME, QUICK_QUESTIONS } from '../core/quick'
import type { QuickAnswers } from '../core/quick'
import { InterestSchema, TravelSchema, MAX_INTERESTS } from '../core/schema/profile'
import { RangeSliderField } from '../components/RangeSliderField'
import { useTranslation } from '../localization/useTranslation'
import type { TranslationKey } from '../localization'

type Interest = (typeof InterestSchema.options)[number]
type Travel = (typeof TravelSchema.options)[number]

interface StepFieldsProps {
  step: number
  museumName: string
  answers: QuickAnswers
  onMuseumName: (value: string) => void
  onAnswers: (patch: Partial<Record<keyof QuickAnswers, QuickAnswers[keyof QuickAnswers] | undefined>>) => void
}

const HABIT_IDS = ['coffee', 'tea', 'water', 'pizza', 'reading-pages', 'steps', 'km'] as const

const HABIT_LABEL_KEYS: Record<(typeof HABIT_IDS)[number], TranslationKey> = {
  coffee: 'onboarding.step6.coffee.label',
  tea: 'onboarding.step6.tea.label',
  water: 'onboarding.step6.water.label',
  pizza: 'onboarding.step6.pizza.label',
  'reading-pages': 'onboarding.step6.reading.label',
  steps: 'onboarding.step6.steps.label',
  km: 'onboarding.step6.km.label',
}

const HABIT_UNIT_KEYS: Record<(typeof HABIT_IDS)[number], TranslationKey> = {
  coffee: 'onboarding.step6.coffee.unit',
  tea: 'onboarding.step6.tea.unit',
  water: 'onboarding.step6.water.unit',
  pizza: 'onboarding.step6.pizza.unit',
  'reading-pages': 'onboarding.step6.reading.unit',
  steps: 'onboarding.step6.steps.unit',
  km: 'onboarding.step6.km.unit',
}

const TRAVEL_KEYS: Record<Travel, TranslationKey> = {
  rarely: 'onboarding.step8.travel.rarely',
  'few-per-year': 'onboarding.step8.travel.few_times',
  often: 'onboarding.step8.travel.often',
  'very-often': 'onboarding.step8.travel.very_often',
}

const INTEREST_KEYS: Record<Interest, TranslationKey> = {
  books: 'onboarding.step8.interest.books',
  film: 'onboarding.step8.interest.film',
  music: 'onboarding.step8.interest.music',
  gaming: 'onboarding.step8.interest.gaming',
  sport: 'onboarding.step8.interest.sport',
  science: 'onboarding.step8.interest.science',
  design: 'onboarding.step8.interest.design',
  travel: 'onboarding.step8.interest.travel',
  cooking: 'onboarding.step8.interest.cooking',
  nature: 'onboarding.step8.interest.nature',
}

const COMING_SOON_STYLES = [
  { id: 'midnight-museum', titleKey: 'onboarding.step9.style.midnight_museum.title' as const },
  { id: 'future-archive', titleKey: 'onboarding.step9.style.future_archive.title' as const },
  { id: 'classical', titleKey: 'onboarding.step9.style.classical.title' as const },
]

export function StepFields({
  step,
  museumName,
  answers,
  onMuseumName,
  onAnswers,
}: StepFieldsProps) {
  const { t } = useTranslation()

  if (step === 1) {
    return (
      <div className="space-y-3">
        <label
          htmlFor="museum-name"
          className="block text-sm font-medium text-[var(--color-text-primary)]"
        >
          {t('onboarding.step1.label')}
        </label>
        <input
          id="museum-name"
          type="text"
          maxLength={QUICK_MUSEUM_NAME.maxLength}
          value={museumName}
          placeholder={t('onboarding.step1.placeholder')}
          onChange={e => onMuseumName(e.target.value)}
          className="min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-3 py-2 text-base text-[var(--color-text-primary)] focus:border-[var(--color-border-strong)]"
        />
        <p className="text-xs text-[var(--color-text-muted)]">{t('onboarding.step1.hint')}</p>
      </div>
    )
  }

  if (step === 2) return <AgeStep answers={answers} onAnswers={onAnswers} />
  if (step === 3) {
    const spec = QUICK_ACTIVITIES.sleep
    return (
      <RangeSliderField
        label={t('onboarding.step3.title')}
        value={answers.sleep?.value}
        placeholderValue={spec.value.hint ?? 7.5}
        min={spec.value.min}
        max={spec.value.max}
        step={spec.value.step}
        unit={t('onboarding.step3.unit')}
        onChange={next => onAnswers({ sleep: next === undefined ? undefined : { value: next } })}
      />
    )
  }
  if (step === 4) return <WorkStudyStep answers={answers} onAnswers={onAnswers} />
  if (step === 5) return <ScreenStep answers={answers} onAnswers={onAnswers} />
  if (step === 6) return <HabitsStep answers={answers} onAnswers={onAnswers} />
  if (step === 7) return <MusicMovementStep answers={answers} onAnswers={onAnswers} />
  if (step === 8) return <TravelInterestsStep answers={answers} onAnswers={onAnswers} />
  return <StyleStep answers={answers} onAnswers={onAnswers} />
}

function AgeStep({
  answers,
  onAnswers,
}: {
  answers: QuickAnswers
  onAnswers: StepFieldsProps['onAnswers']
}) {
  const { t } = useTranslation()
  const age = answers.age
  const mode: 'range' | 'year' =
    age !== undefined && typeof age === 'object' && 'birthYear' in age ? 'year' : 'range'
  const birthYear =
    age !== undefined && typeof age === 'object' && 'birthYear' in age ? age.birthYear : undefined
  const selectedBandKey =
    age !== undefined && typeof age === 'object' && 'min' in age
      ? `${age.min}-${age.max ?? 'plus'}`
      : null
  const yearSpec = QUICK_QUESTIONS.age.birthYear
  const yearValid =
    birthYear === undefined ||
    (Number.isInteger(birthYear) && birthYear >= yearSpec.min && birthYear <= yearSpec.max)

  return (
    <div className="space-y-5">
      <div
        role="group"
        aria-label={t('onboarding.step2.title')}
        className="inline-flex rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-0.5"
      >
        <button
          type="button"
          aria-pressed={mode === 'range'}
          onClick={() => {
            if (mode === 'year') onAnswers({ age: undefined })
          }}
          className={`min-h-[40px] cursor-pointer rounded-[var(--radius-xs)] px-3 text-sm font-medium ${
            mode === 'range'
              ? 'bg-[var(--color-accent-primary)] text-[var(--color-accent-primary-text)]'
              : 'text-[var(--color-text-secondary)]'
          }`}
        >
          {t('onboarding.step2.modeRange')}
        </button>
        <button
          type="button"
          aria-pressed={mode === 'year'}
          onClick={() => onAnswers({ age: { birthYear: birthYear ?? 1996 } })}
          className={`min-h-[40px] cursor-pointer rounded-[var(--radius-xs)] px-3 text-sm font-medium ${
            mode === 'year'
              ? 'bg-[var(--color-accent-primary)] text-[var(--color-accent-primary-text)]'
              : 'text-[var(--color-text-secondary)]'
          }`}
        >
          {t('onboarding.step2.modeYear')}
        </button>
      </div>

      {mode === 'range' ? (
        <div className="space-y-2">
          <p className="text-xs text-[var(--color-text-muted)]">{t('onboarding.step2.rangeHint')}</p>
          <div className="flex flex-wrap gap-2" role="listbox" aria-label={t('onboarding.step2.modeRange')}>
            {QUICK_QUESTIONS.age.bands.map(band => {
              const max = 'max' in band ? band.max : undefined
              const key = `${band.min}-${max ?? 'plus'}`
              const selected = selectedBandKey === key
              return (
                <button
                  key={key}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() =>
                    onAnswers({
                      age: max === undefined ? { min: band.min } : { min: band.min, max },
                    })
                  }
                  className={`min-h-[44px] cursor-pointer rounded-[var(--radius-sm)] border px-3 py-2 text-sm font-medium ${
                    selected
                      ? 'border-[var(--color-border-strong)] bg-[var(--color-bg-subtle)] text-[var(--color-text-primary)]'
                      : 'border-[var(--color-border-subtle)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-strong)]'
                  }`}
                >
                  {t(band.labelKey as TranslationKey)}
                </button>
              )
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <label
            htmlFor="birth-year"
            className="block text-sm font-medium text-[var(--color-text-primary)]"
          >
            {t('onboarding.step2.yearLabel')}
          </label>
          <input
            id="birth-year"
            type="number"
            min={yearSpec.min}
            max={yearSpec.max}
            step={yearSpec.step}
            value={birthYear ?? ''}
            placeholder={t('onboarding.step2.yearPlaceholder')}
            aria-invalid={!yearValid}
            onChange={e => {
              const raw = e.target.value.trim()
              if (raw === '') {
                onAnswers({ age: undefined })
                return
              }
              const parsed = Number(raw)
              if (Number.isFinite(parsed)) onAnswers({ age: { birthYear: parsed } })
            }}
            className="font-mono-data min-h-[44px] w-full max-w-[12rem] rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-3 py-2 text-base text-[var(--color-text-primary)]"
          />
          {!yearValid && (
            <p role="alert" className="text-xs font-medium text-[var(--color-status-danger-fg)]">
              {t('onboarding.validation.range', { min: yearSpec.min, max: yearSpec.max })}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

function WorkStudyStep({
  answers,
  onAnswers,
}: {
  answers: QuickAnswers
  onAnswers: StepFieldsProps['onAnswers']
}) {
  const { t } = useTranslation()
  const spec = QUICK_ACTIVITIES['work-study']
  const hours = answers['work-study']?.value
  const days = answers['work-study']?.daysPerWeek

  return (
    <div className="space-y-6">
      <RangeSliderField
        label={t('onboarding.step4.hoursLabel')}
        value={hours}
        placeholderValue={spec.value.hint ?? 8}
        min={spec.value.min}
        max={spec.value.max}
        step={spec.value.step}
        unit={t('onboarding.step4.hoursUnit')}
        onChange={next => {
          if (next === undefined) {
            onAnswers({ 'work-study': undefined })
            return
          }
          onAnswers({
            'work-study': {
              value: next,
              ...(days !== undefined ? { daysPerWeek: days } : {}),
            },
          })
        }}
      />
      <RangeSliderField
        label={t('onboarding.step4.daysLabel')}
        value={days}
        placeholderValue={spec.daysPerWeek.hint ?? 5}
        min={spec.daysPerWeek.min}
        max={spec.daysPerWeek.max}
        step={spec.daysPerWeek.step}
        unit={t('onboarding.step4.daysUnit')}
        integerOnly
        onChange={next => {
          if (hours === undefined && next === undefined) {
            onAnswers({ 'work-study': undefined })
            return
          }
          if (hours === undefined) {
            onAnswers({
              'work-study': {
                value: spec.value.hint ?? 8,
                ...(next !== undefined ? { daysPerWeek: next } : {}),
              },
            })
            return
          }
          onAnswers({
            'work-study': {
              value: hours,
              ...(next !== undefined ? { daysPerWeek: next } : {}),
            },
          })
        }}
      />
    </div>
  )
}

function ScreenStep({
  answers,
  onAnswers,
}: {
  answers: QuickAnswers
  onAnswers: StepFieldsProps['onAnswers']
}) {
  const { t } = useTranslation()
  const spec = QUICK_ACTIVITIES.screen
  const value = answers.screen?.value
  const overlap = answers.screen?.duringWorkStudy ?? true

  return (
    <div className="space-y-5">
      <RangeSliderField
        label={t('onboarding.step5.title')}
        value={value}
        placeholderValue={spec.value.hint ?? 4.5}
        min={spec.value.min}
        max={spec.value.max}
        step={spec.value.step}
        unit={t('onboarding.step5.unit')}
        onChange={next => {
          if (next === undefined) {
            onAnswers({ screen: undefined })
            return
          }
          onAnswers({ screen: { value: next, duringWorkStudy: overlap } })
        }}
      />
      <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-sm text-[var(--color-text-secondary)]">
        <input
          type="checkbox"
          checked={value === undefined ? true : overlap}
          disabled={value === undefined}
          onChange={e => {
            if (value === undefined) return
            onAnswers({ screen: { value, duringWorkStudy: e.target.checked } })
          }}
          className="h-4 w-4 accent-[var(--color-accent-primary)]"
        />
        <span>{t('onboarding.step5.overlapLabel')}</span>
      </label>
    </div>
  )
}

function HabitsStep({
  answers,
  onAnswers,
}: {
  answers: QuickAnswers
  onAnswers: StepFieldsProps['onAnswers']
}) {
  const { t } = useTranslation()

  return (
    <div className="divide-y divide-[var(--color-border-subtle)] border-y border-[var(--color-border-subtle)]">
      {HABIT_IDS.map(id => {
        const spec = QUICK_ACTIVITIES[id]
        const row = answers[id]
        const enabled = row !== undefined
        return (
          <div key={id} className="space-y-3 py-4">
            <label className="flex min-h-[40px] cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={enabled}
                onChange={e => {
                  if (!e.target.checked) {
                    onAnswers({ [id]: undefined })
                    return
                  }
                  onAnswers({
                    [id]: {
                      value: spec.value.hint ?? spec.value.min,
                      fromAge: spec.fromAge.hint ?? spec.fromAge.min,
                    },
                  })
                }}
                className="h-4 w-4 accent-[var(--color-accent-primary)]"
              />
              <span className="text-sm font-medium text-[var(--color-text-primary)]">
                {t(HABIT_LABEL_KEYS[id])}
              </span>
              {!enabled && (
                <span className="text-xs text-[var(--color-text-muted)]">
                  ({t('onboarding.step6.notApplicable')})
                </span>
              )}
            </label>
            {enabled && row && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <RangeSliderField
                  label={t(HABIT_UNIT_KEYS[id])}
                  value={row.value}
                  placeholderValue={spec.value.hint ?? spec.value.min}
                  min={spec.value.min}
                  max={spec.value.max}
                  step={spec.value.step}
                  unit={t(HABIT_UNIT_KEYS[id])}
                  integerOnly={spec.value.step >= 1}
                  onChange={next => {
                    if (next === undefined) {
                      onAnswers({ [id]: undefined })
                      return
                    }
                    onAnswers({ [id]: { value: next, fromAge: row.fromAge } })
                  }}
                />
                <div className="space-y-2">
                  <label
                    htmlFor={`from-age-${id}`}
                    className="block text-sm font-medium text-[var(--color-text-primary)]"
                  >
                    {t('onboarding.step6.sinceAge')}
                  </label>
                  <input
                    id={`from-age-${id}`}
                    type="number"
                    min={spec.fromAge.min}
                    max={spec.fromAge.max}
                    step={spec.fromAge.step}
                    value={row.fromAge ?? ''}
                    placeholder={String(spec.fromAge.hint ?? '')}
                    onChange={e => {
                      const raw = e.target.value.trim()
                      if (raw === '') {
                        onAnswers({ [id]: { value: row.value } })
                        return
                      }
                      const parsed = Number(raw)
                      if (Number.isFinite(parsed)) {
                        onAnswers({ [id]: { value: row.value, fromAge: parsed } })
                      }
                    }}
                    className="font-mono-data min-h-[44px] w-full rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-3 py-2 text-base"
                  />
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

function MusicMovementStep({
  answers,
  onAnswers,
}: {
  answers: QuickAnswers
  onAnswers: StepFieldsProps['onAnswers']
}) {
  const { t } = useTranslation()
  const musicSpec = QUICK_ACTIVITIES.music
  const moveSpec = QUICK_ACTIVITIES.movement
  const music = answers.music?.value
  const background = answers.music?.inBackground ?? true
  const movement = answers.movement?.value

  return (
    <div className="space-y-6">
      <RangeSliderField
        label={t('onboarding.step7.musicLabel')}
        value={music}
        placeholderValue={musicSpec.value.hint ?? 1.5}
        min={musicSpec.value.min}
        max={musicSpec.value.max}
        step={musicSpec.value.step}
        unit={t('onboarding.step7.musicUnit')}
        onChange={next => {
          if (next === undefined) {
            onAnswers({ music: undefined })
            return
          }
          onAnswers({ music: { value: next, inBackground: background } })
        }}
      />
      <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-sm text-[var(--color-text-secondary)]">
        <input
          type="checkbox"
          checked={music === undefined ? true : background}
          disabled={music === undefined}
          onChange={e => {
            if (music === undefined) return
            onAnswers({ music: { value: music, inBackground: e.target.checked } })
          }}
          className="h-4 w-4 accent-[var(--color-accent-primary)]"
        />
        <span>{t('onboarding.step7.musicOverlap')}</span>
      </label>
      <RangeSliderField
        label={t('onboarding.step7.movementLabel')}
        value={movement}
        placeholderValue={moveSpec.value.hint ?? 3}
        min={moveSpec.value.min}
        max={moveSpec.value.max}
        step={moveSpec.value.step}
        unit={t('onboarding.step7.movementUnit')}
        onChange={next => {
          if (next === undefined) {
            onAnswers({ movement: undefined })
            return
          }
          onAnswers({ movement: { value: next } })
        }}
      />
    </div>
  )
}

function TravelInterestsStep({
  answers,
  onAnswers,
}: {
  answers: QuickAnswers
  onAnswers: StepFieldsProps['onAnswers']
}) {
  const { t } = useTranslation()
  const interests = answers.interests ?? []

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <p className="text-sm font-medium text-[var(--color-text-primary)]">
          {t('onboarding.step8.travelLabel')}
        </p>
        <div className="flex flex-wrap gap-2" role="listbox" aria-label={t('onboarding.step8.travelLabel')}>
          {TravelSchema.options.map(value => {
            const selected = answers.travel === value
            return (
              <button
                key={value}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => onAnswers({ travel: value })}
                className={`min-h-[44px] cursor-pointer rounded-[var(--radius-sm)] border px-3 py-2 text-sm font-medium ${
                  selected
                    ? 'border-[var(--color-border-strong)] bg-[var(--color-bg-subtle)] text-[var(--color-text-primary)]'
                    : 'border-[var(--color-border-subtle)] text-[var(--color-text-secondary)]'
                }`}
              >
                {t(TRAVEL_KEYS[value])}
              </button>
            )
          })}
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-sm font-medium text-[var(--color-text-primary)]">
          {t('onboarding.step8.interestsLabel')}
        </p>
        <div className="flex flex-wrap gap-2" role="group" aria-label={t('onboarding.step8.interestsLabel')}>
          {InterestSchema.options.map(value => {
            const selected = interests.includes(value)
            return (
              <button
                key={value}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  if (selected) {
                    onAnswers({ interests: interests.filter(item => item !== value) })
                    return
                  }
                  if (interests.length >= MAX_INTERESTS) return
                  onAnswers({ interests: [...interests, value] })
                }}
                className={`min-h-[40px] cursor-pointer rounded-[var(--radius-sm)] border px-3 py-1.5 text-sm font-medium ${
                  selected
                    ? 'border-[var(--color-border-strong)] bg-[var(--color-bg-subtle)] text-[var(--color-text-primary)]'
                    : 'border-[var(--color-border-subtle)] text-[var(--color-text-secondary)]'
                }`}
              >
                {t(INTEREST_KEYS[value])}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function StyleStep({
  answers,
  onAnswers,
}: {
  answers: QuickAnswers
  onAnswers: StepFieldsProps['onAnswers']
}) {
  const { t } = useTranslation()
  const selected = answers.style ?? 'modern-gallery'

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <button
        type="button"
        aria-pressed={selected === 'modern-gallery'}
        onClick={() => onAnswers({ style: 'modern-gallery' })}
        className={`min-h-[96px] cursor-pointer rounded-[var(--radius-sm)] border p-4 text-left ${
          selected === 'modern-gallery'
            ? 'border-[var(--color-border-strong)] bg-[var(--color-bg-subtle)]'
            : 'border-[var(--color-border-subtle)]'
        }`}
      >
        <p className="text-sm font-semibold text-[var(--color-text-primary)]">
          {t('onboarding.step9.style.modern_gallery.title')}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-secondary)]">
          {t('onboarding.step9.style.modern_gallery.desc')}
        </p>
      </button>
      {COMING_SOON_STYLES.map(style => (
        <div
          key={style.id}
          aria-disabled="true"
          className="min-h-[96px] rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] p-4 opacity-60"
        >
          <p className="text-sm font-semibold text-[var(--color-text-muted)]">{t(style.titleKey)}</p>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">{t('onboarding.step9.comingSoon')}</p>
        </div>
      ))}
    </div>
  )
}
