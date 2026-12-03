import type { LifeStatistics, ProfileInput, Statistic } from '../core/schema'
import { HOURS_PER_WEEK, weakest, type Kind } from './units'

export type OverlapStatus = 'declared' | 'excluded' | 'unknown'

export interface WeekActivity { activity: string; hoursPerWeek: number; kind: Kind }
export interface WeekRelation { activities: readonly [string, string]; flag: keyof Overlaps; status: OverlapStatus }
export interface Overlaps { screenDuringWorkStudy?: boolean; musicInBackground?: boolean }

export interface TypicalWeek {
  hoursInWeek: typeof HOURS_PER_WEEK
  /** Godziny tygodniowo dla czasów ze znaną stawką dzienną (`<id>.rate` × 7). */
  activities: WeekActivity[]
  /** Czasy zadeklarowane, ale bez średniej kalendarzowej (np. praca bez liczby dni) — pokazywać osobno. */
  omitted: string[]
  /** Flagi z profilu. true = współwystępują w nieznanym zakresie; false = relacja wykluczona; brak = brak deklaracji. */
  overlaps: Overlaps
  relations: WeekRelation[]
  /** Surowa suma godzin aktywności. Przy nakładaniu NIE jest bilansem doby. */
  declaredSum: number
  /** Suma przekracza 168 h — raportowane zawsze, także przy braku nakładania. */
  exceedsWeek: boolean
  /** true tylko, gdy wszystkie istotne relacje są wykluczone, więc czasy można dodawać. */
  additive: boolean
  /** 168 − suma; tylko gdy additive. Może być ujemne (sprzeczne deklaracje). */
  unallocatedHours?: number
  kind: Kind
}

/** Relacje, o które pyta Quick (§9, §16). Pozostałe pary czasów traktujemy jako rozłączne. */
const RELATIONS: readonly { flag: keyof Overlaps; activities: readonly [string, string] }[] = [
  { flag: 'screenDuringWorkStudy', activities: ['screen', 'work-study'] },
  { flag: 'musicInBackground', activities: ['music', 'work-study'] },
  { flag: 'musicInBackground', activities: ['music', 'screen'] },
  { flag: 'musicInBackground', activities: ['music', 'movement'] },
]

function status(flag: boolean | undefined): OverlapStatus {
  return flag === undefined ? 'unknown' : flag ? 'declared' : 'excluded'
}

/** Typowy tydzień 168 h (§16). Nie ukrywa przekroczenia i nie sumuje w bilans, gdy nakładanie jest zadeklarowane lub nieznane. */
export function typicalWeek(profile: ProfileInput, statistics: LifeStatistics): TypicalWeek {
  const byId = new Map<string, Statistic>(statistics.values.map(s => [s.id, s]))
  const timeActivities = [...new Set(profile.activities
    .filter(a => a.frequency.unit === 'hour' || a.frequency.unit === 'minute').map(a => a.activity))].sort()
  const activities: WeekActivity[] = []
  const omitted: string[] = []
  for (const activity of timeActivities) {
    const rate = byId.get(`${activity}.rate`)
    if (rate === undefined || rate.unit !== 'hour') omitted.push(activity)
    else activities.push({ activity, hoursPerWeek: rate.value * 7, kind: weakest(rate.kind, 'calculated') })
  }
  const present = new Set(timeActivities)
  const overlaps: Overlaps = {
    ...(profile.overlaps?.screenDuringWorkStudy !== undefined && { screenDuringWorkStudy: profile.overlaps.screenDuringWorkStudy }),
    ...(profile.overlaps?.musicInBackground !== undefined && { musicInBackground: profile.overlaps.musicInBackground }),
  }
  const relations = RELATIONS.filter(r => r.activities.every(a => present.has(a)))
    .map(r => ({ activities: r.activities, flag: r.flag, status: status(overlaps[r.flag]) }))
  const declaredSum = activities.reduce((s, a) => s + a.hoursPerWeek, 0)
  const additive = omitted.length === 0 && relations.every(r => r.status === 'excluded')
  return {
    hoursInWeek: HOURS_PER_WEEK, activities, omitted, overlaps, relations, declaredSum,
    exceedsWeek: declaredSum > HOURS_PER_WEEK, additive,
    ...(additive && { unallocatedHours: HOURS_PER_WEEK - declaredSum }),
    kind: weakest('calculated', ...activities.map(a => a.kind)),
  }
}
