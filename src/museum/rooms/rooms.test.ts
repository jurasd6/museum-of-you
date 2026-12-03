import { describe, expect, it } from 'vitest'
import { roomKind } from '../../core/schema/common'
import { getModuleTemplate } from '../architecture'
import { connectorTemplateIds, roomFamilies, templatesForRoom } from './index'

describe('rodziny sal', () => {
  it('każdy rodzaj sali ma rodzinę z istniejącymi szablonami', () => {
    for (const kind of roomKind.options) {
      const family = roomFamilies[kind]
      expect(family.kind).toBe(kind)
      expect(family.templateIds.length).toBeGreaterThan(0)
      for (const id of family.templateIds) expect(getModuleTemplate(id), `${kind}/${id}`).toBeDefined()
      expect(templatesForRoom(kind)).toHaveLength(family.templateIds.length)
    }
  })

  it('atrium używa szablonu monumentalnego (sufit 8 m), sale slice\'a standardowej galerii (4,2 m)', () => {
    expect(templatesForRoom('atrium').map(t => [t.role, t.height])).toEqual([['atrium', 8]])
    for (const kind of ['time', 'habits', 'digital'] as const) {
      expect(templatesForRoom(kind)[0]?.id).toBe('gallery-standard')
    }
  })

  it('łączniki mają rolę connector', () => {
    expect(connectorTemplateIds.length).toBeGreaterThan(0)
    for (const id of connectorTemplateIds) expect(getModuleTemplate(id)?.role).toBe('connector')
  })
})
