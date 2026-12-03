# Klucze metod i wejść — Life Statistics Engine (S1)

Silnik zwraca w `Statistic.method` wyłącznie klucz i18n. Teksty dodaje Frontend w `localization/{en,pl}`.
Wartości liczbowe pokazuje UI z `Statistic.inputs` (klucz, wartość, jednostka). Silnik zwraca wartości dokładne — zaokrągla UI.

## Metody

| Klucz | PL | EN |
|---|---|---|
| `stat.method.rate-declared` | Stawka dzienna = deklaracja na dzień (minuty przeliczone na godziny) | Daily rate = declared amount per day (minutes converted to hours) |
| `stat.method.rate-days-per-week` | Stawka dzienna = wartość dnia × liczba dni w tygodniu ÷ 7 | Daily rate = amount per active day × days per week ÷ 7 |
| `stat.method.rate-per-week` | Stawka dzienna = deklaracja tygodniowa ÷ 7 | Daily rate = weekly amount ÷ 7 |
| `stat.method.rate-per-month` | Stawka dzienna = deklaracja miesięczna × 12 ÷ 365,25 | Daily rate = monthly amount × 12 ÷ 365.25 |
| `stat.method.rate-per-year` | Stawka dzienna = deklaracja roczna ÷ 365,25 | Daily rate = yearly amount ÷ 365.25 |
| `stat.method.rate-sum` | Stawka dzienna = suma bieżących stawek kilku okresów aktywności | Daily rate = sum of current rates of several activity periods |
| `stat.method.workday-declared` | Godziny dnia roboczego/nauki, tak jak podano | Hours per work/study day, as declared |
| `stat.method.habit-total` | Suma ≈ stawka dzienna × lata aktywności (od podanego wieku, bez przerw, z mnożnikami intensywności) × 365,25 | Total ≈ daily rate × active years (from the given age, minus breaks, with intensity multipliers) × 365.25 |
| `stat.method.hours-total` | Godziny ≈ godziny dziennie × lata aktywności × 365,25 | Hours ≈ hours per day × active years × 365.25 |
| `stat.method.habit-total-dates` | Suma = stawka dzienna × dni aktywności między datami (bez przerw, z mnożnikami) | Total = daily rate × active days between dates (minus breaks, with multipliers) |
| `stat.method.hours-total-dates` | Godziny = godziny dziennie × dni aktywności między datami | Hours = hours per day × active days between dates |
| `stat.method.sleep-from-birth` | Szacunek: obecna długość snu przyjęta od urodzenia × wiek × 365,25 (w rzeczywistości niemowlęta śpią dłużej) | Estimate: current sleep length assumed since birth × age × 365.25 (infants actually sleep longer) |
| `stat.method.sum-records` | Suma wyników kilku okresów tej samej aktywności | Sum of several periods of the same activity |
| `stat.method.year-total` | Rocznie = stawka dzienna × 365,25 (początek nieznany, bez sumy za życie) | Per year = daily rate × 365.25 (start unknown, no lifetime total) |
| `stat.method.year-hours` | Godziny w roku = godziny dziennie × 365,25 | Hours per year = hours per day × 365.25 |
| `stat.method.life-days` | Dni życia ≈ wiek × 365,25 (dokładna data urodzenia nieznana) | Days lived ≈ age × 365.25 (exact birth date unknown) |
| `stat.method.future-scenario` | Scenariusz: stawka dzienna × lata horyzontu × 365,25 przy stałym tempie — nie prognoza | Scenario: daily rate × horizon years × 365.25 at a constant pace — not a forecast |
| `stat.method.future-scenario-adjusted` | Scenariusz ze zmienioną stawką (suwak) × lata × 365,25 — nie prognoza | Scenario with an adjusted rate (slider) × years × 365.25 — not a forecast |
| `stat.method.comparison-ratio` | Porównanie = wartość ÷ wartość referencyjna (źródło przy referencji) | Comparison = value ÷ reference value (source shown with the reference) |

## Wejścia (`inputs[].key`)

Przy kilku rekordach tej samej aktywności klucze mają prefiks ID rekordu, np. `coffee-2020.rate`. Wejścia stawki w sumach mają prefiks `rate.`.

| Klucz | Znaczenie |
|---|---|
| `declared` | Wartość zadeklarowana (jednostka deklaracji, np. minute) |
| `days-per-week` | Dni w tygodniu (deklaracja) albo 7 przy przeliczeniu tygodniowym |
| `months-per-year`, `days-per-year` | 12 oraz 365,25 |
| `current-multiplier` | Mnożnik w dniu odniesienia: 0 w przerwie / po końcu / przed początkiem, inaczej mnożnik intensywności |
| `rate` | Stawka dzienna w jednostce wyniku |
| `age` | Wiek zadeklarowany (fakt) |
| `age.min`, `age.max`, `age.assumed` | Przedział wieku i przyjęta wartość: środek przedziału; dla pasma otwartego (65+) dolna granica; dla roku urodzenia środek dwóch możliwych wieków |
| `birth-year` | Zadeklarowany rok urodzenia |
| `start.age`, `end.age` | Wiek początku i końca aktywności |
| `start.age.assumed` | Przyjęty początek (0 = od urodzenia, tylko sen) |
| `start.date`, `end.date`, `as-of` | Daty ISO osi kalendarzowej i dzień odniesienia |
| `span.years` / `span.days` | Długość okresu [start, koniec) przed korektami |
| `breaks.years` / `breaks.days` | Łączna długość przerw w okresie |
| `active.years` / `active.days` | Długość efektywna: okres − przerwy + (mnożnik − 1) × czas intensywności |
| `horizon.years`, `rate.current` | Horyzont scenariusza i stawka obecna przy scenariuszu zmienionym |
| `value`, `ref.<id>` | Porównywana wartość i wartość referencyjna |
| `inputs.omitted` | Liczba pominiętych wejść ponad limit 64 |

## Nazwy referencji (`ref.<id>`)

`ref.earth-equator` obwód Ziemi na równiku / Earth's equatorial circumference; `ref.earth-moon` średnia odległość Ziemia–Księżyc / mean Earth–Moon distance; `ref.marathon` maraton / marathon; `ref.football-pitch-min` minimalna długość boiska (mecze międzynarodowe) / minimum international pitch length; `ref.olympic-pool-min` minimalny basen olimpijski / minimum Olympic pool; `ref.day` doba / day; `ref.year` rok (365,25 dnia) / year (365.25 days); `ref.year-hours` rok w godzinach / year in hours.
