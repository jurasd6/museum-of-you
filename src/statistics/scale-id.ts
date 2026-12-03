/** Preserve readable IDs while respecting the schema's 96-character limit after derivation. */
export function scaleId(parent: string, suffix: string): string {
  const full = `${parent}.${suffix}`
  if (full.length <= 96) return full
  let hash = 2166136261
  for (const char of parent) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619)
  const tail = `.${(hash >>> 0).toString(36)}.${suffix}`
  return parent.slice(0, 96 - tail.length) + tail
}
