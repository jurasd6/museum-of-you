# Klucze metod i wejść — Life Statistics Engine (S1)

Silnik zwraca w `Statistic.method` wyłącznie klucz i18n. Teksty dodaje Frontend w `localization/{en,pl}`.
Wartości liczbowe pokazuje UI z `Statistic.inputs` (klucz, wartość, jednostka). Silnik zwraca wartości dokładne — zaokrągla UI.

Nawyki Quick `pizza` (sztuki/dzień) i `km` (km/dzień) używają tych samych metod co kawa (`habit-total`, `rate-declared`, `year-total`); etykiety `quick.pizza.*` / `quick.km.*` dodaje Frontend (E2-11b).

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

## Tabliczka i Scale Room

| Klucz | PL | EN |
|---|---|---|
| `stat.method.extent-line` | Długość rzędu bez odstępów = liczba × szerokość modelu; m ÷ 1000 → km | Gapless line length = count × model width; m ÷ 1000 → km |
| `stat.method.extent-stack` | Wysokość stosu bez odstępów i zagnieżdżania = liczba × wysokość modelu; m ÷ 1000 → km | Stack height without gaps or nesting = count × model height; m ÷ 1000 → km |
| `stat.method.extent-volume` | Suma objętości prostopadłościennych obwiedni = liczba × szerokość × wysokość × głębokość × 1000 l/m³; nie objętość materiału ani pojemność filiżanek | Sum of model bounding boxes = count × width × height × depth × 1000 L/m³; not material volume or cup capacity |
| `stat.method.convert-time` | Czas w nowej jednostce = czas wejściowy × przelicznik; rok umowny = 365,25 dnia | Converted time = input duration × conversion factor; conventional year = 365.25 days |
| `stat.method.groups-of-ten` | Równowartość grup po dziesięć jednostek = wartość ÷ 10 (także niepełne grupy) | Equivalent groups of ten units = value ÷ 10 (including fractional groups) |
| `collection.count` | Liczba jednostek kolekcji przed zaokrągleniem | Collection units before display rounding |
| `museum-model.width-metres`, `museum-model.height-metres`, `museum-model.depth-metres` | Szerokość, wysokość, głębokość modelu muzealnego w metrach; nie pomiar przedmiotu | Museum model width, height, depth in metres; not measurements of the real object |
| `conversion.factor` | Liczba jednostek wyjściowych na wejściową | Output units per input unit |
| `group.size`, `ref.group-of-ten` | Umowna grupa wyświetlania: 10 jednostek wejściowych, bez założeń fizycznych | Display convention: 10 input units per group; no physical assumption |
| `declared.collection-count`, `ref.input-statistic` | Podana liczba modeli / przekazana statystyka | Supplied model count / input statistic |
| `ref.liberty-torch` | Statua Wolności od ziemi do końca pochodni | Statue of Liberty from ground to torch tip |
| `ref.liberty-hand` | Długość dłoni Statuy Wolności | Length of the Statue of Liberty’s hand |
| `ref.goal-width`, `ref.crossbar` | Odstęp między słupkami bramki / wysokość do spodu poprzeczki | Inside goal width / height to underside of crossbar |
| `ref.metre-cube` | Objętość sześcianu o boku 1 m | Volume of a cube with 1 m sides |
| `ref.juice-box`, `ref.soda-can` | Przykładowy kartonik 200 ml / puszka 355 ml według NIST | Example 200 mL juice box / 355 mL soda can from NIST |

`scaleStory` dobiera najbliższą referencję według ilorazu skal. Dla kolekcji z wymiarami
domyślnie pokazuje rząd. Bez fizycznej referencji ani wymiarów pokazuje grupy po dziesięć,
nie zgaduje długości kroku ani rozmiaru przedmiotu. Statystyka stawki nadal dotyczy tego
samego okresu; tabliczka zachowuje opis okresu źródłowego.

## Sala Czasu i wybór instalacji MVP

| Klucz lub pole | PL | EN |
|---|---|---|
| `stat.method.wall-of-days` | Wiersz = rok życia. Pełne pola = różnica zaokrąglonych w dół skumulowanych granic dni (365,25 dnia/rok); `partialDay` to pozostały ułamek ostatniego dnia. Nie są to konkretne daty. | One row per year of age. Whole cells = difference of floored cumulative day boundaries (365.25 days/year); `partialDay` is the remaining fraction. These are not calendar dates. |
| `stat.method.life-timeline` | Wiersze i oznaczenia obejmują przedziały [od, do). Daty rzutujemy na wiek: przyjęty wiek + (dzień zdarzenia − dzień odniesienia) ÷ 365,25. Bez początku nie rysujemy historii. | Rows and markers use half-open age intervals. A dated event maps to assumed age + (event day − reference day) ÷ 365.25. No history is drawn for an unknown start. |
| `unknownStart` | Identyfikatory rekordów bez znanego początku | Record IDs without a known start |
| `stat.method.hourglass` | Udział = godziny aktywności w typowym tygodniu ÷ 168. Przy nakładaniu, niepewności lub przekroczeniu pokazujemy niezależne udziały, nie bilans. | Share = activity hours in a typical week ÷ 168. Overlap, uncertainty or excess yields independent shares, not a budget. |
| `rest` | Czas nieprzypisany do podanych aktywności, nie „czas wolny”; tylko dla niesprzecznego, sumowalnego zestawu. | Time not allocated to the supplied activities, not “leisure”; only for a consistent additive set. |
| `period: activity-total / typical-year` | Suma za znany okres aktywności / zastępnik za typowy rok. Ranking dotyczy liczby przedstawianych jednostek, nie znaczenia życiowego. | Total for the known activity period / typical-year fallback. Ranking compares the number of units to depict, not life importance. |

`activityClocks` zachowuje źródło, metodę i jednostki statystyki `.rate`. Brak stawki nie daje zegara z zerem.
Stawka z kilku deklaracji jest co najmniej `calculated`. Gdy możliwe wartości wieku dają różne bieżące stawki, wynik jest `estimate` z `age.assumed` i granicami wieku. / A sum of declarations is at least calculated. A current rate that varies across possible ages is estimated and includes its age assumption.
Do bilansu potrzeba potwierdzenia rozłączności każdej pary niezerowych czasów. Brak pytania o parę nie oznacza rozłączności. / A time budget requires evidence for every pair of positive durations; an unasked overlap question does not exclude overlap.
`futureScenario` stosuje opisane wyżej metody `future-scenario` / `future-scenario-adjusted` dla wszystkich horyzontów i znanych stawek.
Brak ekstrapolacji wieku końcowego. / Clocks retain the source daily rate; a missing rate is not zero. Scenarios never project an end age.
