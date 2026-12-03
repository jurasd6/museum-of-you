import { SharePackageSchema, StatisticSchema, type MuseumSnapshot, type SharePackage, type Statistic } from '../core/schema'
import { SLICE_DERIVED_STATISTIC_IDS, SLICE_STATISTIC_IDS } from '../core/statistic-ids'
import { QUICK_ACTIVITIES, type QuickActivityId } from '../core/quick'
import { GENERATOR_VERSION } from '../museum/generator/random'
import { checked, fail, version } from '../profiles'

const ids = new Set<string>([...SLICE_STATISTIC_IDS, ...SLICE_DERIVED_STATISTIC_IDS])
const methods = new Set(`rate-declared rate-days-per-week rate-per-week rate-per-month rate-per-year rate-sum
  workday-declared habit-total hours-total habit-total-dates hours-total-dates sleep-from-birth sum-records
  year-total year-hours life-days`.split(/\s+/).map(key => `stat.method.${key}`))
const keys = new Set(`declared days-per-week months-per-year days-per-year current-multiplier rate age age.min age.max
  age.assumed birth-year start.age end.age start.age.assumed start.date end.date as-of span.years span.days breaks.years
  breaks.days active.years active.days`.split(/\s+/))
function allowedKey(key: string) { return keys.has(key.replace(/^rate\./, '')) }
const topic = (id: string) => id === 'life.days' ? 'age' : id.split('.')[0]!
function catalogRow(s: Statistic) {
  if (!ids.has(s.id)) return false
  const expected = s.id === 'life.days' ? 'day' : QUICK_ACTIVITIES[topic(s.id) as QuickActivityId]?.unit
  return s.unit === expected && methods.has(s.method)
}
const canonical = (s: Statistic) => catalogRow(s) && s.source === `declared.${topic(s.id)}` &&
  s.inputs.every(i => allowedKey(i.key.replace(/^record\.[1-9]\d{0,2}\./, '')))

export function readShare(raw: unknown): SharePackage {
  version(raw, 'formatVersion', [0])
  version(raw, 'generatorVersion', [GENERATOR_VERSION])
  version(raw, 'schemaVersion', [1])
  const pkg = checked(SharePackageSchema, raw)
  if (!pkg.statistics.values.every(canonical)) fail('invalid-schema')
  return pkg
}

/** Only these complete public candidates can be consented to; no local strings enter the public DTO. */
export function shareChoices(snapshot: MuseumSnapshot): Statistic[] {
  return snapshot.config.statistics.values.flatMap(s => {
    if (!catalogRow(s)) return []
    const activity = topic(s.id)
    const records = snapshot.profile.answers.activities.filter(a => a.activity === activity).map(a => a.id).sort()
    if (s.source !== `declared.${activity}` && !records.some(r => s.source === `declared.${r}`)) return []
    const inputs: Statistic['inputs'] = []
    for (const i of s.inputs) {
      let key = i.key
      if (!allowedKey(key)) {
        const index = records.findIndex(r => key.startsWith(`${r}.`) && allowedKey(key.slice(r.length + 1)))
        if (index < 0) return []
        key = `record.${index + 1}.${key.slice(records[index]!.length + 1)}`
      }
      inputs.push({ key, value: i.value, ...(i.unit && { unit: i.unit }) })
    }
    return [{ schemaVersion: 1 as const, id: s.id, unit: s.unit, kind: s.kind, value: s.value,
      method: s.method, source: `declared.${activity}`, inputs }]
  })
}

export interface ShareSelection {
  rooms: SharePackage['rooms']
  publicSeed: number
  /** Approved whole public rows, including their input values. Missing/changed inputs exclude the entire row. */
  statistics: readonly Statistic[]
}
export function buildSharePackage(snapshot: MuseumSnapshot, selection: ShareSelection): SharePackage {
  const c = snapshot.config
  if (selection.publicSeed === c.seed || selection.rooms.some(r => !c.rooms.includes(r))) fail('invalid-selection')
  const approvals = new Map(selection.statistics.map(s => [s.id, JSON.stringify(checked(StatisticSchema, s))]))
  const values = shareChoices(snapshot).filter(s => approvals.get(s.id) === JSON.stringify(checked(StatisticSchema, s)))
  return readShare({ formatVersion: 0, schemaVersion: 1, generatorVersion: c.generatorVersion, seed: selection.publicSeed,
    rooms: [...selection.rooms], style: c.style, statistics: { schemaVersion: 1, asOf: c.statistics.asOf, values } })
}

/** Exact independent copy, including all metadata and formula inputs. Never preview a private snapshot. */
export const previewShare = (pkg: SharePackage) => readShare(pkg)
