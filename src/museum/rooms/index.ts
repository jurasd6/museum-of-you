import type { Room } from '../../core/schema'
import { getModuleTemplate, moduleTemplates } from '../architecture'
import type { ModuleTemplate } from '../architecture'

export type RoomKind = Room['kind']

export interface RoomFamily {
  readonly kind: RoomKind
  /** Dozwolone szablony głównej bryły sali, od domyślnego (pierwszy) do alternatyw. */
  readonly templateIds: readonly string[]
}

/** Rodziny sal slice'a i MVP. Atrium jest zawsze pierwsze i jedyne w swojej rodzinie. */
export const roomFamilies: Readonly<Record<RoomKind, RoomFamily>> = Object.freeze({
  atrium: { kind: 'atrium', templateIds: ['atrium-grand'] },
  time: { kind: 'time', templateIds: ['gallery-standard', 'gallery-large', 'gallery-small'] },
  habits: { kind: 'habits', templateIds: ['gallery-standard', 'gallery-large', 'gallery-small'] },
  digital: { kind: 'digital', templateIds: ['gallery-standard', 'gallery-small', 'gallery-large'] },
  future: { kind: 'future', templateIds: ['gallery-standard', 'gallery-small'] },
  scale: { kind: 'scale', templateIds: ['hall-monumental'] },
})

/** Szablony łączników między salami (ten sam katalog, rola `connector`). */
export const connectorTemplateIds: readonly string[] = moduleTemplates.filter(t => t.role === 'connector').map(t => t.id)

export function templatesForRoom(kind: RoomKind): readonly ModuleTemplate[] {
  return roomFamilies[kind].templateIds.flatMap(id => {
    const found = getModuleTemplate(id)
    return found ? [found] : []
  })
}
