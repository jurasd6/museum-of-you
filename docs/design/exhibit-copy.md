# Teksty eksponatów PL/EN — specyfikacja gotowych treści (E3-16)

Status: propozycja do wdrożenia przez Frontend (klucze i18n) i World (tabliczki 3D). Bez kodu. Statistics równolegle weryfikuje źródła referencji i poprawność opisów metod.
Podstawa: `PRODUCT.md` §9–10, §15, §27–28, §31, §47; `docs/design/installations-mvp.md` §2–3; `docs/design/audyt-mvp.md` §7 (LOD tabliczek); `src/statistics/method-keys.md`; `src/statistics/comparisons/references.ts`; `src/app/museumLabels.ts`; `src/museum/exhibits/views/Plaque.tsx`; `src/components/TextCatalog.tsx`.

Wszystkie liczby w przykładach są **przykładowe** (nie dane użytkownika). Każdy przykład da się odtworzyć z podanych wejść.

---

## 0. Zasady redakcyjne (obowiązują wszystkie teksty poniżej)

1. **Prosty język.** Zdanie „co przedstawia eksponat" ma jedno zdanie, ≤ 120 znaków, bez żargonu (bez „stawka", „horyzont", „agregacja", „instancja").
2. **Porównanie tylko z dwóch źródeł:** (a) wartość z `REFERENCES` (z nazwą źródła w panelu); (b) sam przedmiot instalacji („jedna filiżanka na cokole", „1 model = 10 filiżanek"). **Nigdy** przelicznik, którego nie ma w `REFERENCES` ani w `scaleStory` (zakaz: kroki → km, strony → metry stosu, filiżanki → litry, „tyle co X osób").
3. **Bez wzorów.** Na tabliczce i w opisie nie ma znaków `×`, `÷`, `=` jako działań ani nazw zmiennych. Metoda jest opowiedziana słowami (§3). Pełny opis techniczny (`stat.method.*`, zawiera działania) zostaje wyłącznie w panelu w rozwijanej sekcji „Szczegóły obliczenia" / „Calculation details" i w katalogu tekstowym po rozwinięciu — **nie** na canvasie tabliczki. (Dziś `ExhibitLabel.method` dostaje `stat.method.*`, czyli wzór — do zmiany, §10 pkt 4.)
4. **Odznaka = `statistic.kind`**, nigdy nadpisana tekstem: Fakt / Obliczenie / Szacunek (`stat.kind.*`). Szacunek zawsze z prefiksem „≈" na liczbie (jak dziś `formatStatisticHeadline`). W czytniku „≈" czytane jako „około".
5. **Ton:** spokojny, muzealny, bez wykrzykników, bez ocen („dużo", „mało", „zdrowo"), bez pochwał. Zero porad zdrowotnych.
6. **Bez rodzaju gramatycznego użytkownika (PL):** formy bezosobowe („wypito", „przeczytano"), nie „wypiłeś/aś".
7. **Bez „czasu wolnego".** Reszta doby/tygodnia to „czas bez przypisanego zajęcia" (`rest`, `unallocatedHours`).
8. **Prywatność:** teksty nie zawierają imienia, daty urodzenia ani danych poza tym, co użytkownik podał lokalnie. Etykieta własnego nawyku (jeśli kiedyś dozwolona) to tekst użytkownika: renderować jako zwykły tekst, ucinać do 24 znaków.

### 0.1 Pola tekstu i ich miejsce

| Pole | Co to jest | Limit | Gdzie widać |
|---|---|---|---|
| `title` | krótki tytuł | PL/EN ≤ 26 znaków | tabliczka mid+near; nagłówek panelu; katalog |
| `value` | liczba + krótka jednostka | ≤ 18 znaków (np. `≈ 8 766 filiżanek`) | tabliczka far/mid/near (≥ 30% wysokości canvasu); panel; katalog |
| `badge` | Fakt/Obliczenie/Szacunek | `stat.kind.*` | tabliczka (`kindLabel`, wszystkie LOD); panel; katalog |
| `legend` | legenda skali | ≤ 34 znaki | tabliczka mid+near (`scaleLegend`); panel |
| `how` | „skąd ta liczba" słowami, bez wzorów | ≤ 90 znaków, max 2 linie | tabliczka near (`method`); panel pod „Skąd ta liczba" |
| `what` | jedno zdanie „co przedstawia eksponat" | ≤ 120 znaków | panel i katalog (`exhibit.….description`); **nie** na canvasie |
| `compare` | porównanie obrazowe + źródło | ≤ 140 znaków | panel „Porównanie"; katalog; nie na canvasie (poza Scale — patrz §6.6) |
| `hint` | `[E] …` | istniejące `hud.inspect*` | tabliczka near (bez zmian) |

LOD tabliczki (próg odległości z `Plaque.tsx`: far > 6 m, mid 3–6 m, near < 3 m):
- **far:** `value` + `badge`.
- **mid:** + `title` (+ `legend` jeśli jest).
- **near:** + `how` (2 linie) + `hint`.
- **panel / katalog / czytnik:** wszystkie pola + `what` + `compare` + źródło + wejścia + „Szczegóły obliczenia".

---

## 1. Słownik nawyków i zajęć

### 1.1 Nawyki ilościowe (Sala Nawyków, Scale Room, Przyszłość)

Klucze nowe: `plaque.noun.<habit>.{one,few,many,other}` (pełna nazwa jednostki w zdaniach i panelu), `plaque.unit.<habit>.{…}` (skrót do `value` na tabliczce), `plaque.model.<habit>` (nazwa pojedynczego modelu, mianownik l.poj.), `plaque.verb.<habit>` (czasownik bezosobowy). EN ma tylko `one`/`other`. Formy PL: `one` (1), `few` (2–4), `many` (5+), `other` (ułamki, jak w `formatUnitLabel`).

| habit (`statId`) | Model 3D | `noun` PL (one / few / many / other) | `unit` PL (skrót na tabliczce) | `noun` EN (one / other) | `unit` EN | `model` PL / EN | `verb` PL / EN |
|---|---|---|---|---|---|---|---|
| `coffee.total` | `cup` | filiżanka kawy / filiżanki kawy / filiżanek kawy / filiżanki kawy | filiżanka / filiżanki / filiżanek / filiżanki | cup of coffee / cups of coffee | cup / cups | filiżanka / cup | wypito / drunk |
| `tea.total` | `teacup` | kubek herbaty / kubki herbaty / kubków herbaty / kubka herbaty | kubek / kubki / kubków / kubka | cup of tea / cups of tea | cup / cups | kubek / cup | wypito / drunk |
| `water.total` | `glass` | szklanka wody / szklanki wody / szklanek wody / szklanki wody | szklanka / szklanki / szklanek / szklanki | glass of water / glasses of water | glass / glasses | szklanka / glass | wypito / drunk |
| `pizza.total` | `pizza` | kawałek pizzy / kawałki pizzy / kawałków pizzy / kawałka pizzy | kawałek / kawałki / kawałków / kawałka | slice of pizza / slices of pizza | slice / slices | kawałek / slice | zjedzono / eaten |
| `reading-pages.total` | `page` | przeczytana strona / przeczytane strony / przeczytanych stron / przeczytanej strony | strona / strony / stron / strony | page read / pages read | page / pages | strona / page | przeczytano / read |
| `steps.total` | `step` | krok / kroki / kroków / kroku | krok / kroki / kroków / kroku | step / steps | step / steps | krok / step | zrobiono / taken |
| `km.total` | `kilometre` | km (niezmienne) | km | km | km | kilometr / kilometre | przebyto pieszo / walked |
| nieznany nawyk | `token` | sztuka / sztuki / sztuk / sztuki | j. jak w noun | unit / units | unit / units | żeton / token | policzono / counted |

Uwagi:
- Herbata: PL „kubek" zgodnie z `quick.tea.unit` („kubki/dzień"), a model 3D to filiżanka ze spodkiem — **rozbieżność do decyzji** (§11, pyt. 1). Do czasu decyzji PL pozostaje „kubek", a w opisach modelu mówimy „model" bez słowa „kubek"/„filiżanka" przy herbacie.
- `.year-total` używa tych samych rzeczowników; różni się tylko okresem (§2.3).
- Nazwa nawyku (rzeczownik w mianowniku, do tytułów): kawa/coffee, herbata/tea, woda/water, pizza/pizza, czytanie/reading, kroki/steps, dystans pieszo/distance walked — te same, co `quick.<habit>.label`.

### 1.2 Zajęcia czasowe (Sala Czasu, Cyfrowa, Przyszłość)

Jednostka zawsze `hour` (`stat.unit.hour.*`). Klucze nowe: `plaque.activity.<id>` (nazwa) i `plaque.activity.<id>.gen` (fraza „czas …" do zdań).

| id | Nazwa PL / EN | Fraza w zdaniu PL / EN (po „łączny czas …") |
|---|---|---|
| `sleep` | Sen / Sleep | snu / asleep |
| `work-study` | Praca i nauka / Work and study | pracy i nauki / spent working or studying |
| `screen` | Ekran / Screens | przed ekranem / in front of screens |
| `music` | Muzyka / Music | słuchania muzyki / spent listening to music |
| `movement` | Ruch / Movement | ruchu / spent moving |

---

## 2. Reguły liczb, jednostek i stanów brzegowych

### 2.1 Zapis liczby

| Sytuacja | Reguła tekstu | PL / EN przykład |
|---|---|---|
| Liczba całkowita ≥ 10, fakt/obliczenie | pełna liczba, separator tysięcy z `formatNumber` | `8 766 filiżanek` / `8,766 cups` |
| Szacunek | „≈" + liczba jak z `formatStatisticHeadline` (całkowita od ≥ 10, jedno miejsce po przecinku poniżej 10; **nie** `roundForDisplay`) | `≈ 93 504 godz.` / `≈ 93,504 h` |
| 1 ≤ liczba < 10, niecałkowita | 1 miejsce po przecinku (polityka `formatStatisticHeadline`; zmiana na więcej miejsc to decyzja Orchestratora) | `2,4 godz.` / `2.4 h` |
| 0 < liczba < 0,1 | **„< 0,1"** zamiast „0" (dziś `roundStatisticValue` daje „0" — błąd, §10 pkt 2) | `< 0,1 filiżanki` / `< 0.1 cups` |
| liczba dokładnie 0 (deklaracja „0") | eksponat **nie powstaje**; zob. §2.2 | — |
| ≥ 1 000 000 na `far` (mało miejsca) | skrót: PL `1,2 mln`, EN `1.2 M`; na `near`/panelu pełna liczba | `≈ 1,2 mln stron` / `≈ 1.2 M pages` |
| Czas ≥ 8 766 godz. | w `compare` dodać lata (§5.3), nigdy zamiast godzin | — |

Jednostka przy liczbie: na tabliczce **skrót** (`plaque.unit.*`), w panelu/katalogu **pełna** nazwa (`plaque.noun.*`). Dla czasu zawsze „godz." / „h" na tabliczce, „godzin" / „hours" w panelu.

### 2.2 Stany: brak, mało, nieznane

| Stan | Co widać | PL | EN |
|---|---|---|---|
| Brak odpowiedzi (nie ma statystyki) | eksponatu **nie** stawiamy; w katalogu wiersz „brak" tylko w sekcji pomijanych | `Brak danych: {habit}. Dodaj odpowiedź w „Edytuj dane", aby zobaczyć ten eksponat.` | `No data for {habit}. Add an answer in “Edit data” to see this exhibit.` |
| Cała sala bez eksponatów | `room.empty` (istniejący) | bez zmian | bez zmian |
| Użytkownik podał 0 | brak eksponatu; w katalogu pominięte (nie „0 filiżanek") | — | — |
| Wartość bardzo mała (< 0,1) | eksponat jest, liczba `< 0,1`; ściana ma 0 pełnych modeli, tylko zatokę reszty | `Za mało, by ustawić choćby jeden model — widać tylko resztę.` | `Too little for even one model — only the remainder is shown.` |
| Nieznany początek nawyku (`year-total`) | liczba roczna zamiast sumy życia | `Tyle w ciągu roku przy Twoim tempie. Sumy za całe życie nie liczymy — nie wiemy, od kiedy.` | `That is one year at your pace. We don't total your whole life — we don't know when it started.` |
| Wiek podany jako przedział / rok urodzenia | odznaka Szacunek + dopisek | `Wiek przyjęty jako środek przedziału {min}–{max}.` | `Age taken as the middle of the range {min}–{max}.` |
| Wiek otwarty (65+) | dopisek | `Przyjęto dolną granicę przedziału: {min} lat.` | `The lower bound of the range is used: {min} years.` |
| Brak wieku (oś życia, ściana dni, sen od urodzenia) | eksponaty zależne od wieku nie powstają | `Podaj wiek, aby zobaczyć oś życia i ścianę dni.` | `Add your age to see the timeline and the wall of days.` |
| Zajęcia mogą się nakładać | brak sumy do 24 h / 168 h | `Zajęcia mogą się nakładać, więc pokazujemy je osobno, bez sumy.` | `Activities may overlap, so we show them separately, with no total.` |
| Suma deklaracji > 168 h (tydzień) / > 24 h (doba) | pasek „przekroczenie" | `Podane godziny razem przekraczają {limit} — to znaczy, że część zajęć dzieje się jednocześnie.` | `The hours you gave add up to more than {limit}, so some activities happen at the same time.` |
| Pominięte dane (`omitted`) | przypis, nie „0 h" | `Pominięto (brak liczby dni w tygodniu): {list}.` | `Left out (days per week missing): {list}.` |
| Własny nawyk bez modelu 3D | żeton | `To neutralny żeton: jeden żeton to jedna jednostka. Nie odtwarza wyglądu Twojego przedmiotu.` | `A neutral token: one token is one unit. It doesn't imitate what your object looks like.` |

### 2.3 Okres liczby (suma życia a rok)

Każda tabliczka musi mówić, czego dotyczy liczba. Sufiks po `value` w `legend` lub `how` (nie w `value`):

| Statystyka | PL | EN |
|---|---|---|
| `*.total`, `*.hours` | `łącznie, od początku nawyku do dziś lub do jego końca (bez przerw)` | `in total, from the start until today or its end (minus breaks)` |
| `*.year-total`, `*.year-hours` | `w typowym roku` | `in a typical year` |
| `*.rate` | `średnio na dzień` (także przy deklaracji tygodniowej) | `on average per day` |
| `work-study.workday-hours` | `w dniu pracy lub nauki` | `per work or study day` |
| `future-*` | `za {years} lat` / `za 1 rok` | `in {years} years` / `in 1 year` |

---

## 3. Biblioteka „skąd ta liczba" (`how`) — bez wzorów

Klucze nowe: `plaque.how.<method>` (jedna pozycja na `stat.method.*`; nazwa po `stat.method.`). Parametry pochodzą z `Statistic.inputs`: `{startAge}` ← `start.age`, `{years}` ← `active.years` lub `horizon.years`, `{rate}` ← `rate`/`declared` z jednostką, `{ref}` ← `ref.*` (etykieta `ref.*`), `{unitsPerModel}` ← `exhibit.scale`. Gdy brakuje parametru, użyć wariantu „bez parametrów" (drugi wiersz).

| Metoda | PL (max 90 zn.) | EN (max 90 zn.) |
|---|---|---|
| `habit-total` | `Twoja dzienna porcja przez każdy dzień od {startAge}. roku życia, bez przerw.` | `Your daily amount, every day since age {startAge}, minus any breaks.` |
| `habit-total` (bez parametrów) | `Dzienna porcja przez wszystkie dni, od kiedy to robisz, bez przerw.` | `Your daily amount over all the days since you started, minus breaks.` |
| `habit-total-dates` | `Dzienna porcja przez dni między podanymi datami, bez przerw.` | `Your daily amount over the days between the dates you gave, minus breaks.` |
| `hours-total`, `hours-total-dates` | `Godziny dziennie przez wszystkie dni od początku, bez przerw.` | `Hours per day over all the days since the start, minus breaks.` |
| `year-total` | `Tyle w roku przy Twoim tempie. Bez sumy za życie — nie wiemy, od kiedy.` | `One year at your pace. No lifetime total — we don't know the start.` |
| `year-hours` | `Tyle godzin w roku przy Twoim tempie.` | `Hours in one year at your pace.` |
| `sleep-from-birth` | `Szacunek: dzisiejszy sen przyjęty na całe życie. Niemowlęta śpią dłużej.` | `Estimate: today's sleep applied to your whole life. Infants sleep longer.` |
| `life-days` | `Szacunek z wieku — nie znamy dokładnej daty urodzenia.` | `Estimated from your age — we don't know your exact birth date.` |
| `sum-records` | `Suma kilku okresów tej samej aktywności.` | `Several periods of the same activity added together.` |
| `rate-declared` | `Tyle dziennie, jak w Twojej odpowiedzi.` | `Per day, as in your answer.` |
| `rate-days-per-week` | `Średnia na dzień: aktywne dni rozłożone na cały tydzień.` | `A daily average: your active days spread over the whole week.` |
| `rate-per-week` | `Porcja tygodniowa rozłożona na 7 dni.` | `Your weekly amount spread over 7 days.` |
| `rate-per-month` | `Porcja miesięczna rozłożona na dni roku.` | `Your monthly amount spread over the days of the year.` |
| `rate-per-year` | `Porcja roczna rozłożona na dni roku.` | `Your yearly amount spread over the days of the year.` |
| `rate-sum` | `Suma obecnego tempa z kilku okresów.` | `Your current pace from several periods added together.` |
| `workday-declared` | `Tyle godzin trwa Twój dzień pracy lub nauki — tak, jak podano.` | `The length of your work or study day, as you gave it.` |
| `future-scenario` | `Gdyby Twoje dzisiejsze tempo trwało {years} lat. To nie prognoza.` | `If your pace today stayed the same for {years} years. Not a forecast.` |
| `future-scenario-adjusted` | `Gdyby tempo wynosiło {rate} dziennie przez {years} lat. To nie prognoza.` | `If your pace were {rate} per day for {years} years. Not a forecast.` |
| `comparison-ratio` | `Twoja liczba obok znanej wartości: {ref}.` | `Your number next to a known value: {ref}.` |
| `extent-line` | `Modele w jednym rzędzie, bez przerw. To wymiary modelu w muzeum, nie prawdziwego przedmiotu.` | `Models in one row, no gaps. These are the museum model's size, not the real object's.` |
| `extent-stack` | `Modele w jednym stosie. To wymiary modelu w muzeum, nie prawdziwego przedmiotu.` | `Models in one stack. These are the museum model's size, not the real object's.` |
| `extent-volume` | `Bryła z modeli. To wymiary modelu w muzeum, nie pojemność prawdziwych przedmiotów.` | `A block of models. Museum model size, not the capacity of real objects.` |
| `convert-time` | `Te same godziny zapisane w dobach lub latach (rok liczymy jako 365,25 dnia).` | `The same hours written as days or years (a year counted as 365.25 days).` |
| `groups-of-ten` | `Umowne grupy po dziesięć — tylko do liczenia, to nie prawdziwy przelicznik.` | `Groups of ten, for counting only — not a real-world conversion.` |
| `wall-of-days` | `Jeden rząd to rok życia (365,25 dnia). To nie konkretne daty.` | `One row is one year of life (365.25 days). These are not calendar dates.` |
| `life-timeline` | `Odcinki to lata życia; daty zdarzeń przeliczone na wiek. Bez początku nie rysujemy.` | `Sections are years of life; dated events are converted to age. No start, no drawing.` |
| `hourglass` | `Godziny zajęcia w typowej dobie, podzielone przez 24. Przy nakładaniu — osobno.` | `Hours of the activity in a typical day out of 24. If they overlap — shown separately.` |
| (tydzień 168) | `Godziny zajęć w typowym tygodniu, z 168 możliwych. Przy nakładaniu — osobno.` | `Hours of each activity in a typical week out of 168. If they overlap — shown separately.` |

Źródło w panelu: `formatStatisticSource` (bez zmian): `Deklaracja: {nawyk}` / `Źródło referencyjne: {ref}`. Dla `rate-*`, `habit-total` zawsze `Deklaracja: …`.

---

## 4. Wspólne wzorce porównań (panel/katalog)

Komponenty zdania `compare` — wszystkie zbudowane z istniejących `ref.*` (źródła w `references.ts`):

| Wariant | Kiedy | PL | EN |
|---|---|---|---|
| **A. Ref ≤ wartość** (`ratio ≥ 1`) | km, litry (te z `REFERENCES`) | `{ref}: {refValue}. Twój wynik to około {r} {raz/razy/raza} tyle.` | `{ref}: {refValue}. Your total is about {r} times that.` |
| **B. Ref > wartość** (`ratio < 1`) | j.w. | `{ref}: {refValue}. Twój wynik to około {p}% tego.` (`< 1%` → `mniej niż 1% tego`) | `{ref}: {refValue}. Your total is about {p}% of that.` (`<1%` → `less than 1% of that`) |
| **C. Czas** | godziny | godziny → doby lub lata (§4.3) | j.w. |
| **D. Instalacja** | sztuki, strony, kroki | `Jeden model na cokole to {model}. Ściana ma ich {models}, po {u} {noun} każdy.` | `One model on the plinth is a {model}. The wall holds {models}, each standing for {u} {noun}.` |
| **E. Grupy po dziesięć** | tylko panel, gdy `scaleStory` zwraca `groups-of-ten` | `Dla porządku: to {g} grup po dziesięć. To umowne liczenie, nie prawdziwy przelicznik.` | `For counting: that is {g} groups of ten. A counting convention, not a real-world conversion.` |
| **F. Brak porównania** | kroki, strony, sztuki **bez wymiaru modelu** (`scaleCandidates`/Scale Room wywołuje `scaleStory` bez wymiaru, więc tam zawsze `groups-of-ten`; z wymiarem modelu `extent-line` daje długość rzędu modeli i porównanie z `ref.*` — to długość modeli w muzeum, nie kroków) | `Nie zestawiamy tego z odległością ani wysokością — nie znamy Twojego kroku ani rodzaju książek.` | `We don't convert this into a distance or height — we don't know your stride or your books.` |

„raz/razy/raza": PL `1` → „raz", `2–4` → „razy", `5+` → „razy", ułamki → „raza". Przykład (`compareStatistic`): `Maraton: 42,195 km. Twój wynik to około 433 razy tyle.` (dla 18 262,5 km).

### 4.1 Etykiety referencji (istniejące `ref.*`, źródło w panelu)

| `ref.*` | Wartość | Etykieta (EN, istniejąca) | Źródło (z `references.ts`) | Rodzaj |
|---|---|---|---|---|
| `earth-equator` | ≈ 40 075 km | Earth's equatorial circumference | NASA NSSDCA Earth Fact Sheet | obliczenie |
| `earth-moon` | 384 400 km (półoś wielka orbity użyta jako średnia — zachować kwalifikator w panelu) | Mean Earth–Moon distance | NASA NSSDCA Moon Fact Sheet | fakt |
| `marathon` | 42,195 km | Marathon distance | World Athletics, Book C | fakt |
| `football-pitch-min` | 100 m | Minimum international football pitch length | IFAB Laws of the Game, 1.4 | fakt |
| `liberty-torch` | 92,99 m | Statue of Liberty from ground to torch tip | NPS Statue Statistics | fakt |
| `liberty-hand` | 5,00 m | Length of the Statue of Liberty's hand | NPS Statue Statistics | fakt |
| `goal-width` | 7,32 m | Inside goal width | IFAB, 1.10 | fakt |
| `crossbar` | 2,44 m | Height to underside of crossbar | IFAB, 1.10 | fakt |
| `metre-cube` | 1000 l | Volume of a cube with 1 m sides | NIST SI Units: Volume | fakt |
| `juice-box` | 0,2 l | Example 200 mL juice box (NIST) | NIST — przykład, nie typowy karton | fakt (przykład) |
| `soda-can` | 0,355 l | Example 355 mL soda can (NIST) | NIST — przykład, nie typowa puszka | fakt (przykład) |
| `olympic-pool-min` | 3 125 000 l | Minimum Olympic swimming pool volume | World Aquatics, Pool Certification 2026-03-11 | obliczenie (dolna granica) |
| `day` | 24 h | Day (24 h) | NIST SP 811 | fakt |
| `year` | 365,25 dnia | Year (365.25 days) | konwencja produktu §9 | **szacunek** (konwencja) |
| `year-hours` | 8 766 h | Year in hours (8,766 h) | konwencja produktu §9 | **szacunek** (konwencja) |

Przy porównaniu do `year`/`year-hours` odznaka porównania to Szacunek (zgodnie z `compareStatistic`: `convention` → `estimate`). Dopisek w panelu: `Rok liczymy umownie jako 365,25 dnia.` / `A year is counted by convention as 365.25 days.` Nazwy referencji nie wolno skracać tak, by zmienić sens (np. „boisko" bez „minimalna długość").

### 4.2 Km i litry

- km: wariant A/B z listy powyżej. Przykład (wartość przykładowa 18 262,5 km): PL `Maraton: 42,195 km. Twój wynik to około 433 razy tyle.`; EN `Marathon distance: 42.195 km. Your total is about 433 times that.` Uwaga: `scaleStory` wybiera referencję **najbliższą wg ilorazu**, `compareStatistic` — **największą ≤ wartości**; tekst bierze liczbę z funkcji, której wynik pokazuje dany panel. Dla 18 262,5 km `scaleStory` (Scale Room, `scaleCandidates`) daje `earth-equator` (≈ 46% obwodu), a `compareStatistic` — maraton (≈ 433 razy). Wariant B (< 1) w `compareStatistic` pojawia się tylko poniżej 2,44 m; przykład `scaleStory` dla 0,05 km: `Wysokość Statuy Wolności do pochodni (NPS): 92,99 m. Twój wynik to około 54% tego.`
- litry (gdy woda podana w litrach, nie w szklankach): ściana przedmiotów **nie** powstaje (`objectWallAccepts`); licznik z porównaniem do `metre-cube` (1000 l) / `soda-can` / `juice-box` / `olympic-pool-min`. Tekst: wariant A/B, plus: `Przykład z tabeli NIST, nie typowa puszka.` dla `soda-can`/`juice-box`.

### 4.3 Czas (godziny → doby/lata)

Dla `hour`: poniżej 8 766 h porównanie w dobach (24 h, NIST), od 8 766 h w latach (konwencja).

| Przypadek | PL | EN |
|---|---|---|
| < 8 766 h | `To około {d} pełnych dób, jedna po drugiej.` | `That is about {d} whole days, back to back.` |
| ≥ 8 766 h | `Gdyby zebrać te godziny w jeden ciąg, bez przerw: około {y} lat.` | `Put end to end without a break, that is about {y} years.` |
| przykład: ≈ 93 504 h snu | `Gdyby zebrać te godziny w jeden ciąg, bez przerw: około 11 lat.` | `Put end to end without a break, that is about 11 years.` |

(`{y}` odmiana PL: 1 rok, 2–4 lata, 5+ lat, ułamki „roku" — przez `stat.unit.year.*`.)

---

## 5. Atrium

### 5.1 Elementy stałe atrium (nie są `Exhibit` ze statystyką)

| Element | Klucz | PL | EN |
|---|---|---|---|
| Tablica nazwy | `atrium.createdLabel` + nazwa | `{nazwa muzeum}` / `Założone {data}` | `{museum name}` / `Founded {date}` |
| Mapa ścienna | `atrium.mapTitle`, `atrium.hereLabel` | `Plan muzeum` / `Jesteś tu · Atrium` | `Museum plan` / `You are here · Atrium` |
| Drogowskaz | `room.kind.*` + `atrium.arrow.*` | nazwa sali + strzałka | room name + arrow |
| Symbol muzeum | (opis dla czytnika) `atrium.symbol.alt` | `Mosiężny znak tego muzeum. Jego kształt wynika z kodu muzeum i Twoich zainteresowań.` | `This museum's brass emblem. Its shape comes from the museum's code and your interests.` |

### 5.2 Rzeźba atrium (`layout.sculpture`, bez statystyki)

Klucze nowe: `atrium.sculpture.title|what|how|alt`. Rzeźba nie ma `Statistic` ani odznaki Fakt/Obliczenie/Szacunek; badge na tabliczce to etykieta `Forma z danych` / `Shape from data`.

| Pole | PL | EN |
|---|---|---|
| title | `Rzeźba muzeum` | `The Museum Sculpture` |
| what | `Rzeźba zbudowana z Twoich odpowiedzi — wysokość wynika z wieku, grubość warstw z podziału tygodnia.` | `A sculpture built from your answers — its height follows your age, its layers follow how your week is divided.` |
| how (near) | `Wysokość: wiek. Warstwy: udział snu, pracy, ekranu, ruchu. Skręt i pierścienie: zainteresowania.` | `Height: your age. Layers: share of sleep, work, screens, movement. Twist and rings: your interests.` |
| alt (czytnik) | `Rzeźba w centrum atrium: {n} warstw, wysokość {h} m, {k} pierścieni.` | `Sculpture at the centre of the atrium: {n} layers, {h} m tall, {k} rings.` |
| brak wieku | `Bez podanego wieku rzeźba ma wysokość domyślną.` | `Without an age the sculpture has a default height.` |
| brak danych o tygodniu | `Bez danych o tygodniu warstwy mają równą grubość.` | `Without weekly data the layers have equal thickness.` |

Uwaga: wartości `{n}`, `{h}`, `{k}` pochodzą z `layout.sculpture` (elements, height, liczba pierścieni z generatora) — to parametry kształtu, nie statystyki życiowe; nie podajemy ich jako „liczb z życia".

### 5.3 Największe liczby atrium (§15 „najważniejsze statystyki")

**Stan dziś:** 3 tablice 3D (`buildAtriumTopStatPoses`, dane z `pickAtriumTopStats` = `scaleCandidates` posortowane malejąco po wartości); w katalogu tekstowym `TextCatalog.tsx` sekcja `catalog.atrium.topStats` z samą liczbą + **surowym `stat.id`** (np. `coffee.total`).
**Zmiana użytkownika:** usunięcie stojaków 3D. §15 nadal wymienia „najważniejsze statystyki" jako element atrium, więc treść musi przetrwać w katalogu tekstowym i (rekomendacja) w panelu rzeźby.

**Rekomendacja — gdzie zachować treść**

| Priorytet | Miejsce | Zakres | Uzasadnienie |
|---|---|---|---|
| **P0 (wymagane)** | Katalog tekstowy → sekcja atrium `catalog-atrium-overview` | Pełne pozycje (§5.3.1), do 3 sztuk, stała kolejność | §15 + §47: ta sama informacja bez 3D |
| **P1 (zalecane)** | Panel kontekstowy rzeźby (`[E]` na rzeźbie lub tablicy nazwy) — sekcja „Największe liczby" | te same 3 pozycje, po 1 linii + „Pokaż w sali …" | Informacja zostaje w świecie 3D bez stojaków; nie zasłania świata (panel zamykany) |
| P2 (opcjonalne, do decyzji użytkownika) | Jedna płaska linia na ścianie z nazwą muzeum (nie stojak): `{n1} · {n2} · {n3}`, tylko far-LOD | skrót | Jeśli użytkownik chce zachować „wrażenie liczb" w atrium; bez nowych brył |

**Nazwa sekcji — uczciwa:** ranking dotyczy liczby przedstawianych jednostek, nie ważności (komentarz w `scale-candidates.ts`, `method-keys.md`). Dlatego zmienić tekst `catalog.atrium.topStats`:

| Klucz | PL | EN |
|---|---|---|
| `catalog.atrium.topStats` | `Największe liczby w Twoim muzeum` | `The biggest numbers in your museum` |
| `catalog.atrium.topStats.note` (nowy) | `Wybrane według liczby jednostek, nie według ważności.` | `Chosen by how many units there are, not by importance.` |
| `catalog.atrium.topStats.empty` (nowy) | `Dodaj odpowiedzi o nawykach, a pojawią się tu największe liczby.` | `Add answers about your habits and the biggest numbers will appear here.` |

**Rozstrzygnięcie (propozycja Designera, do potwierdzenia przez World i Orchestratora):** stojaków/tablic top statystyk w atrium nie stawiamy. Wymóg §15 „najważniejsze statystyki" spełniamy tekstowo: P0 (katalog) + P1 (panel `[E]` na rzeźbie / tablicy nazwy). Mapa 2D (`M`) i menu `Esc` ich nie powielają (mapa ma tylko nazwy sal). Zmiana nie wymaga nowej geometrii; `buildAtriumTopStatPoses` i tekstury `drawTopStat` do usunięcia po stronie World/Frontend.

**Proponowana zmiana `PRODUCT.md` §15** (poza zakresem tej gałęzi — do naniesienia przez Orchestratora): w liście „Powinno zawierać" zastąpić `- najważniejsze statystyki,` przez `- największe liczby muzeum (3 pozycje) dostępne w panelu rzeźby i w katalogu tekstowym, bez osobnych stojaków w 3D,`.

#### 5.3.1 Pojedyncza pozycja (katalog + panel rzeźby)

Struktura (lista `<ul>`, element `<li>` z podpisem czytnika):

1. Nazwa nawyku/zajęcia (mianownik): `Kawa` / `Coffee`.
2. Liczba + pełna jednostka + odznaka: `8 766 filiżanek kawy · Obliczenie`.
3. Okres (§2.3): `łącznie, od początku nawyku`.
4. `how` (§3), 1 zdanie.
5. Źródło (`formatStatisticSource`).
6. Link: `Zobacz w sali {sala}` / `Show in {room}` — prowadzi do eksponatu o tej statystyce (ściana przedmiotów, licznik lub Scale Room); jeśli taki nie istnieje, link pomijamy.

Przykład (dane przykładowe):

| PL | EN |
|---|---|
| `Kawa — ≈ 8 766 filiżanek kawy (Szacunek), łącznie od początku nawyku do dziś. Dzienna porcja przez każdy dzień od 20. roku życia, bez przerw. Źródło: Deklaracja: Kawa. Zobacz w sali Nawyków.` | `Coffee — ≈ 8,766 cups of coffee (Estimate), in total since you started until today. Your daily amount, every day since age 20, minus any breaks. Source: Declared: Coffee. Show in Hall of Habits.` |

Reguły:
- Liczba pozycji = `min(3, scaleCandidates.length)`; kolejność = kolejność z `scaleCandidates` (stabilna, rosnący leksykograficznie przy remisie).
- Mieszane jednostki (godziny i sztuki) są dopuszczalne; **nie** sumować ani nie porównywać pozycji między sobą.
- Dla kandydata z `period: 'typical-year'` okres `w typowym roku` jest obowiązkowy (to nie suma życia).
- Zero kandydatów → sekcja ukryta, a w jej miejscu `catalog.atrium.topStats.empty`.
- Zamienić dziś wyświetlany surowy `stat.id` na nazwę z `plaque.activity.*` / `quick.<habit>.label`.

---

## 6. Teksty dla sal i typów eksponatów

Konwencja kluczy: istniejące `exhibit.<type>.<statId|activity>.title|description` (z generatora `exhibits.ts`) — poniżej **nowe treści** pod te klucze; pola `how`/`compare`/`legend` składane z §3–4. Placeholdery w `{}`.

### 6.1 Sala Czasu (`time`)

#### `life-timeline` — `exhibit.life-timeline.life.days.*`

| Pole | PL | EN |
|---|---|---|
| title | `Oś życia` | `Life Timeline` |
| what | `Kładka przez Twoje lata: każdy odcinek to rok życia, a kolorowe pasy pokazują, kiedy nawyki trwały (początek, koniec i przerwy).` | `A walkway through your years: each section is a year of life, coloured bands show when your habits were going (start, end and breaks).` |
| value | `≈ {n} dni` | `≈ {n} days` |
| badge | Szacunek | Estimate |
| how | `life-days` (§3) | `life-days` (§3) |
| compare | `Gdyby zebrać te dni w jeden ciąg: około {y} lat.` (z `convert-time`, rok umowny) | `Put end to end, those days make about {y} years.` |
| wariant: nawyk bez początku (`unknownStart`) — osobna tabliczka obok osi | tytuł `Bez daty początku`; tekst `Tych nawyków nie ma na osi, bo nie podano, od kiedy je masz: {lista}.` | title `No start date`; `These habits aren't on the timeline because you didn't say when they began: {list}.` |
| wariant: wiek bez podanej daty urodzenia | dopisek `Wiek przyjęty z Twojej odpowiedzi; dokładnej daty nie znamy.` | `Age taken from your answer; we don't know your exact birth date.` |

#### `wall-of-days` — `exhibit.wall-of-days.*`

| Pole | PL | EN |
|---|---|---|
| title | `Ściana dni` | `Wall of Days` |
| what | `Każdy kafelek to jeden Twój dzień, każdy rząd to rok życia.` | `Each tile is one of your days, each row is a year of life.` |
| value | `≈ {n} dni` | `≈ {n} days` |
| badge | Szacunek | Estimate |
| how | `wall-of-days` | `wall-of-days` |
| compare | `Najdłuższy rząd ma 366 kafelków. Ostatni kafelek bywa wypełniony tylko częściowo — to reszta, która nie składa się na pełny dzień.` | `The longest row has 366 tiles. The last tile may be only partly filled — the remainder that doesn't make a whole day.` |
| Hasło tabliczki (stałe) | `1 rząd = 1 rok życia (365,25 dnia). To nie konkretne daty.` | `One row is one year of life (365.25 days). These are not calendar dates.` |

#### `week-168` — `exhibit.week-168.*`

| Pole | PL | EN |
|---|---|---|
| title | `Tydzień: 168 godzin` | `A Week: 168 Hours` |
| what — rozłączne | `Cały tydzień w 168 polach, jedno pole to jedna godzina; kolory pokazują, na co ją przeznaczasz.` | `A whole week in 168 cells, one cell per hour; colours show what you use it for.` |
| what — nakładanie | `Niektóre zajęcia dzieją się jednocześnie (np. muzyka w tle), więc każde pokazujemy osobno, bez sumy.` | `Some activities happen at once (e.g. music in the background), so each is shown separately, with no total.` |
| what — przekroczenie | `Podane godziny razem dają więcej niż 168 — część zajęć się nakłada. Pokazujemy je osobno.` | `The hours you gave add up to more than 168, so some activities overlap. We show them separately.` |
| value — rozłączne | `{x} z 168 godz.` (x = `declaredSum`; **tylko** gdy `additive` i bez przekroczenia 168, inaczej wariant „udziały osobno") | `{x} of 168 h` |
| value — nakładanie | `168 godz. · udziały osobno` | `168 h · shares shown separately` |
| badge | z `kind` rekordu; kolekcja bez jednego rekordu: badge „zależnie od wiersza" (`kind` każdego wiersza w panelu) | from the record's `kind`; for collections: “depends on row” |
| how | wiersz „tydzień 168" z §3 | row “week 168” in §3 |
| compare | `{u} godz. bez przypisanego zajęcia.` (tylko gdy `additive`; **nie** „wolny czas") | `{u} h with no assigned activity.` |
| przypis `omitted` | `Pominięto (brak liczby dni w tygodniu): {lista}.` | `Left out (days per week missing): {list}.` |

#### `hourglass` — `exhibit.hourglass.*`

| Pole | PL | EN |
|---|---|---|
| title | `Klepsydra doby` (do decyzji; dziś „Klepsydra życia" — mylące, bo pokazuje 24 h) | `Hourglass of a Day` (dziś „Life Hourglass") |
| what — `balanced` | `Jedna doba, 24 godziny, podzielona na Twoje zajęcia; reszta to czas bez przypisanego zajęcia.` | `One day, 24 hours, split between your activities; the rest has no assigned activity.` |
| what — nie `balanced` | `Zajęcia mogą się nakładać, więc pokazujemy je osobno, bez sumy do 24 godzin.` | `Activities may overlap, so we show them separately, without adding up to 24 hours.` |
| value | `{x} z 24 godz.` (balanced) / `24 godz. · udziały osobno` | `{x} of 24 h` / `24 h · shares shown separately` |
| badge | jak w tygodniu: `kind` rekordu / „zależnie od wiersza" | as for the week |
| how | `hourglass` | `hourglass` |
| compare (balanced) | `Reszta doby: {r} godz. bez przypisanego zajęcia.` | `Rest of the day: {r} h with no assigned activity.` |

#### `activity-clocks` — `exhibit.activity-clocks.*`

| Pole | PL | EN |
|---|---|---|
| title | `Zegary zajęć` | `Activity Clocks` |
| what | `Każda tarcza to jedna doba; mosiężny wycinek pokazuje, ile godzin dziennie zajmuje dane zajęcie.` | `Each dial is one day; the brass wedge shows how many hours a day the activity takes.` |
| pod tarczą (etykieta) | `{nazwa} · {h} godz. dziennie` | `{name} · {h} h a day` |
| badge | z `kind` stawki: Fakt (deklaracja dzienna) / Obliczenie (przeliczona) / Szacunek (przedział wieku) | j.w. |
| how | `rate-*` zależnie od `method` stawki | `rate-*` |
| brak stawki | tarczy **nie ma** (nigdy „0 h") | no dial (never “0 h”) |

#### `monumental-counter` — `exhibit.monumental-counter.<activity>.hours|year-hours|workday-hours.*`

Dla `<activity>` ∈ {`sleep`, `work-study`, `screen`, `music`, `movement`}; w Sali Czasu: sen, praca i nauka, ruch; w Sali Cyfrowej: ekran, muzyka (według generatora; teksty te same). Tytuły — istniejące (`Sleep Monument`, …); PL do ujednolicenia: `Monument snu`, `Monument pracy i nauki`, `Monument ekranu`, `Monument muzyki`, `Monument ruchu`.

| Wariant | what PL | what EN | value | okres |
|---|---|---|---|---|
| `*.hours` | `Łączny czas {gen} w jednej liczbie.` | `Total time {gen} in one number.` | `{n} godz.` (Szacunek: `≈`) | łącznie |
| `*.year-hours` | `Tyle godzin {gen} w typowym roku. Nie wiemy, od kiedy — dlatego bez sumy za całe życie.` | `That many hours {gen} in a typical year. We don't know the start, so no lifetime total.` | `{n} godz.` | w typowym roku |
| `work-study.workday-hours` | `Tyle godzin trwa Twój dzień pracy lub nauki. Bez liczby dni w tygodniu nie liczymy sumy.` | `The length of your work or study day. Without days per week, we don't total it.` | `{n} godz.` | w dniu pracy lub nauki |

- how: `hours-total` / `hours-total-dates` / `year-hours` / `workday-declared`; dla snu przy braku początku `sleep-from-birth`.
- compare: §4.3 (doby/lata). Przykład sen ≈ 93 504 godz.: `Gdyby zebrać te godziny w jeden ciąg, bez przerw: około 11 lat.`
- badge: zawsze z `kind` rekordu (suma od wieku = Szacunek; `year-hours` Obliczenie lub Szacunek przy przedziale wieku/65+; `workday-declared` Fakt).

#### `spatial-chart` — `exhibit.spatial-chart.*` (Sala Czasu lub Cyfrowa)

| Pole | PL | EN |
|---|---|---|
| title | `Kolumny roku` | `Year in Columns` |
| what | `Każda kolumna to jedno zajęcie: im wyższa, tym więcej godzin w typowym roku. Możesz chodzić między nimi.` | `Each column is one activity: the taller it is, the more hours in a typical year. You can walk between them.` |
| value | `{h} godz. w roku — {zajęcie}` (najwyższa kolumna) | `{h} h a year — {activity}` |
| pod kolumną | `{zajęcie} · {h} godz.` | `{activity} · {h} h` |
| how | `year-hours` | `year-hours` |
| compare | `Rok ma 8 766 godzin (umownie).` | `A year has 8,766 hours (by convention).` |
| badge | `kind` rekordu kolumny (`year-hours` bywa Szacunkiem przy przedziale wieku) | `kind` of the column's record |

### 6.2 Sala Nawyków (`habits`)

#### `object-wall` — `exhibit.object-wall.<habit>.total|year-total.*`

Dla 7 nawyków z §1.1. Szablony z `{noun}`, `{unit}`, `{model}`, `{verb}` z tabeli §1.1 (odmieniane przez liczbę).

| Pole | PL | EN |
|---|---|---|
| title `total` | `Ściana: {nawyk}` — np. `Ściana: kawa` | `Wall: {habit}` — e.g. `Wall: coffee` |
| title `year-total` | `Ściana: {nawyk} w roku` | `Wall: {habit} in a year` |
| what — skala 1:1 | `Każdy model na ścianie to jedna {model}. Przed ścianą stoi jeden w naturalnym rozmiarze.` | `Each model on the wall is one {model}. One at natural size stands in front of it.` |
| what — skala 1:N | `Każdy model na ścianie to {u} {noun}. Przed ścianą stoi jeden w naturalnym rozmiarze.` | `Each model on the wall stands for {u} {noun}. One at natural size stands in front of it.` |
| what — pojedynczy (≤ 16) | `Każda {model} z tej liczby stoi osobno na półce.` | `Every {model} in this number stands on its own shelf.` |
| value | `{n} {unit}` — np. `≈ 8 766 filiżanek` | `{n} {unit}` — e.g. `≈ 8,766 cups` |
| legend | `1 model = {u} {unit}` (tylko `u > 1`) | `1 model = {u} {unit}` |
| zatoka reszty (osobna etykieta) | `Reszta: {r} {noun}, za mało na pełny model.` | `Remainder: {r} {noun}, too few for a full model.` |
| how | `habit-total` / `habit-total-dates` / `year-total` | j.w. |
| compare | wariant D, §4 | wariant D, §4 |
| badge | wg `kind` (suma liczona od wieku: **zawsze Szacunek**; Obliczenie tylko dla sumy między podanymi datami — `habit-total-dates`) | j.w. |

Przykład (kawa, 2 filiżanki dziennie od 20. do 32. roku życia ≈ 8 766 filiżanek, Szacunek; podział jak w `objectWallScale`: 1:10 → 876 pełnych modeli + 6 w zatoce reszty — `fullModels`/`unitsPerModel` brać z faktycznego `exhibit.scale` po limicie jakości, `capExhibitScale`: Low 1000, Med/High 2000 modeli):

| Pole | PL | EN |
|---|---|---|
| title | `Ściana: kawa` | `Wall: coffee` |
| value | `≈ 8 766 filiżanek` | `≈ 8,766 cups` |
| legend | `1 model = 10 filiżanek` | `1 model = 10 cups` |
| how | `Twoja dzienna porcja przez każdy dzień od 20. roku życia, bez przerw.` | `Your daily amount, every day since age 20, minus any breaks.` |
| compare | `Jeden model na cokole to filiżanka. Ściana ma ich 876, po 10 filiżanek każdy.` | `One model on the plinth is a cup. The wall holds 876, each standing for 10 cups.` |
| zatoka | `Reszta: 6 filiżanek kawy, za mało na pełny model.` | `Remainder: 6 cups of coffee, too few for a full model.` |

Warianty specjalne:
- **Strony/kroki:** compare zawsze F (§4), bo nie ma referencji; `what` jak wyżej.
- **km:** `Każdy model to {u} km`; compare A/B (§4.2). Zamiast „model" w legendzie: `1 model = {u} km`.
- **Pizza:** `Każdy model na ścianie to jeden kawałek pizzy.` (1:1) — bez dopisku o rozmiarze/średnicy.
- **Własny nawyk (żeton):** §2.2.

#### `object-stack` — `exhibit.object-stack.<habit>.*` (kawa, herbata, woda, czytanie, kroki)

| Pole | PL | EN |
|---|---|---|
| title | `Stos: {nawyk}` | `Stack: {habit}` |
| what | `Te same {noun} ułożone jeden na drugim, żeby było widać, jak rośnie ich liczba.` | `The same {noun} stacked one on another so you can see the number grow.` |
| value | jak ściana (`{n} {unit}`) | j.w. |
| legend | `1 warstwa = {u} {unit}` | `1 layer = {u} {unit}` |
| compare | gdy jest `extent-stack`: `Stos modeli ma {m} m wysokości. To wymiar modelu w muzeum, nie prawdziwych {noun}.` ; w przeciwnym razie wariant F | `The stack of models is {m} m tall. That's the museum model's size, not the real {noun}.` / F |
| how | `habit-total` | j.w. |

Pizza i km: klucze `exhibit.object-stack.pizza.*` i `…km.*` nie istnieją w en/pl — jeśli generator je wyprodukuje, na tabliczce pojawi się surowy klucz. Dodać teksty z tej tabeli albo nie generować (§10 pkt 5).

#### `physical-comparison` — `exhibit.physical-comparison.<habit>.*`

| Pole | PL | EN |
|---|---|---|
| title | `Skala: {nawyk}` | `Scale: {habit}` |
| what — gdy jest wymiar modelu | `Modele w jednym rzędzie obok znanego miejsca — widać, jak daleko sięgnęłyby.` | `Models in a single row next to a known place — to see how far they'd reach.` |
| what — km/litry | `Twoja liczba obok znanej wartości — tak, żebyś ją mógł wyobrazić.` → bezosobowo: `Twoja liczba obok znanej wartości, żeby ją sobie wyobrazić.` | `Your number next to a known value, to help picture it.` |
| value | długość rzędu `{L} m` / `{L} km` (z `extent-line`) lub wartość km/litrów | j.w. |
| compare | wariant A/B z referencją (np. `liberty-torch`, `football-pitch-min`, `goal-width`) + dopisek `To wymiary modelu w muzeum.` dla `extent-*` | j.w. |
| how | `extent-line` / `comparison-ratio` | j.w. |
| brak wymiaru i brak referencji | wariant F + E | F + E |

### 6.3 Sala Cyfrowa (`digital`)

#### `screen-wall` — `exhibit.screen-wall.screen|music.*`

| Pole | PL | EN |
|---|---|---|
| title | `Ściana ekranów` / `Ściana słuchania` | `Screen Wall` / `Listening Wall` |
| what | `Każdy ekran na ścianie to {u} godzin przed ekranem.` (muzyka: `…{u} godzin słuchania`) | `Each screen on the wall stands for {u} hours in front of screens.` (music: `…of listening`) |
| value | `{n} godz.` | `{n} h` |
| legend | `1 ekran = {u} godz.` | `1 screen = {u} h` |
| compare | §4.3 | §4.3 |
| how | `hours-total` / `year-hours` | j.w. |
| badge | wg `kind` | j.w. |

#### `hours-corridor` — `exhibit.hours-corridor.screen|music.*`

| Pole | PL | EN |
|---|---|---|
| title | `Korytarz godzin: ekran` / `…: muzyka` | `Hours Corridor: screens` / `…: music` |
| what | `Przechodzisz przez bramki — razem {n} godz. {gen}.` | `You walk through gates — {n} h {gen} in all.` |
| value | `{n} godz.` | `{n} h` |
| legend | **brak** do czasu, aż generator poda `{u}` (liczba bramek to tylko `clamp(8,16,ceil(h/1000))`; wartość÷bramki nie jest całkowita) | none until the generator supplies `{u}` |
| compare, how, badge | jak ściana ekranów | j.w. |

Nie podajemy legendy z jednostką; opis mówi tylko `Przechodzisz przez bramki — razem {n} godz. {gen}.` / `You walk through gates — {n} h {gen} in all.`

#### `cinema-screen` — `exhibit.cinema-screen.*`

| Pole | PL | EN |
|---|---|---|
| title | `Kino czasu` | `Time Cinema` |
| what | `Spokojny pokaz z Twoich liczb: ile godzin dziennie ekran, muzyka, praca — i Twoje zainteresowania.` | `A quiet show built from your numbers: hours a day on screens, music and work — and your interests.` |
| podpis rozdziału | `{zajęcie}: {h} godz. dziennie` | `{activity}: {h} h a day` |
| value | `{h} godz. dziennie` (główny rozdział, `screen.rate`) | `{h} h a day` |
| badge, how | wg `rate-*` | j.w. |
| `prefers-reduced-motion` | jeden rozdział na raz: `Rozdział {i} z {n}`; przyciski `Następny`/`Poprzedni` | one chapter at a time: `Chapter {i} of {n}`; `Next`/`Previous` |
| zainteresowania | tylko wybrane przez użytkownika (`quick.interests.*`), bez wniosków | only those the user chose, no inferences |

### 6.4 Sala Przyszłości (`future`)

Obowiązkowa etykieta: `future.disclaimer` — PL `Scenariusz matematyczny — nie prognoza`, EN `Mathematical scenario — not a forecast` (istniejące); stylizowana wersalikami przez CSS, nie przez zmianę tekstu (poprawne znaki PL). Występuje: pas nad instalacją, tabliczka pulpitu, nagłówek panelu suwaka, nagłówek wpisu w katalogu, `aria-live` przy zmianie wartości.

#### `future-scenario` — `exhibit.future-scenario.<activity>.*` (kawa, herbata, woda, czytanie, kroki, ekran, muzyka, ruch, sen, praca i nauka)

| Pole | PL | EN |
|---|---|---|
| title | `Scenariusz: {nazwa}` — np. `Scenariusz: kawa` | `Scenario: {name}` — e.g. `Scenario: coffee` |
| what | `Pięć kolumn: ile wyszłoby przy dzisiejszym tempie za 1, 5, 10, 20 i 50 lat. Suwak zmienia tempo — kolumny rosną lub maleją od razu.` | `Five columns: what you'd have at today's pace in 1, 5, 10, 20 and 50 years. The slider changes the pace — columns grow or shrink at once.` |
| dopisek (zawsze obok `what`) | `To tylko rachunek przy stałym tempie. Nie przewidujemy, jak zmieni się Twoje życie.` | `This is only a sum at a steady pace. We don't predict how your life will change.` |
| value (wybrany horyzont) | `≈ {n} {unit} za {y} lat` — nawyki; `≈ {n} godz. za {y} lat` — czas | `≈ {n} {unit} in {y} years` / `≈ {n} h in {y} years` |
| badge | zawsze Szacunek | always Estimate |
| how | `future-scenario` / `future-scenario-adjusted` | j.w. |
| compare (nawyki) | `Dziś: {rate} dziennie. W scenariuszu: {rate2} dziennie.` | `Today: {rate} a day. In the scenario: {rate2} a day.` |
| compare (czas) | §4.3 (doby/lata) | §4.3 |
| zmiana względem dziś | `o {p}% więcej niż dziś` / `o {p}% mniej niż dziś` / `tyle samo co dziś` / `wcale — scenariusz zerowy` | `{p}% more than today` / `{p}% less than today` / `the same as today` / `none — a zero scenario` |
| oś horyzontów (podpisy podłogi) | `1 rok`, `5 lat`, `10 lat`, `20 lat`, `50 lat` | `1 yr`, `5 yrs`, `10 yrs`, `20 yrs`, `50 yrs` |

Przykład (kawa, dzienna stawka 2, horyzont 10 lat, bez suwaka): 2 × 10 × 365,25 = 7 305 → PL `≈ 7 305 filiżanek za 10 lat`, EN `≈ 7,305 cups in 10 years`; how `Gdyby Twoje dzisiejsze tempo trwało 10 lat. To nie prognoza.`

Suwak (`hud`/panel): etykieta `Tempo dzienne` / `Daily pace` (`future.rateTitle`); wartość `{x} {unit} dziennie`; zakres 0 do 3-krotności bieżącego; `aria-valuetext`: PL `{x} {unit} dziennie; scenariusz matematyczny, nie prognoza.` EN `{x} {unit} a day; mathematical scenario, not a forecast.`; Suwak nie zmienia zapisanej deklaracji. Odczyt zmiany wartości po 250 ms debounce (`aria-live="polite"`): `Za {y} lat: około {n} {unit}. Scenariusz matematyczny.`

Brakujące/skrajne:
- brak stawki dziennej → aktywność nie występuje w wyborze; gdy nie ma żadnej: `room.empty`; w kiosku: `Brak tempa dziennego dla {nazwa} — uzupełnij odpowiedź, aby zobaczyć scenariusz.` / `No daily pace for {name} — add an answer to see the scenario.`
- suwak na 0: value `0 {unit} za {y} lat`, zmiana `wcale — scenariusz zerowy`; badge nadal Szacunek.
- bardzo mała stawka (wynik < 0,1): `< 0,1 {unit} za {y} lat`.
- stawka z przedziału wieku: odznaka Szacunek (już), dopisek wieku z §2.2.

#### `method-kiosk` (Przyszłość) — `exhibit.method-kiosk.future.*`

| Pole | PL | EN |
|---|---|---|
| title | `Kiosk scenariuszy` | `Scenario Kiosk` |
| what | `Wybierz nawyk i horyzont, przesuń suwak i zobacz, jak zmienia się wynik. Tu też przeczytasz, jak go liczymy.` | `Pick a habit and a horizon, move the slider and watch the result change. You can also read how it's worked out.` |
| hint | `[E] Zmień` | `[E] Adjust` |

### 6.5 The Scale Room (`scale`)

Instalacja: ściana półek (D-028, audyt §4) + Hero 1:1 na cokole + pas skali + zatoka reszty. Teksty zależą od wybranego nawyku (z §1.1 albo §1.2 dla godzin).

#### `scale-room` — `exhibit.scale-room.*` (kolekcja; warianty per nawyk poniżej)

Trzy tabliczki w sali i jedna etykieta:

| Tabliczka | title PL / EN | value | legend | what PL / EN |
|---|---|---|---|---|
| **Hero** (cokół 1:1) | `Jedna {model}` / `One {model}` | `1 {model}` / `1 {model}` | — | `To jedna {model}. Za nią stoją wszystkie.` / `This is one {model}. Behind it stand all of them.` |
| **Instalacja** (ściana) | `Wszystkie` / `All of them` | `{n} {unit}` / `{n} {unit}` | `1 model = {u} {unit}` | `Każdy model na ścianie to {u} {noun}.` (1:1: `Każdy model na ścianie to jedna {model}.`) / `Each model on the wall stands for {u} {noun}.` |
| **Pas skali** (podłoga) | `Skala` / `Scale` | — | `{legend}` | `Jak czytać: jeden model to {u} {noun}.` / `How to read it: one model is {u} {noun}.` |
| **Zatoka reszty** | `Reszta` / `Remainder` | `{r} {unit}` | — | `Za mało na pełny model.` / `Too few for a full model.` |

Dla godzin (`screen`, `music`, `sleep`, `work-study`, `movement`): model to „moduł godziny" (sześcian): Hero `Jedna godzina` / `One hour`, `what`: `To jedna godzina {gen}. Za nią stoją wszystkie.` / `This is one hour {gen}. Behind it stand all of them.`; legenda `1 moduł = {u} godz.` / `1 block = {u} h`.

`how`, `badge`, `compare` — jak w ścianie przedmiotów (§6.2), z przesunięciem: compare dla Scale zawsze zaczyna od wariantu D („Jeden model na cokole…"), a **dodatkowo** (jeśli istnieje) wariant A/B/C. Przykład kompletny (kawa, ≈ 8 766 filiżanek, Szacunek):

| Element | PL | EN |
|---|---|---|
| Hero | `Jedna filiżanka. To jedna filiżanka kawy. Za nią stoją wszystkie.` | `One cup. This is one cup of coffee. Behind it stand all of them.` |
| Instalacja | `≈ 8 766 filiżanek · 1 model = 10 filiżanek` | `≈ 8,766 cups · 1 model = 10 cups` |
| Legenda pod ekranem 9:16 | `≈ 8 766 filiżanek kawy · 1 model = 10` | `≈ 8,766 cups of coffee · 1 model = 10` |

##### Podpisy choreografii „Od jednej filiżanki do całej instalacji" (`Play Scale Reveal` / `Odtwórz skalę`)

Kroki i czasy bez zmian względem `installations-mvp.md` §2.6 (0–1,8 s; 1,8–4,2 s; 4,2–7,6 s; 7,6–9,5 s). Podpisy nakładane w HUD/kadrze 9:16, ≤ 24 znaki na linię, bezpieczne pole dolne 14% (art-direction). `{n}` = główna liczba, `{u}` jednostka skrótowa.

| Krok | PL | EN |
|---|---|---|
| 1. Detal 1:1 (0,0–1,8 s) | `Jedna {model}.` | `One {model}.` |
| 2. Wyjście (1,8–4,2 s) | `Za nią — reszta.` | `Behind it — the rest.` |
| 3. Odjazd (4,2–7,6 s) | `{n} {unit}.` | `{n} {unit}.` |
| 4. Zawieszenie (7,6–9,5 s) | `{n} {unit} · 1 model = {u}` | `{n} {unit} · 1 model = {u}` |

`prefers-reduced-motion`: pokazujemy kroki 1 i 4 (przełączane krótkim zanikiem), podpisy z tych kroków; opis nad przyciskiem: `Pokaż jedną i wszystkie` / `Show one and all`.

##### Warianty `scaleStory` dla Scale (panel „Porównanie")

| Nawyk | Co daje `scaleStory` | Treść compare |
|---|---|---|
| sztuki, strony, kroki | `groups-of-ten` (brak referencji) | D (model → ściana) + F (brak przelicznika); E tylko w panelu |
| km | referencja z §4.1 (najbliższa wg ilorazu skal) | D + A/B |
| litry (woda w litrach) | referencja z §4.1 (`metre-cube`, `soda-can`, `juice-box`, `olympic-pool-min`) | A/B (bez ściany przedmiotów) |
| godziny | `convert-time` | D + §4.3 |

##### Wybór nawyku i kiosk — `exhibit.method-kiosk.scale.*`

| Pole | PL | EN |
|---|---|---|
| title | `Kiosk skali` | `Scale Kiosk` |
| what | `Wybierz nawyk, a sala zmieni się w jego skalę.` | `Pick a habit and the hall changes to its scale.` |
| hint | `[E] Wybierz nawyk` | `[E] Choose a habit` |
| chip (pasek wyboru) | `{nazwa} · {liczba skrócona}` — np. `Kawa · 8 766` | `{name} · {short number}` — e.g. `Coffee · 8,766` |
| aktywny chip | `aria-pressed`, tekst `wybrane` / `selected` dla czytnika | j.w. |
| przemiana sali (czytnik) | `Zmieniono na: {nazwa}. {n} {unit}.` | `Changed to: {name}. {n} {unit}.` |
| brak kandydatów | `Brak nawyków do pokazania — dodaj odpowiedzi o kawie, krokach lub czytaniu.` | `No habits to show — add answers about coffee, steps or reading.` |

Kolejność chipów: jak `scaleCandidates` (malejąco po wartości); domyślnie aktywny pierwszy.

### 6.6 Atrium — wszystkie typy

| Typ | Co dostaje tekst | Gdzie |
|---|---|---|
| `atrium-sculpture` | §5.2 | tabliczka w osi rzeźby, panel, katalog |
| tablica nazwy, mapa, drogowskazy | §5.1 | 3D + katalog (`catalog.atrium.*`) |
| „największe liczby" | §5.3 (bez stojaków 3D) | katalog (P0), panel rzeźby (P1), opcjonalnie linia ścienna (P2) |
| `method-kiosk` (atrium, jeśli stawiany) | `exhibit.method-kiosk.<key>.*` jak §6.4/§6.5 | tabliczka kiosku |

---

## 7. Odznaki: kiedy Fakt / Obliczenie / Szacunek (zgodność z danymi)

Tekst bierze `kind` ze `statistic.kind` (silnik). Redakcja nie zmienia go; dobiera tylko dopiski.

| Statystyka | Typowy `kind` | Dopisek obowiązkowy |
|---|---|---|
| deklaracja dzienna (`rate-declared`) | Fakt | — |
| stawka przeliczona z tygodnia/miesiąca/roku/dni w tygodniu | Obliczenie | — |
| stawka z przedziału wieku | Szacunek | `age.assumed` + granice (§2.2) |
| suma od wieku (`*.total`, `*.hours`) | **Szacunek (zawsze)** | dopisek wieku przy przedziale/roku urodzenia |
| suma między podanymi datami (`*-dates`) | Obliczenie | — |
| `life.days` | Szacunek | `life-days` how |
| sen od urodzenia | Szacunek | `sleep-from-birth` how |
| `year-total`, `year-hours` | Obliczenie | brak sumy za życie |
| `future-*` | **Szacunek (zawsze)** | `future.disclaimer` |
| `extent-*` | Obliczenie | „wymiary modelu w muzeum" |
| `comparison-ratio` | co najmniej Obliczenie; Szacunek, gdy wejście lub referencja jest szacunkiem | źródło ref |
| `convert-time` (godziny → doby/lata) | słabszy z kindu wejścia i Obliczenia (np. sen od urodzenia → Szacunek); rok umownie → zawsze Szacunek | „rok umownie 365,25 dnia" |
| `groups-of-ten` | co najmniej Obliczenie; Szacunek, gdy statystyka wejściowa jest szacunkiem | „umowne liczenie" |

---

## 8. Mobile, czytnik ekranu, język

### 8.1 Mobile

- Ta sama treść, krótsza forma na canvasie. Canvas Low: `far` i `mid` jak desktop; `near` pokazuje tylko `title`, `value`, `legend`, `badge`, `hint` — **bez `how`** (przeniesione do panelu). Powód: przy 256-px krawędzi 2 linie `how` dają < 10 px.
- Panel eksponatu na mobile (arkusz od dołu): kolejność pól: `title` → `value` + `badge` → `what` → `compare` → `how` → źródło → „Szczegóły obliczenia" (rozwijane) → „Edytuj dane". Pola `compare` i `how` ucinane po 3 liniach z „Więcej".
- Min. 16 px w panelu DOM; nie zmniejszać czcionki, żeby zmieścić tekst — skracać zgodnie z limitami z §0.1.
- Przyciski suwaka Przyszłości i wyboru Scale mają min. 44 × 44 px; kroki suwaka z podpisem, bez „przeciągnij precyzyjnie".

### 8.2 Czytnik ekranu i katalog tekstowy (§47)

- Każdy eksponat w katalogu: `<li>` z jednym zdaniem odczytu: `{title}. {value}. {badge}. {what}` (PL/EN wg języka), potem rozwijane: `compare`, `how`, źródło, wejścia, „Szczegóły obliczenia".
- „≈" w `aria-label` zamieniać na „około" / „about"; „<" na „mniej niż" / „less than"; „·" na kropkę.
- Zbliżanie się w 3D: jedno komunikat `aria-live="polite"` na eksponat, `{title}: {value}. {badge}.`, nie częściej niż co 10 s i nie przy ruchu ciągłym; bez powtórzeń tego samego eksponatu.
- Tabliczka 3D ma równoległy odpowiednik DOM (ukryty wizualnie, czytelny dla czytnika) z pełnym zestawem pól, bo canvas nie jest dostępny.
- Liczby i jednostki w jednym węźle tekstu (`8 766 filiżanek`), z twardą spacją między liczbą a jednostką.
- Żaden sens nie zależy od koloru: odznaka tekstowa zawsze obok koloru.
- Atrybut `lang` na bloku tekstów w innym języku niż UI (np. cytat źródła angielskiego w panelu PL: `lang="en"`).
- `prefers-reduced-motion`: patrz §6.4 (suwak — wartość natychmiast, bez animowanej liczby) i §6.5 (kroki 1 i 4).

### 8.3 Kolejność w katalogu

Sale w kolejności muzeum: Atrium → Sala Czasu → Sala Nawyków → Sala Cyfrowa → Sala Przyszłości → The Scale Room. W salach — kolejność z układu (generator `ORDER`); nie sortować po wartości.

---

## 9. Mapa kluczy i18n

| Rodzina | Status | Uwagi |
|---|---|---|
| `exhibit.<type>.<statId|activity>.title` / `.description` | istnieje (generator) | nadpisać treści z §6; zachować schemat nazw (test `generator.test.ts`) |
| `exhibit.*.desc`, krótkie `exhibit.<type>.<habit>.title` (legacy) | istnieje | usunąć po migracji lub zsynchronizować |
| `plaque.noun.<habit>.*`, `plaque.unit.<habit>.*`, `plaque.model.<habit>`, `plaque.verb.<habit>` | **nowe** | §1.1 |
| `plaque.activity.<id>`, `plaque.activity.<id>.gen` | **nowe** | §1.2 |
| `plaque.how.<method>` | **nowe** | §3; zastępuje `stat.method.*` na tabliczce; `stat.method.*` zostaje w „Szczegóły obliczenia" |
| `plaque.state.*` (brak, mało, nakładanie, przekroczenie, pominięte, wiek) | **nowe** | §2.2 |
| `plaque.compare.*` (warianty A–F, doby/lata, rok umowny) | **nowe** | §4 |
| `plaque.period.*` | **nowe** | §2.3 |
| `atrium.sculpture.*`, `atrium.symbol.alt` | **nowe** | §5.2 |
| `catalog.atrium.topStats` (zmiana), `.note`, `.empty` | zmiana + nowe | §5.3 |
| `future.disclaimer`, `future.rateTitle`, `future.horizonTitle` | istnieje | bez zmian; dodać `future.slider.valueText`, `future.change.*` |
| `exhibit.scale-room.hero.*`, `.installation.*`, `.remainder.*`, `scale.caption.step1-4` | **nowe** | §6.5 |
| `ref.*` | istnieje | bez zmian |
| `stat.kind.*`, `stat.unit.*`, `stat.source.*` | istnieje | bez zmian |
| `panel.scaleRule` (`1 model = {units}`) | istnieje | używać jako `legend` |

Parytet PL/EN: każdy nowy klucz w obu słownikach (test `i18n.review.test.ts`); żadnego surowego klucza w canvasie (`rawKeys.review.test.ts`, F-16).

---

## 10. Rozbieżności między kodem a tą specyfikacją (do zgłoszenia Frontendowi/World)

1. **Katalog atrium pokazuje surowe `stat.id`** (`TextCatalog.tsx`, sekcja `topStats`) — zastąpić nazwą nawyku i pełnym wpisem §5.3.1.
2. **`roundStatisticValue` zwraca 0 dla wartości < 0,05** — tabliczka mówi „0 filiżanek". Zmienić na `< 0,1` (§2.1).
3. **Jednostka `count` ma generyczny rzeczownik** („sztuk", „items") — na tabliczce kawy to „10 037 sztuk". Użyć `plaque.unit.<habit>` (§1.1).
4. **`ExhibitLabel.method` = `stat.method.*`** = wzór (np. „… × 365,25"). Zamienić na `plaque.how.*` (§3). Wzór zostaje tylko w „Szczegóły obliczenia".
5. **Brak kluczy dla pizzy i km** w `object-stack`, `physical-comparison`, `future-scenario` (en/pl). Albo dodać (teksty w §6.2/§6.4), albo generator ich nie tworzy.
6. **`hourglass`**: tytuł „Life Hourglass" sugeruje życie; eksponat pokazuje dobę (24 h). Zmienić tytuł (§6.1).
7. **`catalog.atrium.topStats` = „Highlight statistics"**: „najważniejsze" jest mylące (ranking po liczbie jednostek) — nowy tekst w §5.3.
8. **Herbata:** PL „kubek" vs model „filiżanka ze spodkiem" (§1.1).

---

## 11. Otwarte pytania

1. **Herbata: „kubek" czy „filiżanka"?** Quick mówi „kubki/dzień"; model 3D to filiżanka z spodkiem. Decyzja produktowa (Orchestrator/Frontend) — wpływa na `quick.tea.unit` i `plaque.*.tea`.
2. **Gdzie zachować największe liczby po usunięciu stojaków (§5.3):** czy akceptujemy P0+P1 (katalog + panel rzeźby), czy użytkownik chce P2 (linia ścienna)? §15 formalnie wymienia „najważniejsze statystyki" jako element atrium.
3. **Hours-corridor:** legenda jednostki bramki wymaga, by generator zwrócił `{u}` — do tego czasu bez legendy.
4. **Statistics (rozstrzygnięte):** oba mechanizmy zostają bez zmian; tekst używa wyniku funkcji, którą pokazuje dany panel (§4.2). **Do decyzji Orchestratora:** polityka zaokrągleń `formatStatisticHeadline` (10,67 roku → „11") — zostawić czy pokazywać 1 miejsce po przecinku także ≥ 10.
5. **Statistics:** wartości i etykiety `ref.*` zgodne z kodem (weryfikacja 2026-12-03); źródła zewnętrzne nie sprawdzane ponownie. Szczegóły kodowe: `docs/handoff/E3-17.md` (gałąź `agent/statistics/E3-17`).
6. **Własne nawyki:** czy MVP dopuszcza etykiety wpisane przez użytkownika? Jeśli tak — potrzebny limit znaków, filtrowanie i brak odmiany (`{nazwa}` bez deklinacji; zdania tak zbudowane, żeby nazwa występowała tylko w mianowniku — §1.1).
