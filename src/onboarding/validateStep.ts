import { QUICK_ACTIVITIES, QUICK_MUSEUM_NAME } from '../core/quick'
import type { QuickAnswers } from '../core/quick'
import { MAX_INTERESTS } from '../core/schema/profile'
import { isInRange } from './stepMeta'

export function validateStep(
  step: number,
  answers: QuickAnswers,
  museumName: string,
): boolean {
  if (step === 1) return museumName.length <= QUICK_MUSEUM_NAME.maxLength

  if (step === 2) {
    const age = answers.age
    if (age === undefined) return true
    if (typeof age === 'object' && 'birthYear' in age) {
      return Number.isInteger(age.birthYear) && age.birthYear >= 1920 && age.birthYear <= 2020
    }
    return true
  }

  if (step === 3) {
    const value = answers.sleep?.value
    const spec = QUICK_ACTIVITIES.sleep.value
    return value === undefined || isInRange(value, spec.min, spec.max, spec.step)
  }

  if (step === 4) {
    const row = answers['work-study']
    const spec = QUICK_ACTIVITIES['work-study']
    if (row?.value !== undefined && !isInRange(row.value, spec.value.min, spec.value.max, spec.value.step)) {
      return false
    }
    if (
      row?.daysPerWeek !== undefined &&
      !isInRange(row.daysPerWeek, spec.daysPerWeek.min, spec.daysPerWeek.max, spec.daysPerWeek.step)
    ) {
      return false
    }
    return true
  }

  if (step === 5) {
    const value = answers.screen?.value
    const spec = QUICK_ACTIVITIES.screen.value
    return value === undefined || isInRange(value, spec.min, spec.max, spec.step)
  }

  if (step === 6) {
    for (const id of ['coffee', 'tea', 'water', 'pizza', 'reading-pages', 'steps', 'km'] as const) {
      const row = answers[id]
      const spec = QUICK_ACTIVITIES[id]
      if (row?.value !== undefined && !isInRange(row.value, spec.value.min, spec.value.max, spec.value.step)) {
        return false
      }
      if (
        row?.fromAge !== undefined &&
        !isInRange(row.fromAge, spec.fromAge.min, spec.fromAge.max, spec.fromAge.step)
      ) {
        return false
      }
    }
    return true
  }

  if (step === 7) {
    const music = answers.music?.value
    const movement = answers.movement?.value
    const musicOk =
      music === undefined ||
      isInRange(music, QUICK_ACTIVITIES.music.value.min, QUICK_ACTIVITIES.music.value.max, QUICK_ACTIVITIES.music.value.step)
    const moveOk =
      movement === undefined ||
      isInRange(
        movement,
        QUICK_ACTIVITIES.movement.value.min,
        QUICK_ACTIVITIES.movement.value.max,
        QUICK_ACTIVITIES.movement.value.step,
      )
    return musicOk && moveOk
  }

  if (step === 8) {
    return (answers.interests?.length ?? 0) <= MAX_INTERESTS
  }

  return true
}
