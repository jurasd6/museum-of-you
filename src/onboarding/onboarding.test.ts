import { describe, expect, it } from 'vitest'
import { QuickAnswersSchema, quickAnswersToProfile } from '../core/quick'
import { applySkipAllSteps } from './applySkipAll'
import { validateStep } from './validateStep'

describe('quick onboarding flow', () => {
  it('skipping all steps yields valid empty QuickAnswers', () => {
    const { answers, museumName } = applySkipAllSteps()
    expect(museumName).toBe('')
    expect(answers).toEqual({})
    expect(QuickAnswersSchema.parse(answers)).toEqual({})
    expect(quickAnswersToProfile(answers, '2026-12-03')).toEqual({
      schemaVersion: 1,
      asOf: '2026-12-03',
      activities: [],
    })
  })

  it('empty drafts remain valid so every step can be skipped or advanced', () => {
    for (let step = 1; step <= 9; step++) {
      expect(validateStep(step, {}, '')).toBe(true)
    }
  })

  it('rejects out-of-range values on numeric steps', () => {
    expect(validateStep(3, { sleep: { value: 20 } }, '')).toBe(false)
    expect(validateStep(3, { sleep: { value: 7.5 } }, '')).toBe(true)
    expect(validateStep(4, { 'work-study': { value: 8, daysPerWeek: 9 } }, '')).toBe(false)
    expect(validateStep(2, { age: { birthYear: 1910 } }, '')).toBe(false)
  })
})
