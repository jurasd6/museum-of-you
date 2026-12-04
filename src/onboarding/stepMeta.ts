import type { QuickAnswers } from '../core/quick'
import type { TranslationKey } from '../localization'

export const TOTAL_QUICK_STEPS = 9

export const STEP_TITLE_KEYS: readonly TranslationKey[] = [
  'onboarding.step1.title',
  'onboarding.step2.title',
  'onboarding.step3.title',
  'onboarding.step4.title',
  'onboarding.step5.title',
  'onboarding.step6.title',
  'onboarding.step7.title',
  'onboarding.step8.title',
  'onboarding.step9.title',
]

export const STEP_SUBTITLE_KEYS: readonly TranslationKey[] = [
  'onboarding.step1.subtitle',
  'onboarding.step2.subtitle',
  'onboarding.step3.subtitle',
  'onboarding.step4.subtitle',
  'onboarding.step5.subtitle',
  'onboarding.step6.subtitle',
  'onboarding.step7.subtitle',
  'onboarding.step8.subtitle',
  'onboarding.step9.subtitle',
]

/** Fields belonging to each Quick step (museum name is session-only). */
export const STEP_ANSWER_KEYS: Record<number, readonly (keyof QuickAnswers)[]> = {
  1: [],
  2: ['age'],
  3: ['sleep'],
  4: ['work-study'],
  5: ['screen'],
  6: ['coffee', 'tea', 'water', 'pizza', 'reading-pages', 'steps', 'km'],
  7: ['music', 'movement'],
  8: ['interests', 'travel'],
  9: ['style'],
}

export function isInRange(value: number, min: number, max: number, step: number): boolean {
  if (!Number.isFinite(value) || value < min || value > max) return false
  const scaled = Math.round((value - min) / step)
  return Math.abs(min + scaled * step - value) < 1e-9
}
