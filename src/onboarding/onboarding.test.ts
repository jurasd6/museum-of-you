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

  it('validates pizza and km like other step-6 habits (optional, ranged)', () => {
    expect(validateStep(6, {}, '')).toBe(true)
    expect(validateStep(6, { pizza: { value: 2, fromAge: 16 } }, '')).toBe(true)
    expect(validateStep(6, { pizza: { value: 6 } }, '')).toBe(false)
    expect(validateStep(6, { pizza: { value: 1, fromAge: 5 } }, '')).toBe(false)
    expect(validateStep(6, { km: { value: 5, fromAge: 12 } }, '')).toBe(true)
    expect(validateStep(6, { km: { value: 120 } }, '')).toBe(false)
    expect(validateStep(6, { km: { value: 3, fromAge: 3 } }, '')).toBe(false)
    expect(QuickAnswersSchema.parse({ pizza: { value: 1.5, fromAge: 16 }, km: { value: 4 } })).toEqual({
      pizza: { value: 1.5, fromAge: 16 },
      km: { value: 4 },
    })
  })
})
