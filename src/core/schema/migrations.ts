import { z } from 'zod'
import { age, day, key, label } from './common'
import { UserProfileSchema, type UserProfile } from './profile'

const ProfileV0Schema = z.strictObject({
  schemaVersion: z.literal(0), id: key, nickname: label.optional(), age: age.optional(), asOf: day,
})
const header = z.object({ schemaVersion: z.int() })

export function readUserProfile(raw: unknown): UserProfile {
  switch (header.parse(raw).schemaVersion) {
    case 0: {
      const old = ProfileV0Schema.parse(raw)
      return UserProfileSchema.parse({
        schemaVersion: 1, id: old.id, ...(old.nickname && { alias: old.nickname }),
        answers: { schemaVersion: 1, asOf: old.asOf, ...(old.age !== undefined && { age: old.age }), activities: [] },
        habits: [], periods: [], memories: [], achievements: [],
      })
    }
    case 1: return UserProfileSchema.parse(raw)
    default: throw new RangeError('Nieobsługiwana wersja profilu')
  }
}
