# Architektura Museum of You

Stan E0-03/E0-05. W repo działają schematy v1, migracja profilu, hashowanie odpowiedzi, PRNG i scena kontrolna z sześcianem. Ten dokument określa interfejsy dla pierwszego zwiedzalnego muzeum i adapterów MVP. [Zakres i kryteria produktu](ROADMAP.md).

## 1. Moduły i własność plików

Każdy agent pracuje we własnym worktree zadania pod `..\museum-of-you-wt\<task-id>`, na gałęzi `agent/<rola>/<task-id>`. Tam edytuje pliki, instaluje zależności, uruchamia testy i tworzy commity. Główny katalog repozytorium pozostaje na `main` do integracji po review.

Aplikacja składa przebieg zwiedzania. Rdzeń zależy od Zod i standardowej biblioteki ECMAScript. Statystyki i generator działają w Node bez Reacta, Three, DOM, sieci, zegara systemowego i globalnej losowości. Generator może importować czyste katalogi modułów i eksponatów. Renderer odtwarza świat wyłącznie z serializowalnego MuseumLayout. HUD i katalog czytają tabliczki z tego samego layoutu. Obliczenia życiowe wykonuje statistics. Kamera, aktywne klawisze, czułość i jakość są stanem sesji.

| Katalog względem src/, o ile nie podano inaczej | Właściciel | Odpowiedzialność |
|---|---|---|
| core/schema, core/contracts.ts, docs/ARCHITECTURE.md | 3 | Schematy, migracje i podpisy funkcji. Zmiany po uzgodnieniu kontraktu. |
| statistics/ | 8 | Normalizacja, okresy, jednostki, źródła i metody. |
| museum/generator/, museum/layout/ | 4 | PRNG przekazany przez 3, konfiguracja, graf, rzut, mapa i walidacja. |
| museum/architecture/, museum/rooms/ | 5, projekt 6 | Czyste katalogi obrysów, gniazd i rodzin sal. |
| museum/materials/, museum/lighting/, rendering/ | 5 | Materiały Modern Gallery, adaptery R3F, korzeń sceny. |
| museum/exhibits/definitions/, museum/exhibits/views/ | 7 | Oddzielne punkty importu dla czystych definicji i komponentów 3D. |
| museum/physics/, museum/navigation/, controls/desktop/, camera/ | 9 | Rozwiązywanie kolizji XZ, ruch, kamera, interakcje i powrót do atrium. |
| controls/mobile/, accessibility/ | 11 | Joystick, gesty, nawigacja do sal, tekstowy katalog. |
| app/, components/, onboarding/, localization/ | 10, projekt 2 | Kompozycja aplikacji, odpowiedzi, HUD, słowniki i formatowanie. |
| profiles/, storage/, sharing/ | 13 | Operacje na profilu, IndexedDB, projekcja publiczna i kodeki. |
| workers/ | 12 | Uruchamianie ciężkich czystych funkcji poza głównym wątkiem. |
| export/ | 14 | Lokalny eksport obrazu i późniejsze nagrania. |
| utils/ | 3 | Wspólne czyste narzędzia przy drugim rzeczywistym konsumencie. |
| tests/, główny e2e/ | 16 | Testy przekrojowe. Test jednostkowy obok modułu należy do jego autora. |
| public/{models,textures,audio,fonts}/ | 6, akceptacja 5 | Lokalne zasoby z licencją. W slice geometria i materiały proceduralne. |
| Główne konfiguracje npm/Vite/TS/ESLint/Playwright i README | 18 po E0-05 | Zmianę zależności wykonuje jeden właściciel na zadanie. |

Katalogi powstają z pierwszą implementacją. `tsconfig.core.json` używa samej biblioteki ES. ESLint blokuje importy UI/3D i typowe importy DOM w czystych modułach. Review obejmuje także zależności pośrednie. Adaptery magazynu, renderera i kontrolek mogą zależeć od domeny.

## 2. Przepływ danych

Sygnatury etapu 1 mają odpowiedniki w [core/contracts.ts](../src/core/contracts.ts).

```ts
type QuickToProfile = (answers: QuickAnswers, asOf: string) => ProfileInput
type ProfileToQuick = (profile: ProfileInput) => QuickAnswers
type CalculateStatistics = (input: ProfileInput) => LifeStatistics
type MakeConfig = (statistics: LifeStatistics, seed: number, rooms: Room['kind'][]) => MuseumConfig
type GenerateLayout = (config: MuseumConfig) => MuseumLayout
type ValidateLayout = (layout: MuseumLayout) => readonly string[] // [] = poprawny
type MuseumSceneProps = { layout: MuseumLayout }
```

1. Onboarding utrwala dzień odniesienia `asOf` (ISO YYYY-MM-DD). Formularz korzysta z [katalogu i konwersji Quick](../src/core/quick.ts). `QUICK_QUESTIONS` określa numer kroku, klucze i18n, zakresy, jednostki, kroki suwaka i podpowiedzi. Formularz zaczyna od `{}` i zapisuje pole po potwierdzeniu przez użytkownika. Pominięcie usuwa je z odpowiedzi. Zero i wyraźne „nie” pozostają deklaracjami. `quickAnswersToProfile` tworzy rekordy wyłącznie dla podanych ilości. `profileToQuickAnswers` przywraca edytowalne odpowiedzi Quick i zgłasza błąd dla nienadających się do takiej edycji rekordów Detailed.
2. Każdy wynik ma `value, unit, kind, method, source, inputs`. Metoda wskazuje lokalny opis wzoru, źródło identyfikuje deklarację lub udokumentowaną referencję, a inputs zawiera nazwane wartości liczbowe lub daty. Deklaracja ma rodzaj fact, dokładna konwersja calculated, założenia dotyczące czasu lub częstości propagują estimate. Obliczamy dni kalendarzowe i okresy [start, end). Przerwa ma pierwszeństwo przed mnożnikiem intensywności. Przy znanej stawce i nieznanym początku można pokazać stawkę bez sumy za życie.
3. Przykład §9 daje 2 × (25 − 18) × 365,25 = 5113,5 filiżanki. Silnik zachowuje wartość obliczenia jako estimate. Tabliczka zaokrągla do ≈ 5114. Przedział wieku wymaga ujawnienia użytego założenia. Muzyka i praca mogą zachodzić na siebie. Bez informacji o części wspólnej przedstawiamy osobne czasy.
4. App wylicza pierwszy seed z odpowiedzi i zachowuje go do edycji. MakeConfig otrzymuje dopuszczone sale i komplet statystyk przeznaczonych dla tego muzeum. Generator rozdziela je między instalacje. Layout zamraża egzemplarz statystyki przy eksponacie, zatem zwiedzanie, mapa i katalog działają niezależnie od prywatnego profilu.

**Przykład dla Frontend i Statistics.** Odpowiedź `{ coffee: { value: 2, fromAge: 18 }, age: 25 }` daje rekord o `id = activity = 'coffee'`, `frequency = { value: 2, unit: 'count', per: 'day' }` oraz `axis = 'age', period.start = 18`. Pominięty wiek początku pozostaje nieznany. Woda jest liczona w szklankach, kawa i herbata w porcjach, czytanie w stronach, kroki w krokach. Ruch deklaruje się w godzinach na tydzień. W pracy/nauce `frequency.value` oznacza godziny dnia roboczego, a opcjonalne `frequency.daysPerWeek` liczbę takich dni. Przy braku liczby dni można opisać typowy dzień pracy. Przeliczenie na średnią kalendarzową wymaga jawnego założenia albo pominięcia wyniku.

**Nakładanie czasu.** `screen.duringWorkStudy` i `music.inBackground` trafiają odpowiednio do `overlaps.screenDuringWorkStudy` i `overlaps.musicInBackground`. Wartość true zgłasza współwystępowanie o nieznanym czasie trwania, false wyklucza tylko wskazaną relację, a brak pola oznacza brak deklaracji. Bez długości wszystkich części wspólnych Statistics pokazuje osobne czasy na wykresie tygodnia, bez dodawania ich do wspólnego bilansu 168 h.

**Identyfikatory D-017.** [SLICE_STATISTIC_IDS i SliceStatisticId](../src/core/statistic-ids.ts) łączą wyniki Statistics z eksponatami i generatorem. Każda `.rate` oznacza stawkę dzienną po uzasadnionej normalizacji. Brak danych pomija statystykę.

## 3. Encje i migracje

Źródłem typów TS jest `z.infer` z [wykonywalnych schematów](../src/core/schema/index.ts). Każda encja ma schemaVersion. Wymiana korzysta z prostych obiektów JSON, liczb skończonych, tablic i ciągów znaków.

| Encja v1 | Dane i odpowiedzialność |
|---|---|
| ProfileInput, UserProfile | Odpowiedzi Quick i data odniesienia. Opcjonalne pola obejmują wiek, do pięciu unikalnych zainteresowań, kategorię podróży, potwierdzony styl i deklaracje nakładania. UserProfile dodaje ID, opcjonalny pseudonim, okresy, nawyki i archiwum. |
| ActivityRecord | Wielkość i jednostka na dzień/tydzień/miesiąc/rok. Jedna oś na rekord, wiek w latach albo daty ISO. Opcjonalny start/koniec, przedziały przerw i mnożników intensywności. |
| LifePeriod, Habit | Nazwany okres kalendarzowy oraz nawyk odsyłający do konkretnej aktywności. |
| Memory, Achievement | ID, tytuł i opcjonalna data. Wspomnienie może wskazać lokalny zasób zdjęcia. Minimum dla etapu 4. |
| Statistic, LifeStatistics | Wynik z pochodzeniem i metodą oraz zbiór jednoznacznych wyników na dany dzień. |
| MuseumConfig | Seed uint32, generatorVersion, styl, aktywne sale, statystyki. Samowystarczalne wejście do regeneracji. |
| MuseumLayout | Spawn, sale, moduły, segmenty ścian, drzwi, instalacje, światła, mapa XZ, kolizje i flaga fallback. |
| Room, Exhibit | Sala ma rodzaj, obrys, punkt wejścia i prywatność. Eksponat zawiera tabliczkę, pozycję i parametry instalacji opisane w rozdziale 5. |
| SharePackage | Ściśle określona projekcja publiczna konfiguracji z formatVersion 0 i generatorVersion. |
| MuseumSnapshot | Nazwa muzeum (krok 1, do 48 znaków) pozostaje w sesji formularza, potem w `MuseumSnapshot.name`, poza ProfileInput i seedem. Migawka obejmuje też prywatny profil, konfigurację i opcjonalny rzut. |

Quick zachowuje przedział wieku jako `{ min, max }`, pasmo 65+ jako `{ min: 65 }`, a rok urodzenia jako `{ birthYear }`. Schemat akceptuje też dokładny zadeklarowany wiek jako liczbę (§9). Rok urodzenia daje dwa możliwe wieki w dniu odniesienia; pasmo otwarte ma tylko dolną granicę. Każde przybliżenie dokumentuje założenie w metodzie. Katalog udostępnia stałe opcje do kontrolek i klucze tłumaczeń. Niezatwierdzony styl pozostawia wybór Modern Gallery konfiguracji muzeum. Opcjonalne rozszerzenia wchodzą do v1 i zachowują odczyt wcześniejszych profili. Kolejność zaznaczenia tego samego zestawu zainteresowań zachowujemy w edytorze, a przy wyliczaniu seeda sortujemy klucze.

SchemaVersion opisuje kształt danych, generatorVersion zachowanie algorytmu, formatVersion opakowanie linku. Odczyt zaczyna się od nagłówka i walidacji źródłowej wersji. Czyste kroki N→N+1 walidują każdy wynik. [Czytnik v0→v1](../src/core/schema/migrations.ts) przenosi nickname do alias, a wiek i datę do answers. Już zmigrowany rekord przechodzi ten sam odczyt. Nieznana wersja kończy import komunikatem o wymaganej wersji aplikacji. Błąd zachowuje oryginalny rekord. Migracja kontenera rozpoznaje wersje encji podrzędnych przed walidacją kompletnej migawki.

## 4. Generator, moduły i walidacja

- `seedFromProfile(ProfileInput): number` stosuje FNV-1a 32 do bajtów UTF-16LE kanonicznego JSON. Sortuje klucze i aktywności po stabilnym ID, kolejność wewnętrznych list zachowuje. W seeda wchodzą odpowiedzi i zapisany dzień odniesienia. Alias, lokalne ID profilu, język i ustawienia GPU są poza wejściem. `createRandom(seed)` zwraca izolowany strumień Mulberry32 w [0,1). Wektory testowe zamrażają kolejność bajtów i strumień.
- Generator v1 ma stałą kolejność przejść i kandydatów, remisy rozstrzyga po ID. Zmiana PRNG, kolejności losowań, katalogu modułów lub reguły grupowania wpływającej na geometrię wymaga podniesienia generatorVersion. Dla tej samej wersji i konfiguracji wynik JSON ma być identyczny.
- Jedna jednostka = jeden metr. Y rośnie w górę, północ to −Z, wschód +X. Podłoga leży na Y=0. Obrysy XZ to minimalny narożnik oraz dodatnie width/depth. Wnętrza mają półotwarte granice. Moduł ma obrys, wysokość, rolę sali i gniazda w siatce 1 m. Moduły obracamy o ćwierć obrotu. Katalog używa lokalnych współrzędnych, layout zapisuje obrysy i gniazda w przestrzeni świata. Łączymy współśrodkowe gniazda o równych szerokościach i przeciwnych kierunkach. Drzwi wskazują oba gniazda. Ich obrys wycina przejście. Lista ścian zawiera segmenty po wycięciu otworów.
- Przebieg §11. (1–4) Analiza statystyk, wybór sal, hierarchia eksponatów, powierzchnia wraz z dojściami. (5–7) Graf z atrium jako węzłem, rozmieszczenie modułów na siatce i kontrola spójności. (8–10) Podłoga i sufit z obrysu/wysokości modułu, ściany, drzwi i montaż eksponatów. (11–14) Dekoracje ze stałego szablonu i jego transformacji, światło, zajętość komórek i rzut mapy. (15–16) Grupowanie geometrii według typu/materiału i przekazanie poprawnego layoutu do zwiedzania.
- W slice topologia obsługuje atrium + Czas + Nawyki + Cyfrowa. Dane zmieniają priorytet, kolejność, rozmiar i wyposażenie. Przy pustych odpowiedziach zachowujemy przechodnie sale oraz możliwość uzupełnienia danych. Układ publiczny respektuje listę udostępnionych sal.
- `validateLayout` po walidacji Zod sprawdza unikalne ID, referencje moduł–sala–gniazdo, zgodność mapy i obrysów, brak przecięć wnętrz i instalacji, drożność par drzwi, spawn oraz dojście do punktów interakcji. BFS po grafie musi odwiedzić wszystkie sale. Druga kontrola przechodzi po siatce z uwzględnieniem promienia gracza, dzięki czemu wykrywa zatarasowane drzwi poprawne na grafie.
- Maksimum 8 deterministycznych prób. Potem układ awaryjny w kształcie krzyża, z atrium w środku, modułowymi ramionami dla dozwolonych sal i miejscami o sprawdzonych wymiarach. Nadmiar modeli przechodzi na agregację. Fallback zachowuje statystyki i reguły prywatności, przechodzi ten sam walidator i ustawia fallback=true. Test wymusza tę ścieżkę. Błąd samego fallbacku zatrzymuje wejście do 3D i pozwala odczytać dane w UI.

## 5. Exhibit Engine i skala

### Kontrakt MVP (E2-04)

`makeConfig(stats, seed, rooms)` przyjmuje również wszystkie sześć rodzajów sal: `atrium, time, habits, digital, future, scale`. Nie wymaga zmiany sygnatury. Jednak same statystyki nie odtwarzają przerw, nieznanych początków, relacji nakładania ani zainteresowań. W sesji prywatnej aplikacja może złożyć `{ ...makeConfig(...), mvp }`: `mvp` zawiera wyłącznie gotowe projekcje `days`, `timeline`, `week`, `hourglass` i parametry `sculpture` (każde pole opcjonalne). Wylicza je warstwa statystyk/kompozycji przed `generateLayout(config)`. Generator MVP rozmieszcza instalacje z tych danych; renderer nie dostaje profilu. Generator slice’a nadal tworzy dotychczasowe trzy typy. Zmiana jego wyniku dla tego samego wejścia wymaga nowej `generatorVersion`.

`schemaVersion: 1` bez migracji: wszystkie dodatki do istniejących encji są opcjonalne i nie mają wartości domyślnych przy parsowaniu. Dexie i prywatny plik migawki zachowują zapisany layout. Publiczny `SharePackage` v0 ma jawną listę pól: nie przyjmuje `mvp`, identyfikatorów rekordów osi życia ani akcentów zainteresowań z tej projekcji. W udostępnianej konfiguracji niedostępne instalacje pomijamy; brak danych nie jest zerem.

**Geometria.** `Exhibit.yaw` to `rotation.y` w radianach (D-025): przód modelu +Z po obrocie ma kierunek XZ `(sin yaw, cos yaw)`. `spawnYaw` to obrót **kamery** `rotation.y` w radianach: jej przód lokalny to −Z, więc 0 patrzy na północ, π/2 na zachód. W starym layoucie kamera patrzy ze `spawn` na środek atrium. `layout.sculpture.position` jest środkiem podstawy na podłodze; `footprint` to światowy obrys XZ wraz z postumentem. `height` (2,2–4,8 m) i `elements` (1–64) kodują zakres lat, `timeShares` to względne szerokości kategorii (0–1, nie bilans doby), `accents` to ≤5 kluczy Quick, `twist` – kąt skrętu w radianach. Bez danych: neutralna kompozycja, brak udziałów, nie domyślne godziny. Rzeźba ma jedno miejsce w layoucie; nie dodajemy jej drugi raz jako eksponatu w tej samej pozycji.

`exhibit.space.pedestalFootprint` to **osobny** prostokąt cokołu w świecie; nie jest strefą dojścia `clearance`. Generator wpisuje obrys cokołu oraz rzeźby do `collision.solids` i rasteryzacji, następnie sprawdza przejście. Renderer i kontroler nie dopisują kolizji do zamrożonej mapy. Przy braku nowych pól pozostaje rzeźba i siatka ze slice’a. `room.titleKey` zastępuje zwykły tytuł rodzaju sali; `room.notice` to opcjonalny klucz komunikatu (np. `room.notice.empty`), nie tekst ani informacja o zerowej wartości.

**Rejestr MVP.** `Exhibit.statistic` pozostaje rzeczywistą statystyką tabliczki. Opcjonalne `params` to [zamknięta unia Zod](../src/core/schema/installations.ts): `params.type === exhibit.type`; bez `params` nadal można odczytać stare i nieznane klucze `type`. Bez odpowiedniej statystyki nie tworzymy fikcyjnej tabliczki; pustą salę opisuje `notice`, a rzeźba może istnieć samodzielnie. Poniżej wejścia do rejestru definicji/widoków, nie lista już gotowych rendererów.

| `type` | Sala | Dane potrzebne do instalacji |
|---|---|---|
| `object-wall` | habits | Suma sztuk/stron/kroków, geometria, `scale`, liczba kolumn. |
| `object-stack` | habits | Suma, `scale`, układ linii/stosu/objętości. |
| `monumental-counter` | time, digital, atrium | Statystyka z jednostką; opcjonalne objaśnienia `scaleStory`. |
| `atrium-sculpture` | atrium | `layout.sculpture` (parametry jak wyżej); samodzielna instalacja nie wymaga statystyki. |
| `life-timeline` | time | `life.days` i `lifeTimeline(profile)` → roczne segmenty z zakresami aktywności, `unknownStart`. |
| `wall-of-days` | time | `wallOfDays(profile, stats)` → statystyka dni, wiersze z numerem pierwszej komórki i liczbą dni, ułamek ostatniego dnia. |
| `week-168` | time | `typicalWeek` → aktywności, pominięcia, relacje, suma deklaracji i przekroczenie. Reszta tylko dla bilansu addytywnego. |
| `hourglass` | time | `hourglass` → pasma godzin i udziałów, relacje, pominięcia, przekroczenie; reszta tylko przy spójnym bilansie. |
| `activity-clocks` | time | `activityClocks` → uporządkowane zegary z dzienną stawką i statystyką źródłową. |
| `screen-wall` | digital | `screen.hours` lub jawnie oznaczona stawka ekranu, liczba paneli. |
| `hours-corridor` | digital | Godziny ekranu/muzyki z okresem, liczba odcinków korytarza. |
| `cinema-screen` | digital | Rozdziały ekranu jako uporządkowane statystyki z metodą i jednostką. |
| `spatial-chart` | habits, digital | Kolumny – statystyki w jednym porównywalnym wymiarze, bez sumowania nakładających się czasów. |
| `future-scenario` | future | `futureScenario(stats, activity, years)` → statystyka scenariusza; `params` przechowuje stawkę, horyzont 1/5/10/20/50 lat i granice/krok suwaka. Zmiana stawki uruchamia tę samą funkcję w kontrolerze sesji; widok tylko prezentuje wynik. |
| `scale-room` | scale | `scaleCandidates(stats)` → kandydaci: aktywność, okres, statystyka, sugerowana geometria i `scaleStory`. Wybór kandydata należy do sesji. |
| `physical-comparison` | scale, habits | `scaleStory(stat, modelSize)` → rozciągłość i porównanie z udokumentowanym odniesieniem. Samo grupowanie „po 10” nie uzasadnia porównania fizycznego. |
| `method-kiosk` | każda | Statystyka z metodą, wejściami i źródłem; klucz aktywności do edycji lokalnej, brak edycji w widoku publicznym. |

`params` przechowuje tylko pola projekcji (np. nie kopiujemy całego profilu ani `age.inputs` do segmentów). Maksima: 130 wierszy lat, 64 odcinki aktywności na wiersz, 256 aktywności/zegarów, 32 kandydatów/kolumny wykresu, 4 wyniki porównania na opowieść. Limity to budżet instalacji, nie ograniczenie danych źródłowych: przy nadmiarze pomijamy daną instalację z komunikatem lub wybieramy jawnie opisany podzbiór, nie obcinamy deklarowanego bilansu. Wszystkie tablice i klucze nowych parametrów mają granice; szczegóły w schemacie.

### Mechanika wspólna

`ExhibitDefinition.select(statistics)` wybiera pasujące statystyki. `measure(statistic)` ustala rozmiar, odstęp, typ montażu i reprezentację przed przydzieleniem modułu. Generator umieszcza instalację, zapisuje roomId, position, yaw (radiany) i obrys XZ w świecie. Oba rejestry są indeksowane stabilnym type. Czysty rejestr odpowiada za dobór instalacji, rejestr widoków mapuje typ na komponent `View({ exhibit })`. Nowy typ dodaje definicję i widok, a test zgodności rejestrów sprawdza parę. Nieznany typ z importu pozostaje dostępny w katalogu tekstowym.

Exhibit z §29 niesie ID/typ, klucze tytułu/opisu oraz statistic z wartością, jednostką, źródłem i metodą. Confidence odpowiada rodzajowi statystyki w kolejności fact→declared, calculated→derived, estimate→estimated. Dalej zapisujemy identyfikator generatora geometrii, rozmiar XYZ, wymagane miejsce i prześwit, sposób interakcji, animację i prywatność. Nowa sala i nowy eksponat otrzymują prywatność private. Z jednego obiektu czytają tabliczka, panel i tekstowa lista.

Ściana przedmiotów używa skali single / instances / groups. Generator dobiera pełny model dla małych zbiorów, InstancedMesh dla średnich i agregaty dla dużych. Przy 10 037 sztukach i grupie 100 zapisujemy 100 pełnych modeli i resztę 37. Renderer wyświetla „1 model = 100” i osobno resztę, także w trybie uproszczonym. `fullModels × unitsPerModel + remainder` ma odpowiadać reprezentowanej liczbie, a reszta mieścić się w [0, unitsPerModel). Dla instalacji dyskretnych z szacunku metoda ujawnia zaokrąglenie. LOD może zmienić detal siatki przy zachowaniu legendy i wartości. Etap 1 implementuje ścianę instancji, przechodnią oś życia i monumentalny licznik.

## 6. Ruch i kolizje

```ts
type MovePlayer = (collision: MuseumLayout['collision'], from: XZ, delta: XZ, radius: number) => XZ
// Desktop i mobile dostarczają MovementInput z core/contracts.ts.
```

Komórka o indeksie `z * width + x` (indeksy względem origin, zaokrąglone w dół po podzieleniu przez cellSize) ma wartość 0 dla dostępnej podłogi lub 1 dla obszaru zablokowanego. Poza siatką ruch jest zablokowany. Solids zawiera dokładne AABB ścian i eksponatów. Test ruchu obejmuje wszystkie przecinane komórki i przecięcie odcinka z prostokątami powiększonymi o promień gracza. Najbliższe trafienie wyznacza ruch i ślizg. Sprawdzamy całą drogę również przy sprincie i długiej klatce. Wejście do sali i powrót do atrium używają entrance i spawn zwalidowanych dla tego samego promienia.

Adapter desktop mapuje WASD/strzałki, Shift, mysz/Pointer Lock, E i Esc. Mobile mapuje joystick, przeciąganie i przycisk akcji. Próbka ruchu ma osie w [−1,1], zmiany kąta w radianach i zdarzenie pojedynczej interakcji. Kamera normalizuje kierunek, stosuje czułość i czas kroku, wywołuje funkcję kolizji i ustawia wysokość oczu. Otwarcie menu lub utrata fokusu zeruje wejście. W MVP klawisze M i F otwierają mapę i tryb foto.

## 7. Adaptery aplikacji

**Język i dostępność.** Słowniki lokalne w localization/en i pl. Pierwszeństwo ma ustawienie użytkownika, potem obsługiwany język przeglądarki, na końcu EN. Jednostki, wzory i etykiety formatujemy przez Intl.NumberFormat, DateTimeFormat (dzień ISO w UTC) i PluralRules. Polskie formy obejmują one/few/many/other. Sprawdzić 1, 2, 5, 12 i ułamek. Katalog tekstowy, skróty do sal i panel działają również bez WebGL. Reduced motion wyłącza dekoracyjne animacje i ruch kamery przy przejściach.

**Zapis.** Etap 1 utrzymuje sesję w pamięci. MVP używa Dexie/IndexedDB, z kluczami profili i migawek oraz osobnym magazynem lokalnych zasobów. Walidacja i migracja całości poprzedza zapis w jednej transakcji. Usunięcie profilu obejmuje jego migawki i osierocone zasoby. Edycja zachowuje nazwę, seed i preferencje, przelicza statystyki i odtwarza layout. Wersja tabel Dexie odpowiada za indeksy, wersje Zod za zawartość rekordów. Przy błędzie limitu miejsca zachowujemy sesję i oferujemy eksport. Plik .museum to walidowany JSON, z limitem wejścia przed parsowaniem.

**Share v0.** Użytkownik zaznacza sale i konkretne dane. Eksporter od zera buduje konfigurację publiczną z osobnym seedem, wybranymi salami i statystykami. Podgląd pokazuje wszystkie inputs, źródła i datę odniesienia. Jeśli metoda ujawnia niezatwierdzone wejście, pomijamy cały wynik. Identyfikatory są przepisywane na publiczne klucze katalogowe. SharePackageSchema odrzuca dodatkowe pola. Adapter sprawdza dozwolone ID i obsługiwaną wersję przed generacją. Link pomija prywatny profil, layout, zdjęcia i odwołania do lokalnych zasobów.

Fragment `#m=0.<generatorVersion>.<base64url>` przenosi bajty UTF-8 JSON → gzip → base64url bez dopełnienia. Nagłówek i pola JSON muszą być zgodne. Proponowany limit aplikacyjny to **8192 znaki całego URL** i **64 KiB rozpakowanego JSON**. Dekoder sprawdza długość przed odkodowaniem i zlicza bajty podczas dekompresji strumieniowej, przerywając po przekroczeniu budżetu. Sprawdza alfabet, strukturę, wersje i limity tablic. Duży pakiet użytkownik zapisuje jako plik po podglądzie dokładnie tej samej projekcji publicznej. Prywatną migawkę eksportuje się osobną akcją. Import rozróżnia publiczny plik po formatVersion. Każdy posiadacz linku może przeczytać dane. Kompresja i base64url nie zapewniają szyfrowania. Fragment przetwarzamy lokalnie.

**Wątki i wydajność.** Etap 1 wykonuje krótki przebieg synchronicznie. Mierzymy koszt obliczeń i przestoje UI. Powtarzalne zadania przekraczające 50 ms na urządzeniu docelowym (np. duży rzut lub import) przenosimy do modułowego Web Workera. Wiadomości przenoszą wersję, ID zlecenia i dane JSON. UI ignoruje spóźniony wynik po edycji. Renderowanie, zdarzenia DOM i Pointer Lock pozostają przy głównym wątku. W MVP profilujemy czas generacji, draw calls, trójkąty i pamięć. Cele do pomiaru to ok. 60 FPS desktop i 30 FPS mobile.

**Presety jakości (E2-14 / ROADMAP #19).** Kontrakt w `src/rendering/quality.ts`:

- `GraphicsQuality` = `low | medium | high | auto` — preferencja w `settingsStore` / imporcie (schema profilu już zna `auto`).
- `Quality` = `low | medium | high` — poziom rozwiązany dla `MuseumScene` (Canvas `dpr`, cienie, pula świateł).
- `resolveQuality(preference, { touch })`: Auto → **Low** na touch, **Medium** na desktop; bez benchmarku. Detekcja jak `detectInputMode`: wyłącznie `(pointer: coarse)` (laptop z panelem + myszą → medium).
- `QUALITY_PRESETS[level]`: `dpr`, `antialias`, `shadows`, `shadowMapSize`, `maxLights` (= `spotLights` dla SceneLighting/World), `maxInstances` (próg InstancedMesh; Low 1000, Medium/High 2000). Ultra poza MVP.
- App (`MuseumView`) rozwiązuje Auto przed przekazaniem do sceny; World czyta te same pola presetu — bez osobnego API świateł.
- **Contact shadows (E3-09, audyt §6 A):** `ContactShadows` — osobny komponent, 1× `InstancedMesh` elips pod rzeźbą / cokół Hero / cokołami floor. Low: Hero+rzeźba+≤4 najbliższych (8 m), N≤12; Med N≤28; High N≤40. Bez shadow maps z lamp; SSAO (wariant B) nie w MVP (brak EffectComposer). Czysta logika: `contact-shadows.ts`.

## 8. Wejście do E0-06

Poniższe pięć pakietów ma rozłączne pliki zapisu. Na czas slice’a Orchestrator może powierzyć pakiet 5+9 jednemu wykonawcy. Każdy importuje typy z core. Jedynie właściciel modułu dodaje swój eksport. QA rozszerza e2e po połączeniu modułów.

| Pakiet / rola | Pliki i wejście → wynik | Kryterium odbioru |
|---|---|---|
| S1 · statystyki / 8 | statistics/; ProfileInput → LifeStatistics | §9 kawa ≈5114, przerwy, zmiany intensywności, koniec aktywności, brak i zero, opis założeń i nakładania. |
| S2 · rzut / 4 | museum/{generator,layout}/; makeConfig + generateLayout + validateLayout | Identyczne JSON dla tego samego wejścia, różne profile wpływają na wynik. Cztery połączone sale, poprawne gniazda, BFS, testy dla wielu seedów i wymuszony fallback. Korzysta z czystych katalogów S3/S4. |
| S3 · instalacje / 7 | museum/exhibits/{definitions,views}/; Statistic → wymagane miejsce, Exhibit → widok | Trzy typy, instancjonowanie, etykieta „1 model = N”, metoda i jednostka na tabliczce. Test zgodności typów i rozmiarów. |
| S4 · świat i ruch / 5+9 | museum/{architecture,rooms,materials,lighting,navigation,physics}/, rendering/, controls/desktop/, camera/; layout + wejście → scena i pozycja | Wczesny eksport katalogu modułów dla S2. Przejście przez drzwi, ślizg, sprint, kolizja z eksponatem i granicą mapy, powrót do atrium. Testy ruchu bez WebGL. |
| S5 · przebieg / 10 | app/, components/, onboarding/, localization/; odpowiedzi → S1 → S2 → S4 | Landing → pomijalny Quick → atrium → panel. Stan sesji w pamięci, zgodne klucze słowników i powrót do edycji. |

Punkty importu etapu 1 względem src/:

| Eksport | Konsument |
|---|---|
| `statistics/index.ts → calculateStatistics` | Onboarding po zatwierdzeniu odpowiedzi |
| `museum/generator/index.ts → makeConfig, generateLayout` | App po obliczeniu statystyk |
| `museum/layout/index.ts → validateLayout` | Generator oraz adapter importu |
| `museum/architecture/index.ts → moduleTemplates`, `museum/exhibits/definitions/index.ts → exhibitDefinitions` | Generator przed przydzieleniem modułów |
| `museum/exhibits/views/index.ts → exhibitViews`, `museum/physics/index.ts → movePlayer` | Scena i kontroler kamery |
| `rendering/MuseumScene.tsx → MuseumScene` | App przekazuje layout i opcjonalne `onInspect(exhibitId: string)` do otwarcia panelu |

Najpierw S3/S4 wydają czyste katalogi i punkty importu, równolegle S1 dostarcza obliczenia. S2 może do tego czasu testować algorytm na lokalnych danych testowych zgodnych z kontraktem. S5 składa rzeczywiste eksporty po integracji. QA/16 sprawdza przejście przez trzy sale, zmianę położenia kamery i otwarcie panelu. 17 robi niezależne review, 0 integruje.

## 9. Zweryfikowany zestaw npm

Sprawdzenie z 3 grudnia 2026 obejmuje `npm view <pakiet>@latest version peerDependencies engines --json`, instalację z `--strict-peer-deps` i czyste `npm ci`. Node 24.14.0, npm 11.9.0. Bezpośrednie zależności mają dokładne wersje w manifeście. Lockfile zawiera drzewo przechodnie.

| Obszar | Wybrane wersje | Uzasadnienie |
|---|---|---|
| Scena | react i react-dom 19.3.1, @react-three/fiber 9.8.2, three 0.187.0 | R3F wymaga React/ReactDOM ≥19 i <19.4 oraz Three ≥0.156. Test Chromium inicjalizuje rzeczywisty kontekst WebGL 2. |
| Kompilacja | vite 8.4.1, @vitejs/plugin-react 6.3.1, typescript 6.0.3 | Wtyczka obsługuje Vite 8. Najnowszy TS 7.0.2 wykracza poza obsługę parsera ESLint (<6.1). |
| Style i dane | tailwindcss i @tailwindcss/vite 4.3.5, zod 4.6.7 | Adapter Tailwind obsługuje Vite 8. Zod jednocześnie waliduje i wyprowadza typy TS. |
| Kontrola jakości | eslint 10.16.0, @eslint/js 10.0.1, typescript-eslint 8.74.0, vitest 5.1.2, @playwright/test 1.65.2 | ESLint 10 jest w zakresie parsera TS. Vitest obsługuje Vite 8 i Node 24. Playwright zarządza wersją Chromium. |
| Typy | @types/node 24.19.4, @types/react 19.3.3, @types/react-dom 19.3.0, @types/three 0.187.0 | Zgodne linie typów dla narzędzi i sceny. |
| Sprawdzone do późniejszego użycia | @react-three/drei 10.7.9, zustand 5.1.0, dexie 4.4.7, @testing-library/react 16.3.3 | Drei akceptuje Fiber 9/React 19/Three ≥0.159. Zustand wspiera React ≥18, Dexie zapewni IndexedDB w MVP. RTL wspiera React 19 i wymaga @testing-library/dom ^10. Dodanie bezpośredniej zależności nastąpi przy pierwszym użyciu. Zgodność tych czterech oceniono z metadanych. |

Smoke sprawdza zwykły start aplikacji, widoczny canvas, aktywny program WebGL i brak błędów konsoli oraz wyjątków strony. Wydajność docelowych instalacji, fizyczne urządzenia i pozostałe przeglądarki wymagają osobnych testów produktu.

