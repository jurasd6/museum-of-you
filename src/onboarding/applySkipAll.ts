import type { QuickAnswers } from '../core/quick'
import { STEP_ANSWER_KEYS, TOTAL_QUICK_STEPS } from './stepMeta'

/**
 * Simulates skipping every Quick step — answers stay empty (E1-00 contract).
 * Museum name is session-only and also cleared.
 */
export function applySkipAllSteps(): { answers: QuickAnswers; museumName: string } {
  let answers: QuickAnswers = {}
  for (let step = 1; step <= TOTAL_QUICK_STEPS; step++) {
    const keys = STEP_ANSWER_KEYS[step] ?? []
    if (keys.length === 0) continue
    const next: QuickAnswers = { ...answers }
    for (const key of keys) delete next[key]
    answers = next
  }
  return { answers, museumName: '' }
}
