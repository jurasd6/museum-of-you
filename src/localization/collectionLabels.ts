import type { Exhibit } from '../core/schema'
import { translate } from './index'
import { formatNumber } from './format'
import type { Locale } from './types'

const hours = (value: number, locale: Locale) =>
  formatNumber(Math.round(value * 10) / 10, locale, { maximumFractionDigits: 1 })

/**
 * E3-19 (E3-17, exhibit-copy §6.1/6.3): liczba na etykiecie eksponatów-kolekcji (tydzień, klepsydra, zegary, kino, wykres).
 * Nagłówek generyczny (największa stawka h/dobę) nie może udawać liczby tygodnia — każdy wariant mówi, czego dotyczy.
 * Zwraca null, gdy typ nie jest kolekcją (wtedy obowiązuje liczba ze statystyki).
 */
export function collectionValueLabel(exhibit: Exhibit, locale: Locale): string | null {
  const p = exhibit.params
  if (!p) return null
  switch (p.type) {
    case 'week-168':
      return p.additive && !p.exceedsWeek
        ? translate(locale, 'plaque.value.weekOf', { x: hours(p.declaredSum, locale) })
        : translate(locale, 'plaque.value.weekShares')
    case 'hourglass': {
      if (!p.balanced || p.exceedsDay) return translate(locale, 'plaque.value.dayShares')
      const sum = p.activities.reduce((acc, a) => acc + a.hoursPerDay, 0)
      return translate(locale, 'plaque.value.dayOf', { x: hours(sum, locale) })
    }
    case 'activity-clocks': {
      const top = [...p.clocks].sort((a, b) => b.hoursPerDay - a.hoursPerDay)[0]
      if (!top) return null
      return translate(locale, 'plaque.value.clock', {
        name: translate(locale, ('plaque.name.' + top.activity) as never),
        h: hours(top.hoursPerDay, locale),
      })
    }
    case 'cinema-screen': {
      const first = p.chapters[0]
      return first ? translate(locale, 'plaque.value.perDay', { h: hours(first.value, locale) }) : null
    }
    case 'spatial-chart': {
      const top = [...p.columns].sort((a, b) => b.value - a.value)[0]
      if (!top) return null
      return translate(locale, 'plaque.value.perYear', {
        h: hours(top.value, locale),
        activity: translate(locale, ('plaque.name.' + (top.id.split('.')[0] ?? '')) as never),
      })
    }
    default:
      return null
  }
}
