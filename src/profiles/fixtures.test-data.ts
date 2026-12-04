import { quickAnswersToProfile } from '../core/quick'
import type { MuseumSnapshot } from '../core/schema'
import { MVP_ROOMS } from '../museum/generator/generate'
import { GENERATOR_VERSION } from '../museum/generator/random'
import { calculateStatistics } from '../statistics'

export function fixture(id = 'local-person'): MuseumSnapshot {
  const answers = quickAnswersToProfile({ age: 25, coffee: { value: 2, fromAge: 18 }, tea: { value: 3 } }, '2026-12-03')
  answers.activities[0]!.id = 'private-record'
  return { schemaVersion: 1, name: '<b>Example</b>', profile: { schemaVersion: 1, id, alias: 'private-alias', answers,
    periods: [], habits: [], memories: [{ schemaVersion: 1, id: 'm', title: 'private-memory', localPhotoId: 'private-photo' }], achievements: [] },
    config: { schemaVersion: 1, generatorVersion: GENERATOR_VERSION, seed: 35, style: 'modern-gallery', rooms: [...MVP_ROOMS],
      statistics: calculateStatistics(answers) } }
}
