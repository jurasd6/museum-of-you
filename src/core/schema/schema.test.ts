import { expect, it } from 'vitest'
import {
  ActivityRecordSchema, ExhibitSchema, MuseumConfigSchema, MuseumLayoutSchema, MuseumSnapshotSchema,
  ProfileInputSchema, SharePackageSchema, StatisticSchema, UserProfileSchema, readUserProfile,
} from './index'

const activity = {
  schemaVersion: 1, id: 'coffee', activity: 'coffee', axis: 'age',
  period: { start: 18, breaks: [{ start: 19, end: 20 }], intensity: [{ start: 21, end: 22, multiplier: 0.5 }] },
  frequency: { value: 2, unit: 'count', per: 'day' },
}
const answers = { schemaVersion: 1, age: 25, asOf: '2026-01-01', activities: [activity] }
const profile = {
  schemaVersion: 1, id: 'local', answers, periods: [{ schemaVersion: 1, id: 'uni', title: 'Studia', start: '2020-01-01' }],
  habits: [{ schemaVersion: 1, id: 'am', activityId: 'coffee' }], memories: [{ schemaVersion: 1, id: 'one', title: 'Pierwszy dzień' }],
  achievements: [{ schemaVersion: 1, id: 'two', title: 'Dyplom' }],
}
const stat = { schemaVersion: 1, id: 'cupsDaily', value: 2, unit: 'count', kind: 'fact', source: 'coffee',
  method: 'method.declared', inputs: [{ key: 'cupsPerDay', value: 2, unit: 'count' }] }
const config = { schemaVersion: 1, generatorVersion: 1, seed: 0, style: 'modern-gallery', rooms: ['atrium'],
  statistics: { schemaVersion: 1, asOf: answers.asOf, values: [stat] } }
const bounds = { x: 0, z: 0, width: 4, depth: 4 }
const layout = {
  schemaVersion: 1, generatorVersion: 1, seed: 0, style: 'modern-gallery', spawn: [1, 0, 1],
  rooms: [{ schemaVersion: 1, id: 'a', kind: 'atrium', bounds, entrance: [1, 0, 1], privacy: 'private' }],
  modules: [{ id: 'm', roomId: 'a', template: 'atrium', bounds, height: 4, rotation: 0, sockets: [] }],
  walls: [], doors: [], exhibits: [], lights: [], map: { rooms: [{ roomId: 'a', bounds }], passages: [] },
  collision: { origin: [0, 0], cellSize: 1, width: 4, depth: 4, cells: Array(16).fill(0), solids: [] }, fallback: false,
}

it('parsuje profil z encjami archiwum i pozwala pominąć wszystkie pytania', () => {
  expect(UserProfileSchema.parse(profile)).toEqual(profile)
  expect(ProfileInputSchema.parse({ schemaVersion: 1, asOf: answers.asOf, activities: [] }).activities).toEqual([])
})
it('sprawdza chronologię, jednostki i poprawność liczb', () => {
  expect(ActivityRecordSchema.safeParse({ ...activity, axis: 'date', period: { start: '2020-02-29', end: '2025-01-01', breaks: [], intensity: [] } }).success).toBe(true)
  expect(ActivityRecordSchema.safeParse({ ...activity, period: { ...activity.period, end: 17 } }).success).toBe(false)
  expect(ActivityRecordSchema.safeParse({ ...activity, period: { ...activity.period, breaks: [{ start: 20, end: 21 }, { start: 20, end: 22 }] } }).success).toBe(false)
  expect(StatisticSchema.safeParse({ ...stat, unit: 'unknown' }).success).toBe(false)
  expect(StatisticSchema.safeParse({ ...stat, value: Infinity }).success).toBe(false)
})
it('parsuje konfigurację, eksponat, układ i migawkę po obiegu JSON', () => {
  const exhibit = { schemaVersion: 1, id: 'e', roomId: 'a', type: 'objectWall', geometry: 'cup', title: 'exhibit.cups',
    description: 'description.cups', statistic: stat, confidence: 'declared', position: [2, 0, 2], yaw: 0, size: [1, 1, 1],
    space: { footprint: { x: 2, z: 2, width: 1, depth: 1 }, clearance: 1, mount: 'wall' },
    interaction: 'inspect', animation: 'still', privacy: 'private' }
  ExhibitSchema.parse(exhibit)
  expect(ExhibitSchema.safeParse({ ...exhibit, confidence: 'estimated' }).success).toBe(false)
  expect(ExhibitSchema.safeParse({ ...exhibit, scale: { mode: 'groups', unitsPerModel: 10, fullModels: 1, remainder: 10 } }).success).toBe(false)
  MuseumConfigSchema.parse(config)
  const snapshot = { schemaVersion: 1, name: 'Galeria', profile, config, layout: { ...layout, exhibits: [exhibit] } }
  expect(MuseumSnapshotSchema.parse(JSON.parse(JSON.stringify(snapshot)))).toEqual(snapshot)
  expect(MuseumLayoutSchema.safeParse({ ...layout, collision: { ...layout.collision, cells: [0] } }).success).toBe(false)
})
it('format linku v0 zamyka listę pól na każdym poziomie', () => {
  const share = { ...config, formatVersion: 0 }
  SharePackageSchema.parse(share)
  expect(SharePackageSchema.safeParse({ ...share, profile }).success).toBe(false)
  expect(SharePackageSchema.safeParse({ ...share, statistics: { ...config.statistics, photo: 'data:' } }).success).toBe(false)
  expect(SharePackageSchema.safeParse({ ...share, formatVersion: 1 }).success).toBe(false)
})
it('migruje v0 → v1 raz, zachowuje wiek zero i odrzuca nowsze lub uszkodzone dane', () => {
  const old = { schemaVersion: 0, id: 'local', nickname: 'Ada', age: 0, asOf: answers.asOf }
  const upgraded = readUserProfile(old)
  expect(upgraded).toMatchObject({ schemaVersion: 1, alias: 'Ada', answers: { age: 0, asOf: answers.asOf } })
  expect(readUserProfile(upgraded)).toEqual(upgraded)
  expect(() => readUserProfile({ ...old, schemaVersion: 2 })).toThrow()
  expect(() => readUserProfile({ ...old, age: -1 })).toThrow()
  expect(old.schemaVersion).toBe(0)
})
