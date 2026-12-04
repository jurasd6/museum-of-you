/**
 * Mapowanie nawyk / id statystyki → proceduralna sylwetka (audyt E3-03 §5).
 * Bez nowych assetów — reuse katalogu `objects.ts`.
 */

const ACTIVITY_GEOMETRY: Readonly<Record<string, string>> = {
  coffee: 'cup',
  tea: 'teacup',
  water: 'glass',
  pizza: 'pizza',
  'reading-pages': 'page',
  reading: 'page',
  steps: 'step',
  km: 'kilometre',
  kilometre: 'kilometre',
  screen: 'tablet',
  sleep: 'hourglass',
  music: 'hourglass',
  'work-study': 'page',
  movement: 'step',
}

/** Prefiks aktywności z `coffee.total` / `sleep.hours` / `coffee.rate`. */
export function activityFromStatisticId(statisticId: string): string {
  const base = statisticId
    .replace(/\.year-total$/, '')
    .replace(/\.year-hours$/, '')
    .replace(/\.workday-hours$/, '')
    .replace(/\.total$/, '')
    .replace(/\.hours$/, '')
    .replace(/\.rate$/, '')
  return base.split('.')[0] ?? base
}

/**
 * Sylwetka nawyku: znane → cup/page/…; nieznane → `token` (nie cup — F-15 / audyt §5).
 */
export function geometryForHabit(activityOrStatId: string): string {
  const activity = activityOrStatId.includes('.')
    ? activityFromStatisticId(activityOrStatId)
    : activityOrStatId
  return ACTIVITY_GEOMETRY[activity] ?? 'token'
}
