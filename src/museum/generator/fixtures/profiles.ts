import { quickAnswersToProfile, type QuickAnswers } from '../../../core/quick'
import type { ProfileInput } from '../../../core/schema'

/**
 * PRZYKŁADOWE, FIKCYJNE profile (nie są danymi żadnej osoby) — do testów generatora.
 * Jeden z nich może zostać profilem demo (D-022); wtedy musi być w UI wyraźnie oznaczony jako przykład.
 */
export interface ExampleProfile {
  readonly id: string
  /** Opis dla ludzi — zawsze z dopiskiem „przykład”. */
  readonly note: string
  readonly answers: QuickAnswers
  readonly profile: ProfileInput
}

/** Stały dzień odniesienia przykładów i profilu demo — wynik demo nie zależy od daty uruchomienia. */
export const DEMO_AS_OF = '2026-12-01'
export const EXAMPLE_AS_OF = DEMO_AS_OF

const example = (id: string, note: string, answers: QuickAnswers): ExampleProfile =>
  ({ id, note, answers, profile: quickAnswersToProfile(answers, EXAMPLE_AS_OF) })

export const exampleProfiles: readonly ExampleProfile[] = [
  example('example-full', 'Przykład (fikcyjna osoba): komplet odpowiedzi Quick, 34 lata, praca biurowa', {
    age: 34, sleep: { value: 7.5 }, 'work-study': { value: 8, daysPerWeek: 5 }, screen: { value: 4.5, duringWorkStudy: true },
    coffee: { value: 2, fromAge: 18 }, tea: { value: 1, fromAge: 12 }, water: { value: 6, fromAge: 6 },
    'reading-pages': { value: 20, fromAge: 12 }, steps: { value: 8000, fromAge: 10 },
    music: { value: 1.5, inBackground: true }, movement: { value: 3 }, interests: ['books', 'music', 'nature'], travel: 'few-per-year',
    style: 'modern-gallery',
  }),
  example('example-senior', 'Przykład (fikcyjna osoba): przedział wieku 55–64, dużo kawy i kroków, bez danych cyfrowych', {
    age: { min: 55, max: 64 }, sleep: { value: 6.5 }, 'work-study': { value: 9 },
    coffee: { value: 4, fromAge: 16 }, water: { value: 8 }, steps: { value: 12000, fromAge: 4 }, movement: { value: 6 },
  }),
  example('example-student', 'Przykład (fikcyjna osoba): rocznik 2005, dużo ekranu, muzyki i czytania', {
    age: { birthYear: 2005 }, sleep: { value: 8.5 }, screen: { value: 7 }, music: { value: 4 },
    tea: { value: 3, fromAge: 10 }, 'reading-pages': { value: 60, fromAge: 8 }, interests: ['gaming', 'film'],
  }),
]

/**
 * Profil demo (D-022): PRZYKŁAD — fikcyjna osoba (`example-full`), dzień odniesienia `DEMO_AS_OF`.
 * UI musi go oznaczać jako przykład; nie łączyć z danymi użytkownika.
 */
export const DEMO_PROFILE: ExampleProfile = exampleProfiles[0] as ExampleProfile
