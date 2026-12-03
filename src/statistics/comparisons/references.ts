import type { Unit } from '../units'

export interface Reference {
  id: string
  value: number
  unit: Unit
  /** Klucz i18n nazwy porównania, np. „obwód Ziemi na równiku”. */
  labelKey: string
  /** fact = wartość wprost ze źródła; calculated = dokładne przeliczenie wartości źródłowych; convention = przyjęte uproszczenie. */
  basis: 'fact' | 'calculated' | 'convention'
  source: { title: string; url: string; quote: string; verified: string }
  note?: string
}

const VERIFIED = '2026-12-03'

const liberty = { title: 'National Park Service — Statue Statistics',
  url: 'https://www.nps.gov/stli/learn/historyculture/statue-statistics.htm', verified: VERIFIED }
const ifab = { title: 'IFAB — Law 1.10: Goals',
  url: 'https://www.theifab.com/laws/latest/the-field-of-play/', verified: VERIFIED }
const nist = { title: 'NIST — SI Units: Volume',
  url: 'https://www.nist.gov/pml/owm/si-units-volume', verified: VERIFIED }

/**
 * Biblioteka porównań v0 (§10). Każdą wartość sprawdzono w źródle w dniu `verified`.
 * Zmiana wartości wymaga ponownej weryfikacji i aktualizacji daty.
 */
export const REFERENCES: readonly Reference[] = [
  { id: 'liberty-torch', labelKey: 'ref.liberty-torch', value: 92.99 / 1000, unit: 'km', basis: 'fact',
    source: { ...liberty, quote: `Ground to tip of torch 305'1" 92.99m` } },
  { id: 'liberty-hand', labelKey: 'ref.liberty-hand', value: 5 / 1000, unit: 'km', basis: 'fact',
    source: { ...liberty, quote: `Length of hand 16'5" 5.00m` } },
  { id: 'goal-width', labelKey: 'ref.goal-width', value: 7.32 / 1000, unit: 'km', basis: 'fact',
    source: { ...ifab, quote: 'The distance between the inside of the posts is 7.32 m (8 yds)' } },
  { id: 'crossbar', labelKey: 'ref.crossbar', value: 2.44 / 1000, unit: 'km', basis: 'fact',
    source: { ...ifab, quote: 'the distance from the lower edge of the crossbar to the ground is 2.44 m (8 ft).' } },
  { id: 'metre-cube', labelKey: 'ref.metre-cube', value: 1000, unit: 'litre', basis: 'fact',
    source: { ...nist, quote: '1000 L = 1 m³' } },
  { id: 'juice-box', labelKey: 'ref.juice-box', value: 0.2, unit: 'litre', basis: 'fact',
    source: { ...nist, quote: '200 mL Juice Box' }, note: 'Example capacity in the NIST table; not a universal carton size.' },
  { id: 'soda-can', labelKey: 'ref.soda-can', value: 0.355, unit: 'litre', basis: 'fact',
    source: { ...nist, quote: '355 mL Soda Pop Can' }, note: 'Example capacity in the NIST table; not a universal can size.' },
  {
    id: 'earth-equator', value: 2 * Math.PI * 6378.137, unit: 'km', labelKey: 'ref.earth-equator', basis: 'calculated',
    source: { title: 'NASA NSSDCA — Earth Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html',
      quote: 'Equatorial radius (km) 6378.137', verified: VERIFIED },
    note: 'Obwód = 2π × promień równikowy ≈ 40 075,017 km.',
  },
  {
    id: 'earth-moon', value: 384_400, unit: 'km', labelKey: 'ref.earth-moon', basis: 'fact',
    source: { title: 'NASA NSSDCA — Moon Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html',
      quote: 'Semimajor axis (10^6 km) 0.3844', verified: VERIFIED },
    note: 'Półoś wielka orbity Księżyca (średnia odległość), nie odległość chwilowa.',
  },
  {
    id: 'marathon', value: 42.195, unit: 'km', labelKey: 'ref.marathon', basis: 'fact',
    source: { title: 'World Athletics — Book C, C2.1 Technical Rules, Part VII Road Races, Distances',
      url: 'https://worldathletics.org/about-iaaf/documents/book-of-rules',
      quote: 'The standard distances shall be: … Marathon (42.195km) …', verified: VERIFIED },
  },
  {
    id: 'football-pitch-min', value: 0.1, unit: 'km', labelKey: 'ref.football-pitch-min', basis: 'fact',
    source: { title: 'IFAB — Laws of the Game, Law 1.4 Dimensions for international matches',
      url: 'https://www.theifab.com/laws/latest/the-field-of-play/',
      quote: 'Length (touchline): minimum 100 m (110 yds) maximum 110 m (120 yds)', verified: VERIFIED },
    note: 'Minimalna długość boiska w meczach międzynarodowych (100 m); przepisy dopuszczają do 110 m.',
  },
  {
    id: 'olympic-pool-min', value: 50 * 25 * 2.5 * 1000, unit: 'litre', labelKey: 'ref.olympic-pool-min', basis: 'calculated',
    source: { title: 'World Aquatics — Pool Certification Swimming (2026-03-11), Competition Regulations Part 2, 15.1–15.4',
      url: 'https://resources.fina.org/fina/document/2026/05/21/59daca7b-55ff-4149-be49-46e0154c78c6/2026-03-11-WA-Pool-Certification-Swimming.docx',
      quote: '50.000 metres … minimum pool width for a permanent swimming pool is 25.000 metres … minimum pool depth is 2.5 metres',
      verified: VERIFIED },
    note: 'Objętość minimalnego basenu IO/MŚ: 50 m × 25 m × 2,5 m = 3125 m³ = 3 125 000 l (dolna granica).',
  },
  {
    id: 'day', value: 24, unit: 'hour', labelKey: 'ref.day', basis: 'fact',
    source: { title: 'NIST SP 811, Chapter 5 — Units outside the SI (Table 6)',
      url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-chapter-5-units-outside-si',
      quote: 'hour—time h 1 h = 60 min = 3600 s … day—time d 1 d = 24 h = 86 400s', verified: VERIFIED },
  },
  {
    id: 'year', value: 365.25, unit: 'day', labelKey: 'ref.year', basis: 'convention',
    source: { title: 'Museum of You — PRODUCT.md §9 (uproszczone założenie 365,25 dnia na rok)',
      url: 'docs/PRODUCT.md#9-silnik-statystyk-życiowych', quote: 'przy uproszczonym założeniu 365,25 dnia na rok', verified: VERIFIED },
    note: 'Konwencja obliczeniowa produktu, nie fakt astronomiczny.',
  },
  {
    id: 'year-hours', value: 365.25 * 24, unit: 'hour', labelKey: 'ref.year-hours', basis: 'convention',
    source: { title: 'Złożenie referencji day (NIST) i year (konwencja §9)',
      url: 'docs/PRODUCT.md#9-silnik-statystyk-życiowych', quote: '365,25 × 24 h = 8766 h', verified: VERIFIED },
  },
]
