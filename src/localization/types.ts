export type Locale = 'en' | 'pl'

export type PluralCategory = 'zero' | 'one' | 'two' | 'few' | 'many' | 'other'

export interface PluralForms {
  one: string
  few?: string
  many?: string
  other: string
}
