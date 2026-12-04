/** The two Quick flags are the only evidence for non-overlap; absence of a question is not evidence. */
export const RELATIONS = [
  { flag: 'screenDuringWorkStudy', activities: ['screen', 'work-study'] },
  { flag: 'musicInBackground', activities: ['music', 'work-study'] },
  { flag: 'musicInBackground', activities: ['music', 'screen'] },
  { flag: 'musicInBackground', activities: ['music', 'movement'] },
] as const

interface Relation { activities: readonly [string, string]; flag: string; status: string }
export function canBalance(activities: readonly { activity: string; hours: number }[], omitted: readonly string[], relations: readonly Relation[]) {
  if (!activities.length || omitted.length || relations.some(r => r.status !== 'excluded')) return false
  const active = activities.filter(a => a.hours > 0).map(a => a.activity)
  return active.every((a, i) => active.slice(i + 1).every(b => {
    const pair = (r: { activities: readonly [string, string] }) =>
      (r.activities[0] === a && r.activities[1] === b) || (r.activities[0] === b && r.activities[1] === a)
    const flag = RELATIONS.find(pair)?.flag
    const evidence = relations.filter(pair)
    return flag !== undefined && evidence.length === 1 && evidence[0]?.flag === flag && evidence[0].status === 'excluded'
  }))
}
