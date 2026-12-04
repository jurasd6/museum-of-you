import type { Statistic } from '../core/schema'
import { dictionaries, translate, type TranslationKey } from './index'
import { formatDate, formatNumber, formatPlural } from './format'
import type { Locale, PluralForms } from './types'

type StatUnit = Statistic['unit']
type StatInput = Statistic['inputs'][number]

function hasTranslationKey(key: string): key is TranslationKey {
  return Object.hasOwn(dictionaries.en, key)
}

function unitForms(unit: StatUnit, locale: Locale): PluralForms {
  const dict = dictionaries[locale] ?? dictionaries.en
  return {
    one: `{count} ${dict[`stat.unit.${unit}.one`]}`,
    few: `{count} ${dict[`stat.unit.${unit}.few`]}`,
    many: `{count} ${dict[`stat.unit.${unit}.many`]}`,
    other: `{count} ${dict[`stat.unit.${unit}.other`]}`,
  }
}

export function formatUnitLabel(count: number, unit: StatUnit, locale: Locale): string {
  const intlLocale = locale === 'pl' ? 'pl-PL' : 'en-US'
  const category = new Intl.PluralRules(intlLocale).select(Math.abs(count))
  const dict = dictionaries[locale] ?? dictionaries.en
  const key = `stat.unit.${unit}.${category}` as TranslationKey
  return dict[key] ?? dict[`stat.unit.${unit}.other`]
}

const HABIT_IDS = new Set(['coffee', 'tea', 'water', 'pizza', 'reading-pages', 'steps', 'km'])

/** Id nawyku z id statystyki (np. coffee.total → coffee), jeśli ma własną nazwę jednostki (exhibit-copy §1.1). */
export function habitOfStatistic(statisticId: string): string | null {
  const head = statisticId.split('.')[0] ?? ''
  return HABIT_IDS.has(head) ? head : null
}

/**
 * E3-18: jednostka przy liczbie. Nawyki mają własne nazwy (nie generyczne „sztuk”/„items”): skrót na tabliczce
 * (short), pełna nazwa w panelu i katalogu (full). Godziny: „h”/„godz.” na tabliczce.
 */
export function formatStatisticUnit(
  statistic: Pick<Statistic, 'id' | 'unit'>,
  count: number,
  locale: Locale,
  form: 'short' | 'full' = 'full',
): string {
  const intlLocale = locale === 'pl' ? 'pl-PL' : 'en-US'
  const category = new Intl.PluralRules(intlLocale).select(Math.abs(count))
  const habit = habitOfStatistic(statistic.id)
  const countLike =
    statistic.unit === 'count' || statistic.unit === 'page' || statistic.unit === 'step' || statistic.unit === 'km'
  if (habit && countLike) {
    const key = 'plaque.' + (form === 'short' ? 'unit' : 'noun') + '.' + habit + '.' + category
    if (hasTranslationKey(key)) return translate(locale, key)
  }
  if (form === 'short' && statistic.unit === 'hour') {
    const key = 'plaque.unit.hour.' + category
    if (hasTranslationKey(key)) return translate(locale, key)
  }
  return formatUnitLabel(count, statistic.unit, locale)
}

export function formatValueWithUnit(value: number, unit: StatUnit, locale: Locale): string {
  return formatPlural(value, locale, unitForms(unit, locale))
}

export function roundStatisticValue(value: number): number {
  if (!Number.isFinite(value)) return 0
  if (Math.abs(value) >= 10 || Number.isInteger(value)) return Math.round(value)
  return Math.round(value * 10) / 10
}

export function formatStatisticHeadline(
  statistic: Pick<Statistic, 'value' | 'kind'>,
  locale: Locale,
): { rounded: number; formatted: string } {
  // exhibit-copy §2.1: wartość dodatnia poniżej 0,1 to „< 0,1”, nigdy „0”.
  const tiny = statistic.value > 0 && statistic.value < 0.1
  const rounded = tiny ? 0.1 : roundStatisticValue(statistic.value)
  const numStr = tiny
    ? translate(locale, 'plaque.value.tiny')
    : formatNumber(rounded, locale, { maximumFractionDigits: 1 })
  return {
    rounded,
    formatted: statistic.kind === 'estimate' ? `≈ ${numStr}` : numStr,
  }
}

export function resolveStatisticMethodLabel(methodKey: string, locale: Locale): string {
  if (hasTranslationKey(methodKey)) {
    return translate(locale, methodKey)
  }
  return methodKey
}

/** E3-18 (exhibit-copy §3): jedno zdanie zwykłymi słowami — skąd liczba, bez wzoru. Brak szablonu → etykieta techniczna. */
export function resolveStatisticOrigin(
  methodKey: string,
  locale: Locale,
  inputs: readonly StatInput[] = [],
): string {
  const name = methodKey.replace('stat.method.', '')
  const get = (key: string) => inputs.find(item => item.key === key)
  const startAge = get('start.age')
  const years = get('horizon.years')
  const rate = get('rate')
  const ref = inputs.find(item => item.key.startsWith('ref.'))
  if (name === 'habit-total' && startAge && typeof startAge.value === 'number') {
    return translate(locale, 'plaque.how.habit-total', { startAge: formatNumber(startAge.value, locale) })
  }
  if (name === 'habit-total') return translate(locale, 'plaque.how.habit-total.plain')
  if (name === 'future-scenario' && years && typeof years.value === 'number') {
    return translate(locale, 'plaque.how.future-scenario', { years: formatNumber(years.value, locale) })
  }
  if (name === 'future-scenario-adjusted' && years && rate && typeof years.value === 'number') {
    return translate(locale, 'plaque.how.future-scenario-adjusted', {
      years: formatNumber(years.value, locale),
      rate: formatStatisticInputValue(rate, locale),
    })
  }
  if (name === 'comparison-ratio' && ref) {
    return translate(locale, 'plaque.how.comparison-ratio', { ref: resolveStatisticInputLabel(ref.key, locale).label })
  }
  const key = 'plaque.how.' + name
  if (name.startsWith('future-scenario') || name === 'comparison-ratio' || !hasTranslationKey(key)) {
    return resolveStatisticMethodLabel(methodKey, locale)
  }
  return translate(locale, key)
}

export function resolveStatisticInputLabel(rawKey: string, locale: Locale): {
  label: string
  known: boolean
} {
  const directKey = `stat.input.${rawKey}`
  if (hasTranslationKey(directKey)) {
    return { label: translate(locale, directKey), known: true }
  }

  if (rawKey.startsWith('ref.') && hasTranslationKey(rawKey)) {
    return { label: translate(locale, rawKey), known: true }
  }

  if (rawKey.startsWith('rate.')) {
    const inner = rawKey.slice('rate.'.length)
    const nested = resolveStatisticInputLabel(inner, locale)
    return {
      label: translate(locale, 'stat.input.ratePrefix', { label: nested.label }),
      known: nested.known,
    }
  }

  const dotIdx = rawKey.indexOf('.')
  if (dotIdx > 0) {
    const recordPrefix = rawKey.slice(0, dotIdx)
    const suffix = rawKey.slice(dotIdx + 1)
    const nested = resolveStatisticInputLabel(suffix, locale)
    if (nested.known) {
      return { label: `${recordPrefix} · ${nested.label}`, known: true }
    }
  }

  return { label: rawKey, known: false }
}

export function formatStatisticInputValue(input: StatInput, locale: Locale): string {
  if (typeof input.value === 'string') {
    return formatDate(input.value, locale)
  }
  if (input.unit) {
    return formatValueWithUnit(input.value, input.unit, locale)
  }
  return formatNumber(input.value, locale, { maximumFractionDigits: 2 })
}

export function formatStatisticSource(source: string, locale: Locale): string {
  if (source === 'declared.age') {
    return translate(locale, 'stat.source.declaredAge')
  }
  if (source.startsWith('declared.')) {
    const target = source.slice('declared.'.length)
    const labelKey = `quick.${target}.label`
    const targetLabel = hasTranslationKey(labelKey) ? translate(locale, labelKey) : target
    return translate(locale, 'stat.source.declared', { target: targetLabel })
  }
  if (source.startsWith('ref.')) {
    const refLabel = hasTranslationKey(source) ? translate(locale, source) : source
    return translate(locale, 'stat.source.reference', { target: refLabel })
  }
  return source
}

function findInput(inputs: readonly StatInput[], key: string): StatInput | undefined {
  return inputs.find(item => item.key === key)
}

function fmtExact(value: number, locale: Locale): string {
  return formatNumber(value, locale, { maximumFractionDigits: 2 })
}

export interface FormattedInputItem {
  key: string
  label: string
  formattedValue: string
}

export interface FormattedStatisticMethod {
  /** Zwykłe słowa: skąd liczba (E3-18). */
  description: string
  /** Techniczna etykieta metody (do rozwijanego „Pokaż obliczenie”). */
  calculation: string
  formula: string
  inputs: FormattedInputItem[]
}

export function formatStatisticMethod(
  statistic: Statistic,
  locale: Locale,
): FormattedStatisticMethod {
  const calculation = resolveStatisticMethodLabel(statistic.method, locale)
  const description = resolveStatisticOrigin(statistic.method, locale, statistic.inputs)
  const inputs: FormattedInputItem[] = statistic.inputs.map(item => ({
    key: item.key,
    label: resolveStatisticInputLabel(item.key, locale).label,
    formattedValue: formatStatisticInputValue(item, locale),
  }))

  const eq = statistic.kind === 'estimate' ? '≈' : '='
  const resultText = formatValueWithUnit(
    roundStatisticValue(statistic.value),
    statistic.unit,
    locale,
  )
  const rate = findInput(statistic.inputs, 'rate')
  const declared = findInput(statistic.inputs, 'declared')
  const daysPerWeek = findInput(statistic.inputs, 'days-per-week')
  const monthsPerYear = findInput(statistic.inputs, 'months-per-year')
  const daysPerYear = findInput(statistic.inputs, 'days-per-year')
  const activeYears = findInput(statistic.inputs, 'active.years')
  const activeDays = findInput(statistic.inputs, 'active.days')
  const horizonYears = findInput(statistic.inputs, 'horizon.years')
  const ageInput =
    findInput(statistic.inputs, 'age') ?? findInput(statistic.inputs, 'age.assumed')

  let formula: string
  switch (statistic.method) {
    case 'stat.method.habit-total':
    case 'stat.method.hours-total':
    case 'stat.method.sleep-from-birth':
      if (rate && activeYears && daysPerYear) {
        formula = `${formatStatisticInputValue(rate, locale)} × ${formatStatisticInputValue(activeYears, locale)} × ${fmtExact(Number(daysPerYear.value), locale)} = ${resultText}`
        break
      }
      formula = `${calculation} ${eq} ${resultText}`
      break
    case 'stat.method.habit-total-dates':
    case 'stat.method.hours-total-dates':
      if (rate && activeDays) {
        formula = `${formatStatisticInputValue(rate, locale)} × ${formatStatisticInputValue(activeDays, locale)} = ${resultText}`
        break
      }
      formula = `${calculation} ${eq} ${resultText}`
      break
    case 'stat.method.year-total':
    case 'stat.method.year-hours':
      if (rate && daysPerYear) {
        formula = `${formatStatisticInputValue(rate, locale)} × ${fmtExact(Number(daysPerYear.value), locale)} = ${resultText}`
        break
      }
      formula = `${calculation} ${eq} ${resultText}`
      break
    case 'stat.method.life-days':
      if (ageInput && daysPerYear) {
        formula = `${formatStatisticInputValue(ageInput, locale)} × ${fmtExact(Number(daysPerYear.value), locale)} ${eq} ${resultText}`
        break
      }
      formula = `${calculation} ${eq} ${resultText}`
      break
    case 'stat.method.rate-days-per-week':
      if (declared && daysPerWeek) {
        formula = `${formatStatisticInputValue(declared, locale)} × ${fmtExact(Number(daysPerWeek.value), locale)} ÷ 7 = ${formatValueWithUnit(Number(statistic.value.toFixed(2)), statistic.unit, locale)}`
        break
      }
      formula = `${calculation} ${eq} ${resultText}`
      break
    case 'stat.method.rate-per-week':
      if (declared && daysPerWeek) {
        formula = `${formatStatisticInputValue(declared, locale)} ÷ ${fmtExact(Number(daysPerWeek.value), locale)} = ${formatValueWithUnit(Number(statistic.value.toFixed(2)), statistic.unit, locale)}`
        break
      }
      formula = `${calculation} ${eq} ${resultText}`
      break
    case 'stat.method.rate-per-month':
      if (declared && monthsPerYear && daysPerYear) {
        formula = `${formatStatisticInputValue(declared, locale)} × ${fmtExact(Number(monthsPerYear.value), locale)} ÷ ${fmtExact(Number(daysPerYear.value), locale)} = ${formatValueWithUnit(Number(statistic.value.toFixed(2)), statistic.unit, locale)}`
        break
      }
      formula = `${calculation} ${eq} ${resultText}`
      break
    case 'stat.method.rate-per-year':
      if (declared && daysPerYear) {
        formula = `${formatStatisticInputValue(declared, locale)} ÷ ${fmtExact(Number(daysPerYear.value), locale)} = ${formatValueWithUnit(Number(statistic.value.toFixed(2)), statistic.unit, locale)}`
        break
      }
      formula = `${calculation} ${eq} ${resultText}`
      break
    case 'stat.method.future-scenario':
    case 'stat.method.future-scenario-adjusted':
      if (rate && horizonYears && daysPerYear) {
        formula = `${formatStatisticInputValue(rate, locale)} × ${formatStatisticInputValue(horizonYears, locale)} × ${fmtExact(Number(daysPerYear.value), locale)} ≈ ${resultText}`
        break
      }
      formula = `${calculation} ≈ ${resultText}`
      break
    case 'stat.method.comparison-ratio': {
      const valInput = findInput(statistic.inputs, 'value')
      const refInput = statistic.inputs.find(item => item.key.startsWith('ref.'))
      if (valInput && refInput) {
        formula = `${formatStatisticInputValue(valInput, locale)} ÷ ${formatStatisticInputValue(refInput, locale)} = ${fmtExact(statistic.value, locale)}`
        break
      }
      formula = `${calculation} = ${fmtExact(statistic.value, locale)}`
      break
    }
    case 'stat.method.rate-declared':
    case 'stat.method.workday-declared':
      if (declared) {
        formula = `${formatStatisticInputValue(declared, locale)} → ${formatValueWithUnit(Number(statistic.value.toFixed(2)), statistic.unit, locale)}`
        break
      }
      formula = `${calculation} = ${resultText}`
      break
    case 'stat.method.extent-line':
    case 'stat.method.extent-stack':
    case 'stat.method.extent-volume': {
      const countInput = findInput(statistic.inputs, 'collection.count')
      const dims = statistic.inputs.filter(i => i.key.startsWith('museum-model.'))
      if (countInput && dims.length > 0) {
        const dimsExpr = dims.map(d => `${fmtExact(Number(d.value), locale)} m`).join(' × ')
        const factor = statistic.method === 'stat.method.extent-volume' ? '1000' : '0.001'
        formula = `${formatStatisticInputValue(countInput, locale)} × ${dimsExpr} × ${factor} = ${formatValueWithUnit(Number(statistic.value.toFixed(2)), statistic.unit, locale)}`
        break
      }
      formula = `${calculation} = ${resultText}`
      break
    }
    case 'stat.method.convert-time': {
      const valInput = findInput(statistic.inputs, 'value')
      const factor = findInput(statistic.inputs, 'conversion.factor')
      if (valInput && factor) {
        formula = `${formatStatisticInputValue(valInput, locale)} × ${fmtExact(Number(factor.value), locale)} ${eq} ${formatValueWithUnit(Number(statistic.value.toFixed(2)), statistic.unit, locale)}`
        break
      }
      formula = `${calculation} ${eq} ${resultText}`
      break
    }
    case 'stat.method.groups-of-ten': {
      const valInput = findInput(statistic.inputs, 'value')
      const groupSize = findInput(statistic.inputs, 'group.size')
      if (valInput && groupSize) {
        formula = `${formatStatisticInputValue(valInput, locale)} ÷ ${fmtExact(Number(groupSize.value), locale)} = ${formatValueWithUnit(Number(statistic.value.toFixed(2)), statistic.unit, locale)}`
        break
      }
      formula = `${calculation} = ${resultText}`
      break
    }
    default:
      formula = `${inputs.map(i => `${i.label}: ${i.formattedValue}`).join(' · ')} ${eq} ${resultText}`
      break
  }

  return { description, calculation, formula, inputs }
}

export function resolveMaybeTranslation(keyOrText: string, locale: Locale): string {
  return hasTranslationKey(keyOrText) ? translate(locale, keyOrText) : keyOrText
}
