# Specyfikacja wizualna sal i instalacji MVP — Museum of You (E2-06)

Wersja: 1.0 (Etap 2 / MVP, priorytet D-022)  
Źródła prawdy: `docs/PRODUCT.md` (§15–§19, §27–§31, §35, §46), `docs/ROADMAP.md` (Etap 2), `docs/DECISIONS.md` (D-005, D-008, D-017, D-018, D-020, D-022), `docs/design/art-direction-modern-gallery.md`, `docs/design/design-system.md`, `src/museum/architecture/templates.ts`, `src/museum/exhibits/definitions/*`, `src/statistics/*`.

Dokument przekłada wymagania produktu na konkretne parametry przestrzenne, geometryczne, świetlne, danowe i wydajnościowe dla 6 sal MVP oraz wszystkich 17 typów eksponatów, bez zewnętrznych modeli (100% geometria proceduralna Three.js).

---

## 1. Konwencje przestrzenne, materiały i budżet globalny

### 1.1 Układ współrzędnych i gabaryty architektoniczne

Zgodnie z `src/museum/architecture/geometry.ts` i `docs/handoff/E1-03.md`:
- **Jednostka:** `1.00 = 1.00 m`; `Y` w górę (podłoga `Y = 0.00 m`), północ `−Z`, wschód `+X`.
- **Grubość ścian:** `0.30 m` (oś ściany na obrysie modułu → wnętrze sali pomniejszone o `0.15 m` z każdej strony: np. `12 × 14 m` daje wnętrze `11.70 × 13.70 m`, `16 × 24 m` daje `15.70 × 23.70 m`, `24 × 24 m` daje `23.70 × 23.70 m`).
- **Portale przejściowe:** `3.20 m` szerokości × `3.20 m` wysokości (gniazdo `SOCKET_WIDTH = 4.00 m`). Nadproże nad portalem od `3.20 m` do `height` wyższego modułu (`4.20 m` lub `8.00 m`).
- **Strefa podejścia do drzwi (`doorApproachZones`):** `4.40 m` szerokości × `3.00 m` głębokości wewnątrz sali przed każdym portalem — całkowicie wolna od eksponatów podłogowych i ściennych.
- **Ergonomia FPP:** wysokość oczu kamery `1.65 m`, promień kolizji gracza `0.45 m`, minimalna szerokość przejścia `2.20 m` (`MIN_PASSAGE`).
- **Moduły dostępne w MVP (`src/museum/architecture/templates.ts`):**
  - `atrium-grand`: `24 × 24 m`, `h = 8.0 m` (`atrium`)
  - `gallery-small`: `8 × 8 m`, `h = 4.2 m` (`time`, `habits`, `digital`, `future`)
  - `gallery-standard`: `12 × 14 m`, `h = 4.2 m` (`time`, `habits`, `digital`, `future`)
  - `gallery-large`: `16 × 18 m`, `h = 4.2 m` (`time`, `habits`, `digital`)
  - `hall-monumental`: `16 × 24 m`, `h = 8.0 m` (`scale`)
  - `connector-straight` (`6 × 8 m`, `h = 4.2 m`) i `connector-corner` (`6 × 6 m`, `h = 4.2 m`) — łączniki między salami (puste architektonicznie poza oświetleniem sufitowym i cokołem przypodłogowym `0.12 m`).

### 1.2 Wspólna paleta PBR Modern Gallery (`MeshStandardMaterial`)

Wszelkie materiały eksponatów i sal pochodzą z palety z `art-direction-modern-gallery.md`:

| ID materiału | Zastosowanie | Hex | Roughness | Metalness | Uwagi |
|---|---|---|---|---|---|
| `gallery-wall` | Ściany wewnętrzne | `#EDEBE6` | `0.90` | `0.00` | Ciepła złamana biel |
| `concrete-floor` | Podłogi sal | `#CFCBC4` | `0.82` | `0.02` | Matowy beton |
| `concrete-accent` | Ściany konstrukcyjne Atrium, cokoły | `#B8B3AA` | `0.82` | `0.02` | Akcent architektoniczny |
| `ceiling-plaster` | Sufity poza świetlikami | `#E3E0D9` | `0.95` | `0.00` | Miękkie rozproszenie |
| `oak-wood` | Cokoły, osie, ławki, ramy, wykresy | `#B08B5E` | `0.62` | `0.00` | Ocieplenie przestrzeni |
| `dark-steel` | Ramy portali, obudowy, konstrukcje | `#242422` | `0.45` | `0.65` | Wyraźne krawędzie |
| `satin-brass` | Pierścienie, detale, tabliczki | `#A8844A` | `0.32` | `0.85` | Oszczędny akcent premium |
| `arch-glass` | Gabloty, przegrody, świetliki | `#E8F0F2` | `0.08` | `0.05` | `transparent`, `opacity: 0.24`, `depthWrite: false` |
| `plinth-dark` / `plinth-light` | Postumenty | `#2A2927` / `#E2DFD7` | `0.70` | `0.05` | Dobór pod kontrast obiektu |
| `ceramic-cream` | Filiżanki kawy, bryły obiektów | `#F2EFE9` | `0.38` | `0.00` | Spokojna ceramika |
| `tea-amber` | Czarki/filiżanki herbaty | `#6E5A3E` | `0.42` | `0.00` | Ciemny bursztyn/glina |
| `water-glass` | Szklanki wody | `#9AC2D6` | `0.10` | `0.05` | `opacity: 0.55`, `transparent` |
| `screen-slate` | Panele ekranów Sali Cyfrowej | `#1C232B` | `0.30` | `0.25` | Emisyjna ramka `#4A7499` (`0.35`) |

Akcenty semantyczne danych w elementach 3D (wyłącznie dla znaczników pewności/kategorii, bez neonów): `fact` `#1E6B4B`, `calculated` `#1D568A`, `estimate` `#8A5314`.

### 1.3 Budżet wydajności sceny i presety jakości (§46, D-022)

| Parametr | `Low` / Mobile (cel ≥ 30 FPS) | `Medium` (Desktop domyślny) | `High` (Desktop efekt WOW, 60 FPS) |
|---|---|---|---|
| **DPR (Device Pixel Ratio)** | `min(dpr, 1.0)` | `min(dpr, 1.5)` | `min(dpr, 2.0)` |
| **Całkowite draw calls w kadrze** | `≤ 90` | `≤ 160` | `≤ 250` |
| **Całkowite trójkąty w kadrze** | `≤ 120 000` | `≤ 350 000` | `≤ 800 000` |
| **Aktywne światła na bieżącą salę** | `1 HemisphereLight` + max `2 PointLight` (bez cieni) | `1 HemisphereLight` + `1 DirectionalLight` (cienie `1024²`) + max `3 PointLight/SpotLight` | `1 HemisphereLight` + `1 DirectionalLight` (cienie `2048²`) + max `4 SpotLight` (`distance: 8 m`) |
| **Cienie (`shadowMap`)** | Wyłączone | `PCFSoftShadowMap`, 1 źródło dzienne | `PCFSoftShadowMap`, 1 źródło dzienne + miękki świetlik |
| **Stożki świetlne reflektorów** | Półprzezroczysty stożek geometryczny (brak dodatkowego światła) | Opcjonalny | Prawdziwy `SpotLight` + subtelna oprawa |
| **Maks. instancji `InstancedMesh` na ścianę** | `≤ 1 000` (wcześniejsza agregacja) | `≤ 2 000` (wg `scale.ts`) | `≤ 2 000` na ścianę (`≤ 36 600` małych płytek w Ścianie Dni = 1 draw call) |
| **Teksty tabliczek 3D (CanvasTexture)** | `256 × 160 px`, generowane przy wejściu do sali | `512 × 320 px` | `512 × 320 px`, anizotropia `4×` |
| **Ograniczenie ruchu (`reduced-motion`)** | Zawsze obsługiwane: 0 rotacji/pulsowania, skokowy focus kamery | Jak wyżej | Jak wyżej |

**Zasada widoczności sal:** Renderer utrzymuje aktywne oświetlenie dynamiczne i wysokie LOD tylko dla **bieżącej sali oraz sal sąsiednich (przez otwarty portal)**; odległe sale zachowują statyczną geometrię bryły lub wyłączone światła punktowe.

### 1.4 Wspólny komponent tabliczki 3D (nie wliczony do 17 typów)

- **Wariant ścienny (obok instalacji ściennej, `x +0.45 m` od prawej krawędzi lub na wysokości `1.25 m`):** płyta `0.60 × 0.38 × 0.02 m`, podkład `dark-steel` (`#242422`), front `CanvasTexture` (`#F7F6F2`, typografia `Newsreader` tytuł + `JetBrains Mono` wartość i metoda).
- **Wariant pulpitowy (przed eksponatem podłogowym, `0.65 m` przed obrysem):** słupek `dark-steel` (`0.06 × 0.06 × 1.05 m`) + pochylona pod kątem `35°` tabliczka `0.60 × 0.38 × 0.02 m` na wysokości `1.15 m`.
- **Treść:** (1) Tytuł eksponatu, (2) Wartość + jednostka (`tabular-nums`), (3) Badge `FACT` / `CALCULATED` / `ESTIMATE`, (4) Wzór/legenda skali (`1 model = N`), (5) Wskazówka `[E] Details` / `[E] Szczegóły`.

---

## 2. Specyfikacja 6 sal MVP i rzuty architektoniczne

### 2.1 Atrium (`atrium`, moduł `atrium-grand` `24 × 24 m`, `h = 8.0 m`)

**Rola:** Monumentalny hol wejściowy i węzeł komunikacyjny łączący wszystkie galerie (§15).

#### Rzut ASCII (wnętrze `23.7 × 23.7 m`, wejście od południa S)

```text
                N (Portal 3.2m -> Główna sala, np. Scale / Czas)
          +--------------------[  3.2m  ]--------------------+
          |  [Znak: Nazwa]        ^                          |
          |  [Mapa ścienna]       | 3.0m doorApproach        |
          |  2.6×1.8m             v                          |
          |                                                  |
          |                                                  |
     W    |     +-----+                        +-----+       |   E
  [3.2m]  |     |Top  |     +------------+     |Top  |       | [3.2m]
  Portal  |     |Stat |     |  RZEŹBA    |     |Stat |       | Portal
  (Sala   |     |  1  |     |  ATRIUM    |     |  2  |       | (Sala
  Czasu/  |     +-----+     |  3.6×3.6m  |     +-----+       | Cyfr./
  Nawyk.) |                 |  (postum.) |                   | Przyszł.)
          |                 +------------+                   |
          |                                                  |
          |     [Ławka dębowa]          [Ławka dębowa]       |
          |       2.2×0.6m                2.2×0.6m           |
          |                       ^                          |
          |                       | Spawn (6m od środka)     |
          |                       o  patrzy na N (yaw=π)     |
          +--------------------[  3.2m  ]--------------------+
                S (4. lub 5. sala albo ściana powitalna z tytułem)
```

*(Uwaga do układu generatora `src/museum/generator/plan.ts`: `spawn` znajduje się `6.0 m` od środka Atrium po stronie wejściowej `entranceSide`; gdy jest ≤ 3 innych sal, strona wejściowa jest wolna — tam wisi duży napis powitalny z nazwą muzeum i datą. Gdy jest 5 sal MVP, 4. i 5. sala podpinają się pod wolne gniazdo S Atrium lub gniazda boczne wyjść z galerii. Odległość między postumentem `3.6 × 3.6 m` a dowolną ścianą wynosi `10.05 m`, a między postumentem a bocznymi tablicami Top Statystyk `≥ 3.2 m > 2.2 m`.)*

#### Elementy stałe Atrium (§15)
- **(a) Z wejścia i z bliska:** Po wejściu na `spawn` (`6 m` od środka) zwiedzający patrzy w górę na `8.0 m` świetlik dachowy oraz rzeźbę centralną ustawioną w osi wejścia. Na nadprożach nad każdym portalem wiszą architektoniczne drogowskazy z nazwą prowadzącej sali i strzałką. Po lewej od głównego przejścia wisi ścienna mapa muzeum (`2.6 × 1.8 m`), po prawej lub po bokach — 2–3 tablice Top Statystyk i osobisty symbol muzeum.
- **(b) Geometria i materiały:**
  - Świetlik dachowy: ramy `dark-steel` (`4 × 4` kratownica z belek `0.15 × 0.35 m`) + płyta `arch-glass` z panelem emisyjnym `#FFFDF7` (`emissiveIntensity: 0.85`).
  - Nazwa muzeum, data utworzenia (`asOf`) i symbol: na ścianie lub nadprożu wejściowym (albo na czole postumentu po stronie spawnu, wysokość `1.4 m`), `CanvasTexture` na płycie `dark-steel` (`3.2 × 0.9 × 0.04 m`) + geometryczny **symbol muzeum** (3 nakładające się prymitywy z `satin-brass`: okrąg/pierścień + ramka + wycinek deterministycznie z `seed` i pierwszych 3 zainteresowań).
  - Mapa ścienna (`2.60 × 1.80 × 0.06 m`, środek na `Y = 1.65 m`): rama `oak-wood`, tafla `CanvasTexture` wyrenderowana z `MuseumLayout.map` + znacznik `You are here`.
  - Drogowskazy nad portalami: belka `dark-steel` (`3.20 × 0.32 × 0.06 m`) na `Y = 3.55 m` bezpośrednio nad każdym portalem `3.20 m` z napisem sali w `Newsreader` (np. `← Hall of Time` / `↑ The Scale Room`).
  - Dwie ławki galeryjne (`2.20 × 0.45 × 0.60 m`, `oak-wood` + nogi `dark-steel`, w kolizjach lub wzdłuż osi bocznej poza ciągami `doorApproachZones`).
- **(c) Dane:** `MuseumSnapshot.name`, `profile.asOf`, `seed`, `profile.interests` (symbol i rzeźba), `MuseumLayout.map` (mapa ścienna), top 3 statystyki z `scaleCandidates(stats)` (tablice Top Statystyk).
- **(d) Światło i animacja:** Główne dzienne światło ze świetlika (`DirectionalLight` `5200K` `#FFF8EE`, intensywność `1.1`) + 1 `SpotLight` (`3300K`) na rzeźbę centralną. Powolny obrót pierścienia rzeźby (`0.05 rad/s`), wyłączony przy `reduced-motion`.
- **(e) Budżet:** ≤ 28 draw calls (sama architektura + rzeźba + elementy Atrium), ≤ 18 000 trójkątów.

---

### 2.2 Sala Czasu (`time`, domyślnie `gallery-standard` `12 × 14 m`, `h = 4.2 m`; przy małym profilu `8 × 8 m`, przy pełnym `16 × 18 m`)

**Rola:** Zrozumienie skali przeżytych dni, osi życia, typowego tygodnia `168 h` z nakładaniem oraz rytmu dobowego (§16).

#### Rzut ASCII (`gallery-standard` `12 × 14 m`, wnętrze `11.7 × 13.7 m`, wejście S)

```text
                    N (Ściana tylna: 11.7m)
          +----------------------------------------------+
          |  [6. ŚCIANA DNI (wall-of-days)] 6.5×2.8×0.2m |
          |  (InstancedMesh do 36 600 dni w 1 draw call) |
          |                                              |
          |           strefa przejścia >= 2.2m           |
     W    |                                              |   E
  +-------+  +---------+     +-----------+   +--------+  +-------+
  |9.ZEGARY| |         |     |  5. OŚ    |   |7.TYDZ. |  |9.ZEGAR|
  |AKTYWN. | | 8.KLEP- |     |  ŻYCIA    |   | 168 h  |  |SNU    |
  |3.2×2.2 | | SYDRA   |     |(4-9m×1.2m)|   |2.8×2.4 |  |3.0×2.6|
  |(wall)  | | 1.8×1.8 |     | (floor)   |   |(floor/ |  |(floor)|
  |        | | (floor) |     |           |   | wall)  |  |       |
  +-------+  +---------+     +-----------+   +--------+  +-------+
          |                                              |
          |  przejście >= 2.2m      przejście >= 2.2m    |
          |               ^                              |
          |               | 3.0m doorApproach            |
          +------------[ 3.2m ]--------------------------+
                          S (Wejście z Atrium)
```

*(W układzie `gallery-large` `16 × 18 m` — rekomendowanym przez generator gdy aktywne są wszystkie 5 typów eksponatów tej sali — odległości między Osą Życia na środku, Klepsydrą po lewej i Tygodniem 168 h po prawej wynoszą `≥ 2.5 m`, co gwarantuje płynne obejście każdego obiektu.)*

- **(a) Z wejścia:** Zwiedzający widzi w osi na wprost przechodnią **Oś Życia** (`oak-wood` + mosiężne znaczniki lat), za nią monumentalną **Ścianę Dni** z tysiącami drobnych komórek ułożonych w wiersze lat, po lewej świetlistą **Klepsydrę**, a po prawej **Tydzień 168 h** z równoległymi pasmami aktywności.
- **(d) Światło:** Chłodniejszy odcień dziennego światła (`5200K`) wzdłuż osi + ciepłe `3300K` reflektory nad Klepsydrą i Ścianą Dni.
- **(e) Budżet:** ≤ 45 draw calls (Ściana Dni = 1 `InstancedMesh`), ≤ 65 000 trójkątów.

---

### 2.3 Sala Nawyków (`habits`, domyślnie `gallery-large` `16 × 18 m` lub `gallery-standard` `12 × 14 m`, `h = 4.2 m`)

**Rola:** Namacalny kontrast `1 : N` między pojedynczym codziennym przedmiotem a tysiącami powtórzeń przez lata (§18).

#### Rzut ASCII (`gallery-large` `16 × 18 m`, wnętrze `15.7 × 17.7 m`, wejście S)

```text
                          N (Ściana tylna: 15.7m)
          +------------------------------------------------------+
          |  [1. ŚCIANA KAWY (object-wall)]  np. 9.0×3.0×0.45m   |
          |   o  <-- cokół 0.5×0.5m z 1 filiżanką (0.8m przed)   |
          |          (2.7m clearance od ściany)                  |
          |                                                      |
          |            strefa spaceru >= 2.2m                    |
     W    |                                                      |   E
  +-------+                                                      +-------+
  |1.ŚCIANA|   +------------------+      +-------------------+   |1.ŚCIANA|
  |HERBATY |   | 2. KOLEKCJA/STOS |      | 16. PORÓWNANIE    |   |STRON / |
  |lub WODY|   |  (object-stack)  |      |   SKALI FIZYCZNEJ |   |KROKÓW  |
  |(wall)  |   |   2.4 × 2.4 m    |      |  (tor na podłodze |   |(wall)  |
  |        |   |   (np. książki)  |      |   + referencja)   |   |        |
  +-------+    +------------------+      +-------------------+   +-------+
          |                                                      |
          |                    ^                                 |
          |                    | 3.0m doorApproach               |
          +-----------------[ 3.2m ]-----------------------------+
                               S (Wejście)
```

- **(a) Z wejścia:** Na tylnej ścianie dominuje szeroka siatka głównego nawyku (np. 5 114 filiżanek kawy lub 1 000 modeli oznaczonych jako `1 = 10`). Na wprost jej środka stoi niski ciemny cokół z **jedną pojedynczą filiżanką** — oko natychmiast łapie kontrast `1` do `5 114`. Na środku sali: przestrzenny stos (np. stos przeczytanych stron/książek lub wód) oraz tor porównania skali fizycznej.
- **(d) Światło:** Silne akcenty `3300K` na pojedynczy cokół z przodu (wyraźne wyróżnienie 1 obiektu) i równomierne oświetlenie całej ściany `object-wall`.
- **(e) Budżet:** ≤ 55 draw calls (każda ściana `object-wall` max 2 draw calls: półki + `InstancedMesh` przedmiotów), ≤ 140 000 trójkątów (przy zoptymalizowanej geometrii filiżanki ~48–96 trójkątów/instancję).

---

### 2.4 Sala Cyfrowa (`digital`, `gallery-standard` `12 × 14 m` lub `gallery-large` `16 × 18 m`, `h = 4.2 m`)

**Rola:** Fizyczna materializacja czasu ekranowego, muzyki, mediów i urządzeń (§19), w spokojnej estetyce Modern Gallery (bez kiczowatych neonów).

#### Rzut ASCII (`gallery-standard` `12 × 14 m`, wnętrze `11.7 × 13.7 m`, wejście S)

```text
                       N (Ściana tylna: 11.7m)
          +----------------------------------------------+
          |   [10. ŚCIANA EKRANÓW (screen-wall)]         |
          |       7.5 × 3.2 × 0.35 m (siatka ekranów)    |
          |                                              |
     W    |                                              |   E
  +-------+  +--------------+        +----------------+  +-------+
  |12.SALA|  | 11. KORYTARZ |        | 3. MONUMENTALNY|  |13.WY- |
  |KINOWA/|  |   GODZIN     |        |   LICZNIK      |  |KRES   |
  |EKRAN  |  | (hour-corr.) |        | (screen/music) |  |3D     |
  |4.0×2.6|  |  2.6 × 5.5 m |        |  3.0 × 0.8 m   |  |3.2×2.2|
  |(wall) |  |  (floor)     |        |  (floor)       |  |(floor)|
  +-------+  +--------------+        +----------------+  +-------+
          |                                              |
          |               ^                              |
          |               | 3.0m doorApproach            |
          +------------[ 3.2m ]--------------------------+
                          S (Wejście)
```

- **(a) Z wejścia:** Najciemniejsza optycznie, ale nadal czysto architektoniczna galeria (grafitowe płyty ekranów `#1C232B` na tle jasnych ścian `#EDEBE6`). Zwiedzający widzi z progu rytmiczną **Ścianę Ekranów**, przez którą przebiega lub obok której stoi przechodni **Korytarz Godzin** (bramki czasu), a po bokach **Monumentalny Licznik** oraz **Salę Kinową**.
- **(d) Światło:** Lekko obniżone światło ogólne (`HemisphereLight` tej sali w trybie lokalnym przyciemnione o ~20%, `intensity: 0.45`), mocniejsze ciepłe reflektory na tabliczki i subtelne stalowo-błękitne podświetlenie krawędzi ekranów (`#4A7499`, `emissiveIntensity: 0.35`, zero agresywnego bloomu).
- **(e) Budżet:** ≤ 45 draw calls, ≤ 70 000 trójkątów.

---

### 2.5 Sala Przyszłości (`future`, `gallery-standard` `12 × 14 m` lub `gallery-small` `8 × 8 m`, `h = 4.2 m`)

**Rola:** Interaktywna wizualizacja scenariuszy matematycznych dla horyzontów `1 / 5 / 10 / 20 / 50` lat przy stałym lub zmienionym tempie (§27).

#### Rzut ASCII (`gallery-standard` `12 × 14 m`, wnętrze `11.7 × 13.7 m`, wejście S)

```text
                       N (Ściana tylna: 11.7m)
          +----------------------------------------------+
          |  [ETYKIETA ŚCIENNA: SCENARIUSZ MATEMATYCZNY] |
          |       "Mathematical scenario — not a forecast"|
          |                                              |
          |  +----------------------------------------+  |
          |  | 14. INSTALACJA SCENARIUSZA PRZYSZŁOŚCI |  |
          |  |   5 kolumn / stosów: 1y · 5y · 10y ·   |  |
          |  |   20y · 50y (stały obrys 7.0 × 2.4 m)  |  |
          |  +----------------------------------------+  |
          |                                              |
          |         strefa widoku i interakcji >= 2.4m   |
          |                                              |
          |           +-------------------------+        |
          |           | 17. KIOSK / KONSOLA     |        |
          |           |  WYBORU HORYZONTU I     |        |
          |           |  SUWAKA STAWKI (1.8×0.9)|        |
          |           +-------------------------+        |
          |                       ^                      |
          +--------------------[ 3.2m ]------------------+
                                  S (Wejście)
```

#### Mechanika Sali Przyszłości (suwak + płynna zmiana + etykieta)
- **Wybór horyzontu i aktywności:** Z konsoli przed instalacją (`E` lub kliknięcie w panelu kontekstowym) użytkownik przełącza horyzont z `FUTURE_HORIZONS = [1, 5, 10, 20, 50]` lat, wybiera aktywność (np. czytanie stron, kawa, ekran, ruch) oraz przesuwa **suwak stawki dziennej** (`ratePerDay`: `0` do `3 × rate.current`).
- **Płynny wzrost / spadek bez rozwalania kolizji:**
  - Obrys podłogowy instalacji (`7.00 × 2.40 m`) jest **stały** i mieści wszystkie 5 kolumn horyzontów (`1y, 5y, 10y, 20y, 50y`), więc ruch suwaka nigdy nie zmienia siatki kolizji ani pozycji kamery.
  - Każda kolumna to kompozyt: (a) **rdzeń bazowy** w kolorze `oak-wood` / `concrete-accent` pokazujący wartość przy **obecnej stawce (`rate.current`)** oraz (b) **dynamiczna bryła scenariusza** (`arch-glass` / `satin-brass` gdy suwak > current, lub cofnięta półprzezroczysta „obwiednia cienia” gdy suwak < current), której skala `Y` (`0.15 m – 3.40 m`) jest wyliczana z `futureScenario(stats, activity, years, ratePerDay)` (skala logarytmiczna lub proporcjonalna z capem `3.40 m`, żeby zmieścić się pod sufitem `4.20 m`).
  - W `useFrame`: docelowa wysokość `targetH` jest interpolowana wykładniczo `currentH += (targetH - currentH) * (1 - exp(-8 * dt))` (czas ustalenia ~`0.45 s`). Wyłączone przy `reduced-motion` (zmiana natychmiastowa). Zero przebudowy geometrii (`BufferGeometry`), aktualizowany wyłącznie `mesh.scale.y` i `mesh.position.y`.
- **Obowiązkowa etykieta „scenariusz matematyczny”:**
  - Fizycznie w 3D nad instalacją (`Y = 3.65 m`, pas `5.60 × 0.42 m`, `dark-steel` z jasnym napisem `#F7F6F2` + badge `#8A5314` `ESTIMATE`) widnieje stały napis: **`MATHEMATICAL SCENARIO — NOT A FORECAST`** / **`SCENARIUSZ MATEMATYCZNY — NIE PROGNOZA`**.
  - Ta sama etykieta powtórzona na tabliczce pulpitu oraz przypięta jako stały nagłówek w panelu suwaka UI.
- **Budżet:** ≤ 26 draw calls, ≤ 22 000 trójkątów.

---

### 2.6 The Scale Room (`scale`, moduł `hall-monumental` `16 × 24 m`, `h = 8.0 m`)

**Rola:** Wizytówka produktu (§28, D-022) — pojedynczy wybrany nawyk wypełnia całą monumentalną halę o wysokości `8.0 m`, pozwalając poczuć kontrast między `1` obiektem na wyciągnięcie ręki a tysiącami/milionami jednostek, z automatyczną choreografią kamery gotową pod krótkie wideo (`9:16` / `16:9`).

#### Rzut ASCII (`hall-monumental` `16 × 24 m`, wnętrze `15.7 × 23.7 m`, wejście S)

```text
                      N (Ściana monumentalna: 15.7m, h=8.0m)
          +------------------------------------------------------+
          |  +------------------------------------------------+  |
          |  |                                                |  |
          |  |  [15. GŁÓWNA INSTALACJA SCALE ROOM]            |  |
          |  |     Matryca 3D / wieże / ściana monumentalna   |  |
          |  |     Obszar: 12.0 m szer. × 6.8 m wys. × 4.0 m  |  |
          |  |     (strefa zamknięta kolizją: z = 1.0..5.2 m) |  |
          |  +------------------------------------------------+  |
          |                                                      |
          |     --- strefa bezpieczeństwa 2.5 m ---              |
          |                                                      |
          |              +------------------------+              |
          |              | 16. PAS SKALI (podłoga)|              |
          |              |  0m ... 5m ... 10m     |              |
          |              |  + linia porównawcza   |              |
          |              +------------------------+              |
          |                                                      |
          |                    [o]  <-- COKÓŁ HERO (1:1)         |
          |                   0.8×0.8×1.0m (z = 14.5 m)          |
          |                  (1 pojedynczy obiekt)               |
          |                                                      |
          |    [17. KIOSK WYBORU NAWYKU]                         |
          |      (po lewej przy wejściu, 1.4×0.8m)               |
          |                            ^                         |
          |                            | 3.0m doorApproach       |
          +------------------------[ 3.2m ]----------------------+
                                  S (Wejście z Atrium)
```

#### Wybór nawyku i dynamiczna przemiana sali
1. **Źródło danych:** `scaleCandidates(stats)` (`src/statistics/scale-candidates.ts`) dostarcza posortowaną listę kandydatów (np. `coffee`, `steps`, `reading-pages`, `music`, `screen`, `tea`, `water`) z obliczonym `scaleStory(statistic, objectSize)`. Domyślnie aktywny jest pierwszy kandydat z listy.
2. **Przełączanie nawyku:** Gracz podchodzi do kiosku przy wejściu (`[E]`) lub wybiera nawyk z paska szybkiego wyboru po wejściu do The Scale Room.
3. **Przemiana sali (0.9 s lub natychmiast przy `reduced-motion`):**
   - Strefa tylnej instalacji (`12.0 × 6.8 × 4.0 m`) i strefa cokołu Hero (`0.8 × 0.8 × 1.0 m` ustawionego `9.5 m` przed instalacją) **mają stałe AABB kolizji**, dzięki czemu gracz nigdy nie utknie w nowej geometrii podczas przemiany.
   - Stare instancje opadają/wygasają (`scale: 1 → 0`, `250 ms`), po czym nowa instalacja rozbudowuje się falami rzędów od dołu do góry (`650 ms`, `easeOutCubic`), a na cokołowym postumencie pojawia się pojedynczy model wybrany dla danej aktywności (filiżanka, strona/książka, stopa/znacznik kroku, sześcian godziny).
   - Na świetliku sufitowym i pasie skali na podłodze aktualizuje się skala porównawcza z `scaleStory` (np. długość rzędu w metrach/kilometrach zestawiona z długością boiska `100 m` wg IFAB albo wysokością Statuy Wolności `92.99 m` wg NPS).

#### Choreografia kamery: „Od jednej filiżanki do całej instalacji” (gotowa pod `9:16` i `16:9`)

Tryb uruchamiany przyciskiem **`Play Scale Reveal`** / **`Odtwórz skalę`** (lub z trybu Foto `F` w proporcjach `9:16` do rolek/Shorts). Całkowity czas: **`9.50 s`**.  
Współrzędne podane lokalnie względem środka cokołu Hero `(0, 0, 0)` (instalacja główna stoi `9.5 m` na północ w `Z = -9.5 m`, jej środek wisi na `Y = 3.4 m`):

| Krok | Czas `[s]` | Pozycja kamery `[x, y, z]` | Punkt `lookAt` `[x, y, z]` | `FOV` | Easing | Opis ujęcia i efekt |
|---|---|---|---|---|---|---|
| **1. Detal 1:1** | `0.00 → 1.80` | `[0.00, 1.18, 0.42]` → `[0.12, 1.16, 0.48]` | `[0.00, 1.05, 0.00]` (środek filiżanki na cokole `h=1.0 m`) | `36°` | `cubic-bezier(0.25, 0.1, 0.25, 1.0)` | Makro na pojedynczą filiżankę/obiekt. Płytki kąt z lekkim przesunięciem w prawo. W tle celowo nieostra/rozległa ściana za mgłą głębi przestrzeni. |
| **2. Wyjście za obiekt** | `1.80 → 4.20` | `[0.12, 1.16, 0.48]` → `[0.00, 1.65, 2.20]` | `[0.00, 1.05, 0.00]` → `[0.00, 2.40, -9.50]` | `36° → 48°` | `cubic-bezier(0.42, 0.0, 0.20, 1.0)` | Kamera cofa się i podnosi nad cokół do naturalnej wysokości oczu (`1.65 m`), przenosząc wzrok z małej filiżanki dokładnie ponad nią na ogromną ścianę/matrycę w tle. |
| **3. Odjazd w głąb hali** | `4.20 → 7.60` | `[0.00, 1.65, 2.20]` → `[0.00, 3.30, 7.20]` | `[0.00, 2.40, -9.50]` → `[0.00, 3.20, -9.50]` | `48° → 64°` (dla `9:16`: `54° → 72°`) | `cubic-bezier(0.16, 1.0, 0.30, 1.0)` | Główny efekt „WOW”: powolne oddalanie i wznoszenie pod świetlik `8.0 m`, poszerzanie `FOV`. Cokół 1:1 staje się maleńkim punktem na pierwszym planie, a za nim otwiera się cała `12 × 6.8 m` instalacja z tysiącami instancji i pasem skali na podłodze. |
| **4. Finałowe zawieszenie** | `7.60 → 9.50` | `[0.00, 3.30, 7.20]` → `[0.35, 3.40, 7.40]` | `[0.00, 3.20, -9.50]` | `64°` (lub `72°`) | `easeOutQuad` | Niemal nieruchomy, architektoniczny kadr końcowy z lekkim paralaksowym dryfem. Na dole ekranu (w kadrze/HUD) czysta liczba i legenda: np. `5,114 coffee cups · 1 model = 10 cups`. |

**Adaptacja do proporcji `9:16` (pion):** Dla pionowego kadru pionowy kąt widzenia jest szerszy w pionie, ale węższy w poziomie — dlatego w kroku 3 `FOV` rośnie do `72°` (zamiast `64°`), a kamera zatrzymuje się na `Z = 7.80 m` (o `0.60 m` dalej), tak aby boczne krawędzie `12 m` instalacji mieściły się z `8%` marginesem po bokach, a u góry widać było świetlik `8.0 m`.  
**Wariant `prefers-reduced-motion`:** Kamera nie odtwarza jazdy — kliknięcie przełącza płynnie kryciem (`150 ms` fade lub natychmiastowe cięcie) między ujęciem nr 1 (`Detal 1:1`) a ujęciem nr 4 (`Panorama całej hali`).

---

## 3. Katalog wszystkich 17 typów eksponatów MVP

### Mapa przydziału do sal i kontraktów danych

| # | Typ (`type` w ROADMAP / rejestrze) | Sala docelowa | Funkcja / źródło w `src/statistics/` | Montaż (`mount`) | Domyślny rozmiar `[W, H, D]` m | `clearance` m |
|---|---|---|---|---|---|---|
| 1 | `object-wall` (Ściana przedmiotów) | `habits` | `coffee/tea/water/reading-pages/steps (.total \| .year-total)` | `wall` | `1.6–11.2 × 1.2–3.4 × 0.3–0.75` | `2.70` |
| 2 | `object-stack` (Kolekcja / stos) | `habits` | `reading-pages.total`, `water.total`, `coffee.total` | `floor` | `2.40 × 1.60–3.20 × 2.40` | `2.20` |
| 3 | `monumental-counter` (Monumentalny licznik) | `time`, `digital` | `sleep/work-study/movement/screen/music (.hours \| .year-hours)` | `floor` | `3.00 × 2.40–3.60 × 0.80` | `2.20` |
| 4 | `atrium-sculpture` (Rzeźba atrium) | `atrium` | `life.days`, `typicalWeek`, `seed`, `interests` | `floor` | `3.60 × 2.20–4.80 × 3.60` | `2.20` |
| 5 | `life-timeline` (Oś życia) | `time` | `lifeTimeline(profile)` + `life.days` | `floor` | `4.00–9.00 × 2.40 × 1.20` | `2.20` |
| 6 | `wall-of-days` (Ściana dni) | `time` | `wallOfDays(profile, stats)` | `wall` | `5.00–9.50 × 2.80 × 0.20` | `2.20` |
| 7 | `week-168` (Tydzień 168 jednostek) | `time` | `typicalWeek(profile, stats)` | `floor` | `2.80 × 2.20 × 2.40` | `2.20` |
| 8 | `hourglass` (Klepsydra) | `time` | `hourglass(profile, stats)` | `floor` | `1.80 × 3.20 × 1.80` | `2.20` |
| 9 | `activity-clocks` (Zegary aktywności) | `time` | `activityClocks(stats)` | `wall` | `3.20 × 2.20 × 0.25` | `2.20` |
| 10 | `screen-wall` (Ściana ekranów) | `digital` | `screen.hours \| screen.year-hours \| screen.rate` | `wall` | `4.80–8.00 × 3.00 × 0.35` | `2.20` |
| 11 | `hour-corridor` (Korytarz godzin) | `digital` | `screen.hours \| music.hours` (lub `.year-hours`) | `floor` | `2.60 × 2.80 × 5.50` | `2.20` |
| 12 | `cinema-screen` (Sala kinowa / ekran) | `digital` | `screen.rate`, `music.rate`, `profile.interests` | `wall` | `4.00 × 2.60 × 0.40` | `2.40` |
| 13 | `spatial-chart` (Przestrzenny wykres) | `digital`, `time` | `typicalWeek` / porównanie `.year-hours` aktywności | `floor` | `3.20 × 2.20 × 2.20` | `2.20` |
| 14 | `future-scenario` (Scenariusz przyszłości) | `future` | `futureScenario(stats, activity, years, rate)` | `floor` | `7.00 × 3.40 × 2.40` | `2.40` |
| 15 | `scale-room` (Instalacja Scale Room) | `scale` | `scaleCandidates(stats)` + `scaleStory` | `floor` | `12.00 × 6.80 × 4.00` (+ cokół `0.8×0.8`) | `2.50` |
| 16 | `physical-scale-comparison` (Porównanie skali fizycznej) | `habits`, `scale` | `collectionExtent` + `scaleStory` + `REFERENCES` | `floor` | `4.50–8.00 × 1.40 × 1.60` | `2.20` |
| 17 | `interactive-kiosk` (Interaktywny ekran / kiosk) | `future`, `scale`, `atrium` | Dowolny wybrany `Statistic` + formularz edycji/parametrów | `floor` | `1.40 × 1.55 × 0.80` | `2.20` |

---

### Szczegółowe specyfikacje 17 typów eksponatów

#### 1. Ściana przedmiotów (`object-wall`)
- **(a) Widok:** Z wejścia szeroka, rytmiczna ściana półek galeryjnych wypełniona setkami lub tysiącami drobnych obiektów (np. kremowych filiżanek kawy). Bezpośrednio przed środkiem ściany (odległość `0.50 m` od frontu półek, z przejściem `2.20 m` przed nim) stoi ciemny cokół z **jednym pojedynczym modelem** w skali `1:1` (kontrast 1 : N). Z bliska (`0.8 m`) widać ucho filiżanki / tłoczenie strony, tabliczkę skali oraz wydzieloną prawą zatokę reszty (`REMAINDER_BAY_WIDTH = 1.20 m`).
- **(b) Geometria i PBR:**
  - Stelaż półek: łączone poziome listwy `oak-wood` (`depth = 0.28 m`) + pionowe profile `dark-steel` (`0.04 × 0.04 m`), spakowane do 1 połączonej geometrii (`mergeGeometries`).
  - Prymitywy powtarzalne (`InstancedMesh`):
    - `cup` (kawa): `CylinderGeometry(0.038, 0.028, 0.085, 10)` + pół-torus ucha `TorusGeometry(0.022, 0.006, 6, 8, Math.PI)` (~96 trójkątów), materiał `ceramic-cream`.
    - `teacup` (herbata): `CylinderGeometry(0.042, 0.026, 0.070, 10)` + spodek `CylinderGeometry(0.055, 0.045, 0.012, 10)` (~84 trójkąty), materiał `tea-amber`.
    - `glass` (woda): `CylinderGeometry(0.034, 0.028, 0.100, 10)` (~60 trójkątów), materiał `water-glass`.
    - `page` (strony): `BoxGeometry(0.065, 0.092, 0.012)` (12 trójkątów), materiał `#F7F6F2` (`roughness: 0.92`).
    - `step` (kroki): zaokrąglona płytka stopy/kroku — spłaszczony `BoxGeometry(0.055, 0.090, 0.022)` z akcentem `satin-brass` (12 trójkątów).
  - Cokół pojedynczego obiektu (`0.45 × 1.00 × 0.45 m`, `plinth-dark`) + 1 kopia modelu na wysokości `1.05 m`.
  - Draw calls: **3** na całą ścianę (stelaż + `InstancedMesh` główny + ewentualna zatoka reszty/cokół).
- **(c) Dane:** `objectWallDefinition` (`coffee.total`, `tea.total`, `water.total`, `reading-pages.total`, `steps.total` oraz warianty `.year-total`). Skala z `objectWallScale`: `≤ 16` single, `≤ 2000` `1:1`, `≤ 20 000` `1:10`, `≤ 200 000` `1:1000`, wyżej `×10` do limitu `2000` modeli + jawna zatoka `remainder` (`fullModels × unitsPerModel + remainder = count`).
- **(d) Światło i animacja:** `1 SpotLight` (`3300K`) na pojedynczy cokół + światło ogólne ściany. Brak animacji (`animation: 'still'`) — statyczna monumentalność.
- **(e) Budżet:** Desktop: do `2 000` instancji (`≤ 192 000` trójkątów przy kawie, 3 draw calls). Mobile/Low: przy `> 1 000` instancji przełączenie LOD modelu na uproszczony cylinder `6-kątny` (`~24` trójkąty → max `48 000` trójkątów).

#### 2. Kolekcja / stos przedmiotów (`object-stack`)
- **(a) Widok:** Z wejścia przypomina architektoniczną wieżę / stos ułożony na dębowej platformie (`2.40 × 2.40 m`) na środku Sali Nawyków (np. stosy przeczytanych stron ułożone w grube tomy albo stos skrzynek/tacek z naczyniami). Z bliska widać podział na równe warstwy jednostkowe (np. `1 warstwa = 250 stron / 100 porcji`) i pojedynczy wzorcowy przedmiot na boku platformy.
- **(b) Geometria i PBR:** Podstawa `2.40 × 0.25 × 2.40 m` (`oak-wood` + obwódka `dark-steel`). Na niej `InstancedMesh` prostopadłościanów/cylindrów w układzie szachownicowym lub spiralnym (`BoxGeometry` dla ksiąg/ryz papieru `#F2EFE9` + grzbiety `oak-wood` / `concrete-accent`, lub `CylinderGeometry` dla stosów naczyń). Maks. `800` instancji (1–2 draw calls). Wysokość stosu ograniczona do `3.20 m` (poniżej sufitu `4.20 m`).
- **(c) Dane:** Wybrany najwyższy wolumenowo nawyk obok głównej ściany (`reading-pages.total`, `water.total`, `coffee.total`), skala z `defaultUnitsPerModel`.
- **(d) Światło i animacja:** Górny reflektor `3300K` rzucający miękki światłocień na kolejne warstwy stosu; `still` (brak ruchu).
- **(e) Budżet:** 2 draw calls, `≤ 12 000` trójkątów (desktop i mobile identycznie).

#### 3. Monumentalny licznik (`monumental-counter`)
- **(a) Widok:** Z wejścia wygląda jak pionowy, architektoniczny monolit z ciemnej stali i betonu (`3.00 m` szerokości, `2.40–3.60 m` wysokości), na którym czytelnie wyeksponowana jest ogromna liczba godzin (np. `43 830 h` snu) w kroju `JetBrains Mono` oraz rzeźbiarski słupek proporcji w stosunku do roku (`8 766 h`). Z bliska czytelne są podziałki dekad/tysięcy godzin i przeliczenie na lata/dni.
- **(b) Geometria i PBR:** Korpus `BoxGeometry(3.00, height, 0.80)` z `concrete-accent` (`#B8B3AA`), obramowany ramą `dark-steel` (`#242422`, `0.06 m`), zwieńczony pionową szyną z `satin-brass` o wysokości proporcjonalnej do wartości. Płaszczyzna frontowa: wysokokontrastowa `CanvasTexture` (`1024 × 512 px` desktop / `512 × 256 px` mobile) z wyrenderowaną główną liczbą, jednostką, paskiem postępu względem `ref.year-hours` (`8 766 h`) oraz statusem pewności.
- **(c) Dane:** `monumentalCounterDefinition` (`sleep.hours`, `work-study.hours`, `screen.hours`, `music.hours`, `movement.hours` oraz `.year-hours`, `.workday-hours`). Wysokość `clamp(2.4, 3.6, 2.4 + 0.2 * (digits - 3))`.
- **(d) Światło i animacja:** Reflektor z góry (`3300K`). Opcjonalne dyskretne odliczanie ostatniej cyfry lub przesuw wskazówki ułamka roku w `loop` (`0.25 Hz`, nie agresywne), całkowicie zatrzymane przy `reduced-motion`.
- **(e) Budżet:** 3 draw calls, `≤ 400` trójkątów.

#### 4. Rzeźba proceduralna atrium (`atrium-sculpture`)
- **(a) Widok:** Z pozycji `spawn` (`6 m` przed rzeźbą) wita zwiedzającego jako ikoniczny totem muzeum na tle `8 m` hali i dziennego świetlika. Z bliska (`1.5–2.5 m`) widać kompozycję bloków i pierścieni z dębu, betonu i satynowego mosiądzu — każdy segment odpowiada innej sferze życia użytkownika.
- **(b) Geometria i PBR:**
  - Okrągły postument o średnicy `3.60 m` i wysokości `0.35 m` (`CylinderGeometry(1.80, 1.85, 0.35, 32)` z `concrete-accent` + górny pierścień `TorusGeometry(1.78, 0.03, 8, 48)` z `satin-brass`). W kolizjach zgodnie z `docs/handoff/E1-03.md` kwadrat `3.60 × 3.60 m`.
  - Trzon centralny: `4` do `8` nałożonych na siebie modułów (`BoxGeometry` o ściętych proporcjach / `CylinderGeometry(rTop, rBot, hSeg, 6)`), naprzemiennie z `oak-wood` i `concrete-floor`, rozdzielonych `2–3` obracającymi się pierścieniami `satin-brass` (`TorusGeometry(r, 0.035, 10, 48)`).
  - Zwieńczenie na szczycie (`Y = 2.2–4.8 m`): geometryczny symbol muzeum (ośmiościan / przeplecione ramki z `satin-brass`).
- **(c) Dane:**
  - Wysokość całkowita (`2.20–4.80 m`) i liczba warstw (`4–8`): z `life.days / 365.25` (brak wieku → `2.60 m`, `4` warstwy).
  - Promienie/szerokości poszczególnych warstw (`0.45–1.15 m`): proporcjonalne do udziału głównych kategorii z `typicalWeek(profile, stats)` (`sleep`, `work-study`, `screen`, `movement`, `music`).
  - Kąt skrętu warstw (`±12°`..`±45°`) i układ pierścieni mosiężnych: deterministycznie z `seed` oraz liczby/zestawu `profile.interests`.
- **(d) Światło i animacja:** Główny `DirectionalLight` ze świetlika (`5200K`) + `1 SpotLight` (`3300K`) z boku dla refleksów na mosiądzu. Powolny, ciągły obrót 2 pierścieni mosiężnych (`+0.05 rad/s` i `-0.03 rad/s`), wyłączony przy `reduced-motion`.
- **(e) Budżet:** 4 draw calls (postument + bloki dąb + bloki beton + mosiądz), `≤ 4 500` trójkątów (desktop) / `≤ 2 000` (mobile).

#### 5. Oś życia (`life-timeline`)
- **(a) Widok:** Pozioma, dębowa kładka/galeria o długości `4.0–9.0 m` (`lifeTimelineDefinition`), wzdłuż której zwiedzający idzie rok po roku swojego życia. Z wejścia wygląda jak architektoniczny stół chronologiczny z pionowymi znacznikami lat i mosiężnymi szpilkami aktywności. Z bliska na każdym przedziale `[od, do)` widać kolorowe pasy nawyków (np. kiedy rozpoczęto picie kawy, kiedy okres pracy/nauki, przerwy).
- **(b) Geometria i PBR:**
  - Główny korpus stołu-osi: `BoxGeometry(length, 0.90, 1.20)` (`oak-wood` blat na nogach `dark-steel`), z wysuniętą nad nim szyną chronologiczną na wysokości `2.10–2.40 m` (`size = [length, 2.40, 1.20]`).
  - `InstancedMesh` słupków lat (co `1` rok życia, płytki `0.02 × 0.14 × 1.16 m`, `concrete-accent`, co 5 lat `satin-brass` z numerem wieku na `CanvasTexture`).
  - Pasy aktywności z `lifeTimeline(profile)`: równoległe listwy (`BoxGeometry` w `InstancedMesh` lub `mergeGeometries`) o grubości `0.04 m` na blacie osi, kodowane subtelnymi materiałami (kawa `#6E5A3E`, nauka/praca `#1D568A`, ruch `#1E6B4B`, ekran `#4A7499`).
- **(c) Dane:** `lifeTimeline(profile)` (`segments` dla przedziałów `[startAge, endAge)` oraz `unknownStart`) i `life.days`. Aktywności z `unknownStart` nie są rysowane na osi historii — zamiast tego obok osi znajduje się wydzielona tabliczka z listą `unknownStart` („okres rozpoczęcia nieznany”).
- **(d) Światło i animacja:** Równomierna listwa światła ciepłego nad osią (geometryczna oprawa `dark-steel` z emisyjnym paskiem `#FFF8EE`). Statyczna (`still`), bez animacji.
- **(e) Budżet:** 5 draw calls, `≤ 6 000` trójkątów.

#### 6. Ściana dni (`wall-of-days`)
- **(a) Widok:** Z wejścia robi wrażenie ogromnej, mozaikowej płaskorzeźby z tysięcy drobnych kwadratowych kafelków ułożonych w równą matrycę — jeden wiersz to jeden rok życia, każdy kafelek to jeden dzień. Z bliska widać delikatną fakturę i przerwy między wierszami lat oraz ostatni kafelek bieżącego roku (`partialDay`, np. częściowo wypełniony).
- **(b) Geometria i PBR:**
  - Ramka ścienna: `BoxGeometry(width, 2.80, 0.08)` (`concrete-accent`, `width` dopasowana do max `366` kolumn × `0.022 m` = `8.05 m` + marginesy → `8.45 m`; wysokość dopasowana do liczby lat `rows.length` przy podziałce `0.022–0.045 m`, max `2.60 m` wewnątrz ramy `2.80 m`).
  - Wszystkie przeżyte dni w **jednym `InstancedMesh`**: pojedynczy kafelek `BoxGeometry(0.018, 0.018, 0.025)` (12 trójkątów). Dla osoby 30-letniej: `~10 958` kafelków = `131 496` trójkątów w **1 draw call**; dla 80-latka (`~29 220` kafelków): na mobile redukcja do `PlaneGeometry` (2 trójkąty na kafelek → `58 440` trójkątów w **1 draw call**!).
  - Kolor per instancja (`instanceColor`): ciepły alabaster/kość słoniowa `#EDEBE6` dla pełnych dni, co 5./10. wiersz delikatnie przyciemniony `#D6D1C7` dla czytelności dekad; ostatnia komórka `partialDay` przeskalowana w osi `X` i podbita akcentem `satin-brass` (`#A8844A`).
- **(c) Dane:** `wallOfDays(profile, stats)` (`rows`: `{ startAge, endAge, firstCell, cells }`, `partialDay`, metoda `stat.method.wall-of-days`). Na tabliczce 3D i w HUD jawna informacja: **„1 wiersz = 1 rok wieku (365,25 d/rok). Nie są to konkretne daty kalendarzowe.”**
- **(d) Światło i animacja:** Światło skośne z góry (`SpotLight` lub `DirectionalLight`), które rzuca minimalny relief cienia na krawędzie tysięcy płytek (na `High`). Statyczna (`still`).
- **(e) Budżet:** 2 draw calls (rama + `InstancedMesh`), desktop `≤ 360 000` trójkątów (`BoxGeometry`), mobile `≤ 75 000` trójkątów (`PlaneGeometry`).

#### 7. Tydzień 168 jednostek (`week-168`)
- **(a) Widok:** Przestrzenny stół/matryca `2.80 × 2.20 × 2.40 m` podzielona na `7` dni × `24` godziny = `168` wyraźnych gniazd godzinowych. W przeciwieństwie do zwykłego wykresu kołowego od razu widać, **kiedy aktywności nakładają się na siebie**: jeśli użytkownik deklaruje słuchanie muzyki w tle albo ekran podczas pracy, w tych samych kolumnach pojawiają się półprzezroczyste warstwy piętrowe zamiast fałszywej sumy 100%.
- **(b) Geometria i PBR:**
  - Podstawa `BoxGeometry(2.80, 0.85, 2.40)` (`oak-wood` + siatka `7 × 24` wygrawerowana na `CanvasTexture` blatu).
  - `1` `InstancedMesh` bloków godzinowych (`BoxGeometry(0.10, 0.14, 0.24)`):
    - **Tryb rozłączny (`additive === true && !exceedsWeek`):** bloki układają się kolejno w siatce `7 × 24` w kolorach kategorii (`sleep` `#5A6B7C`, `work-study` `#1D568A`, `screen` `#4A7499`, `movement` `#1E6B4B`, `music` `#A8844A`), a pozostałe puste sloty odpowiadają `unallocatedHours` (opisane na tabliczce jako „czas nieprzypisany”, nie „czas wolny”).
    - **Tryb nakładania (`!additive || exceedsWeek`):** każda aktywność dostaje własną wyraźną „szynę” wysokościową (poziom `Y` lub półprzezroczystą warstwę nad bazą), pokazując niezależne udziały w `168 h` bez sumowania w bilans, a przy `exceedsWeek` górna linia graniczna `168 h` (`dark-steel` + akcent `#8A5314`) sygnalizuje przekroczenie sumy deklaracji.
- **(c) Dane:** `typicalWeek(profile, stats)` (`activities`, `omitted`, `relations`, `declaredSum`, `exceedsWeek`, `additive`, `unallocatedHours`). Aktywności z `omitted` (np. praca bez podanych dni w tygodniu) wypisane są na bocznej tabliczce jako osobny przypis, nie jako `0 h`.
- **(d) Światło i animacja:** Dyskretny górny reflektor; przy najechaniu/aktywacji (`[E]`) delikatne podświetlenie wybranej warstwy aktywności (`on-activate`), wyłączone przy `reduced-motion`.
- **(e) Budżet:** 3 draw calls, `≤ 4 000` trójkątów.

#### 8. Klepsydra (`hourglass`)
- **(a) Widok:** Wyróżniająca się w Sali Czasu monumentalna klepsydra (`1.80 × 3.20 × 1.80 m`) zbudowana z ciemnej stali, dębowych pierścieni i półprzezroczystego szkła. W środku przesypuje się symboliczny „piasek” czasu pokazujący proporcję snu, pracy, ekranu i pozostałego czasu w typowej dobie (`24 h`).
- **(b) Geometria i PBR:**
  - Stelaż: 3 pionowe pręty `CylinderGeometry(0.03, 0.03, 3.00, 10)` (`dark-steel`) łączące dolną i górną koronę `CylinderGeometry(0.85, 0.85, 0.12, 24)` (`oak-wood` + pierścień `satin-brass`).
  - Dwa stożki szklane: `LatheGeometry` (profil klepsydry, 24 segmenty) w materiale `arch-glass`.
  - Wypełnienie wewnętrzne (warstwy w dolnym zbiorniku): stos spłaszczonych stożków/dysków o wysokościach odpowiadających udziałom `hourglass(profile, stats).activities` (`hoursPerDay / 24`) oraz opcjonalnie `rest` (tylko gdy `balanced === true`, inaczej warstwy są rozdzielone pierścieniami dystansowymi pokazującymi nakładanie, nie sumę 24 h).
  - Struga przesypu w przewężeniu: wąski `CylinderGeometry(0.015, 0.015, 0.90, 8)` (`satin-brass`, `emissiveIntensity: 0.2`).
- **(c) Dane:** `hourglass(profile, stats)` (`activities`, `balanced`, `exceedsDay`, `rest`, `relations`, `omitted`).
- **(d) Światło i animacja:** `SpotLight` (`3300K`) skierowany od góry przez szkło. Subtelny spadek drobnych cząstek w przewężeniu (`InstancedMesh` max `32` ziarenek w `useFrame`, `loop`), zatrzymany przy `reduced-motion`.
- **(e) Budżet:** 5 draw calls, `≤ 3 200` trójkątów.

#### 9. Zegary aktywności (`activity-clocks`)
- **(a) Widok:** Rząd eleganckich, minimalistycznych tarcz zegarowych na ścianie Sali Czasu (`3.20 × 2.20 × 0.25 m`, `2–5` tarcz o średnicy `0.55 m`). Zamiast cyfr 1–12 każda tarcza reprezentuje `24 h` doby, a wypełniony wycinek w kolorze mosiądzu pokazuje dzienną stawkę aktywności (np. `7.5 h/d` snu, `1.2 h/d` ruchu).
- **(b) Geometria i PBR:** Wspólna płyta nośna `BoxGeometry(3.20, 2.20, 0.06)` (`concrete-accent`). Dla każdej aktywności: obręcz `TorusGeometry(0.26, 0.02, 8, 32)` (`dark-steel`), tarcza bazowa `CircleGeometry(0.25, 32)` (`#F7F6F2`), wycinek aktywności `RingGeometry(0.08, 0.24, 32, 1, startAngle, thetaLength)` (`satin-brass` lub kolor kategorii) oraz wskazówka `BoxGeometry(0.015, 0.21, 0.01)` (`dark-steel`). Pod każdą tarczą mała etykieta `CanvasTexture` z nazwą i stawką (`h/day`).
- **(c) Dane:** `activityClocks(stats)` — wyłącznie aktywności ze znaną stawką dzienną `.rate` w godzinach (brak stawki nie tworzy zegara z zerem).
- **(d) Światło i animacja:** Płaskie światło dzienne ze ściany + powolny ruch cienkiej wskazówki sekundowej/minutowej (`0.08 rad/s`, `loop`), wyłączony przy `reduced-motion`.
- **(e) Budżet:** ≤ 4 draw calls (połączone tarcze + tekstury), `≤ 2 500` trójkątów.

#### 10. Ściana ekranów (`screen-wall`)
- **(a) Widok:** Z wejścia do Sali Cyfrowej dominująca instalacja przypominająca kuratorską instalację wideo z galerii sztuki współczesnej: matryca `16` do `64` prostokątnych ekranów w grafitowych ramach (`#1C232B`), gdzie każdy aktywny kafelek odpowiada np. `100 h` lub `500 h` czasu przed ekranem, dając spokojny, rytmiczny relief świetlny bez krzykliwości.
- **(b) Geometria i PBR:** Stelaż ścienny `dark-steel` (`4.80–8.00 × 3.00 × 0.35 m`). `InstancedMesh` modułów ekranowych (`BoxGeometry(0.46, 0.30, 0.08)` w materiale `screen-slate`) + cienka ramka wewnętrzna z subtelnym `emissive: #4A7499` (intensywność `0.15–0.45` różnicowana deterministycznie per kafelek przez `instanceColor`). Maks. `240` ekranów (`1` model = `100 h` lub `1000 h`, oznaczone na tabliczce).
- **(c) Dane:** `screen.hours` (lub `screen.year-hours`) z `calculateStatistics`; skala i legenda `1 screen = N hours` wg reguły progów agregacji.
- **(d) Światło i animacja:** Bardzo łagodna, wolna zmiana jasności pojedynczych modułów co kilka sekund (fala sinusoidalna `0.2 Hz`, zakres intensywności `0.18–0.38`), wyłączona przy `reduced-motion`.
- **(e) Budżet:** 3 draw calls, `≤ 3 500` trójkątów.

#### 11. Korytarz godzin (`hour-corridor`)
- **(a) Widok:** Przechodnia instalacja na środku lub boku Sali Cyfrowej (`2.60 × 2.80 × 5.50 m`, `mount: 'floor'` — korytarz w środku sali z otwartymi końcami na osi spaceru, `1.80 m` prześwitu w świetle bramek). Zwiedzający przechodzi przez serię stalowo-dębowych portali-żeber, gdzie każde żebro symbolizuje `500` lub `1 000` godzin życia cyfrowego (albo jeden rok przy obecnym tempie).
- **(b) Geometria i PBR:** `8` do `16` powtarzalnych bramek U-kształtnych (`InstancedMesh` lub `mergeGeometries` z `BoxGeometry`: 2 słupki `0.10 × 2.75 × 0.12 m` + nadproże `2.60 × 0.10 × 0.12 m` w `dark-steel` + wewnętrzna listwa `oak-wood` o proporcjonalnym wypełnieniu `satin-brass` na słupkach). Kolizje: dwie boczne listwy AABB po `0.25 × 5.50 m`, **środek korytarza (`2.10 m`) pozostaje otwarty do przejścia!** *(Uwaga dla Generatora w E2-05: w `collision.solids` wpisać dwie boczne ścianki bramek zamiast pełnego pełnego prostokąta, albo ustawić otwarte przejście z `doorApproachZones`.)*
- **(c) Dane:** `screen.hours` / `music.hours` (lub `.year-hours`), porównanie z `ref.year-hours` (`8 766 h`).
- **(d) Światło i animacja:** Wewnętrzne paski światła pośredniego `3300K` pod nadprożami co 2. bramki; przy wejściu gracza w bramkę subtelne rozjaśnienie najbliższego paska (lub statyczne przy `reduced-motion`).
- **(e) Budżet:** 2 draw calls, `≤ 1 800` trójkątów.

#### 12. Sala kinowa / ekran (`cinema-screen`)
- **(a) Widok:** Jedna ze ścian bocznych Sali Cyfrowej przekształcona w kameralną wnękę projekcyjną z szerokim ekranem (`4.00 × 2.60 m`) oraz pojedynczą dębową ławką galeryjną naprzeciwko. Ekran wyświetla spokojną, proceduralną kompozycję geometryczną przedstawiającą podział czasu cyfrowego i zainteresowań (bez zewnętrznych plików wideo).
- **(b) Geometria i PBR:** Ramka ekranu `BoxGeometry(4.00, 2.60, 0.14)` (`dark-steel`), płótno projekcyjne `PlaneGeometry(3.80, 2.40)` z dynamiczną `CanvasTexture` (`512 × 320 px` aktualizowaną maks. `4–10 kl./s` wyłącznie gdy gracz jest w Sali Cyfrowej!). Ławka `oak-wood` (`2.20 × 0.45 × 0.55 m`) w odległości `2.80 m` od ściany (przejście `≥ 2.20 m` przed i za ławką).
- **(c) Dane:** `screen.rate`, `music.rate`, `work-study.rate` oraz wybrane `profile.interests` (etykiety tekstowe i spokojne pasma proporcji w czasie rzeczywistym na płótnie).
- **(d) Światło i animacja:** Ekran daje miękką poświatę (`emissiveMap`), w strefie przed nim przygaszony reflektor; powolny przesuw linii wykresu/pasm (`loop`), zatrzymany jako statyczny slajd przy `reduced-motion`.
- **(e) Budżet:** 3 draw calls, `≤ 600` trójkątów; aktualizacja `CanvasTexture` max co `200 ms` (`5 Hz`), żeby nie obciążać CPU/GPU na mobile.

#### 13. Przestrzenny wykres (`spatial-chart`)
- **(a) Widok:** Trójwymiarowa rzeźba statystyczna na niskim stole/postumencie (`3.20 × 2.20 × 2.20 m`): zestaw precyzyjnie obrobionych kolumn z dębu, betonu i mosiądzu o wysokościach proporcjonalnych do rocznego wymiaru godzin różnych aktywności (np. praca vs ekran vs muzyka vs ruch). Wygląda jak architektoniczna makieta urbanistyczna, nie wykres słupkowy z Excela.
- **(b) Geometria i PBR:** Podstawa `BoxGeometry(3.20, 0.40, 2.20)` (`plinth-dark`). Na niej `4–8` kolumn `BoxGeometry(0.38, colHeight, 0.38)` (`colHeight` w `[0.20, 1.75] m`) w materiałach `oak-wood`, `concrete-floor`, `satin-brass`, `screen-slate`, z mosiężnymi plakietkami u podstawy każdej kolumny.
- **(c) Dane:** `typicalWeek` / roczne wartości `.year-hours` wszystkich zadeklarowanych aktywności czasowych; skale i etykiety z `calculateStatistics`.
- **(d) Światło i animacja:** `1` reflektor kierunkowy z boku rzucający wyraźne cienie między kolumnami (efekt makiety). Statyczna (`still`).
- **(e) Budżet:** 3 draw calls, `≤ 500` trójkątów.

#### 14. Instalacja scenariusza przyszłości (`future-scenario`)
- **(a) Widok:** Pięć rosnących ku górze architektonicznych filarów ustawionych w jednej linii w Sali Przyszłości (`7.00 × 3.40 × 2.40 m`), oznaczonych wyraźnymi znacznikami na podłodze: `1Y`, `5Y`, `10Y`, `20Y`, `50Y`. Na każdym filarze widać wyraźny podział między „obecnym tempem” a „scenariuszem z suwaka”. Nad całością wisi duża, czytelna etykieta `SCENARIUSZ MATEMATYCZNY — NIE PROGNOZA`.
- **(b) Geometria i PBR:**
  - Wspólny cokół liniowy `BoxGeometry(7.00, 0.25, 2.40)` (`plinth-dark` z mosiężnymi podziałkami `1Y–50Y`).
  - Dla każdego z 5 horyzontów (`FUTURE_HORIZONS`):
    - Filar bazy (`rate.current`): `BoxGeometry(0.75, 1.00, 0.75)` (`oak-wood`), skalowany w `Y` do `0.15–3.10 m`.
    - Obwiednia scenariusza (`ratePerDay` z suwaka): półprzezroczysta kolumna współosiowa `BoxGeometry(0.92, 1.00, 0.92)` (`arch-glass` przy spadku, `satin-brass` z lekką przejrzystością przy wzroście), płynnie skalowana w `Y`.
    - Nad kolumną lewitująca tabliczka wartości (`CanvasTexture`) aktualizowana przy zmianie suwaka.
- **(c) Dane:** `futureScenario(stats, activity, years, ratePerDay)` dla wszystkich `years ∈ FUTURE_HORIZONS = [1, 5, 10, 20, 50]`; używa metod `stat.method.future-scenario` oraz `stat.method.future-scenario-adjusted`.
- **(d) Światło i animacja:** Cień i ciepłe podświetlenie od spodu z listwy w cokole (`#FFE6C7`). Płynna interpolacja wysokości w `useFrame` przy ruchu suwaka (`~450 ms`, wyłączona przy `reduced-motion`).
- **(e) Budżet:** 6 draw calls, `≤ 1 200` trójkątów.

#### 15. Instalacja Scale Room (`scale-room`)
- **(a) Widok:** Monumentalna ściana-matryca lub zespół wież blokowych (`12.00 × 6.80 × 4.00 m`) wypełniający całą północną strefę hali `16 × 24 m` (`h = 8.0 m`), zestawiony z jednym małym obiektem `1:1` na cokołu Hero `9.5 m` przed nim. W zależności od wybranej aktywności zmienia zarówno pojedynczy obiekt na cokołu, jak i geometrię ogromnej instalacji w tle.
- **(b) Geometria i PBR:**
  - Dla nawyków dyskretnych (`coffee`, `tea`, `water`, `reading-pages`, `steps`): `InstancedMesh` do `2 000` jednostek lub bloków agregatów w siatce przestrzennej `3D` (`cols × rows × depthLayers`, np. `40 × 25 × 2`), w odpowiednim materiale (`ceramic-cream`, `tea-amber`, `water-glass`, `#F7F6F2`, `satin-brass`). Gdy wartość wymaga agregacji `1 = 1000` lub `1 = 10 000`, pojedynczy blok w matrycy ma postać zwartego modułu sześciennego z wyżłobioną etykietą `×1000`.
  - Dla godzin (`screen`, `music`, `sleep`): monumentalne stosy kolumn świetlno-dębowych (`InstancedMesh` do `1 000` modułów), gdzie każdy moduł = `100 h` lub `500 h`.
  - Cokół Hero (`0.80 × 1.00 × 0.80 m`, `plinth-dark`) + 1 dokładniejszy wariant proceduralnego obiektu (filiżanka z dnem i uchem, otwarta/zamknięta księga, szklanka) w skali `1:1`.
- **(c) Dane:** `scaleCandidates(stats)` + wybrana aktywność + `objectWallScale` / `defaultUnitsPerModel` + `scaleStory(statistic, objectSize)`.
- **(d) Światło i animacja:** Dramatyczne, ale spokojne światło dzienne ze świetlika `8.0 m` + 1 `SpotLight` (`3300K`) na cokół Hero + 2 reflektory na instalację tylną. Animacja wejścia/przemiany falami (`650 ms`), wyłączana przy `reduced-motion`. Choreografia kamery opisana w §2.6.
- **(e) Budżet:** Desktop: ≤ 6 draw calls, `≤ 220 000` trójkątów (przy `2 000` instancjach). Mobile: próg `1 000` instancji i uproszczone prymitywy (`≤ 45 000` trójkątów).

#### 16. Porównanie skali fizycznej (`physical-scale-comparison`)
- **(a) Widok:** Pozioma instalacja podłogowa w kształcie architektonicznego toru pomiarowego (`4.50–8.00 × 1.40 × 1.60 m`) ze skalą metryczną/kilometrową na posadzce oraz dwiema proporcjonalnymi bryłami porównawczymi (np. sylwetka/obrys długości boiska piłkarskiego `100 m`, basenu olimpijskiego `50 × 25 × 2.5 m = 3 125 000 L`, albo linia obwodu Ziemi `40 075,017 km`). Z bliska czyta się dokładny iloraz, jednostkę i źródło referencji (NASA, World Athletics, IFAB, NIST, World Aquatics, NPS).
- **(b) Geometria i PBR:** Długa listwa podłogowa `BoxGeometry(length, 0.08, 1.40)` (`concrete-accent` z naniesioną skalą `CanvasTexture` i mosiężną linią pomiarową `satin-brass`), nad nią 2–3 niskie profile/makiety referencyjne (`oak-wood` dla wartości użytkownika, `dark-steel` dla obiektu odniesienia z `REFERENCES`, np. symboliczna ramka boiska `IFAB` lub sześcian `1 m³ = 1000 L` wg `NIST`). Wysokość `≤ 1.40 m`, by nie zasłaniać sąsiednich instalacji.
- **(c) Dane:** `collectionExtent(count, size, 'line' | 'stack' | 'volume')` + `scaleStory(statistic, objectSize)` + dokładne dane z `REFERENCES` (`src/statistics/comparisons/references.ts`) — bez zmyślonych porównań.
- **(d) Światło i animacja:** Światło rozproszone z góry; po aktywacji (`[E]`) delikatne przesunięcie mosiężnego wskaźnika wzdłuż listwy od `0` do wyliczonego punktu porównania (`on-activate`, `1.2 s`), wyłączone przy `reduced-motion`.
- **(e) Budżet:** 4 draw calls, `≤ 800` trójkątów.

#### 17. Interaktywny ekran / kiosk (`interactive-kiosk`)
- **(a) Widok:** Elegancki, pochylony pulpit architektoniczny (`1.40 × 1.55 × 0.80 m`) z ciemnej stali i szkła, stojący w Sali Przyszłości (suwak stawki i wybór horyzontu), w The Scale Room (wybór aktywności i uruchomienie choreografii kamery) oraz opcjonalnie przy wyjściu sali jako stacja szybkiej edycji danych.
- **(b) Geometria i PBR:** Podstawa i korpus `BoxGeometry(1.40, 1.15, 0.60)` (`dark-steel`), blat skośny pod kątem `40°` (`BoxGeometry(1.36, 0.04, 0.72)` z `oak-wood`), ekran `PlaneGeometry(1.24, 0.64)` (`CanvasTexture` pokazująca aktualnie wybrany parametr, metodę obliczenia oraz podpowiedź `[E] Adjust parameters` / `[E] Zmień parametry`).
- **(c) Dane:** Steruje lokalnym stanem widoku sali (`Scale Room`: wybrana aktywność z `scaleCandidates`; `Future`: horyzont `FUTURE_HORIZONS` + `ratePerDay` w `futureScenario`) albo wywołuje formularz edycji odpowiedzi Quick z zachowaniem `seed` (`onInspect` / `onEdit`).
- **(d) Światło i animacja:** Subtelna ramka stanu przy zbliżeniu na `≤ 3.5 m` (delikatne rozjaśnienie krawędzi ekranu); po naciśnięciu `E` zwalnia Pointer Lock i otwiera kontekstowy panel sterowania w HUD.
- **(e) Budżet:** 3 draw calls, `≤ 250` trójkątów.

---

## 4. Kadry marketingowe (tryb fotograficzny `F` i wideo)

Wszystkie kadry wykorzystują wyłącznie opisane wyżej moduły, światła i tryb fotograficzny (`F`, `docs/design/hud.md` §6) — bez post-processingu z zewnątrz.

### Kadr 1 — „Atrium Hero” (`16:9`, Desktop & Landing Preview)
- **Sala i punkt kamery:** Atrium (`24 × 24 m`), pozycja `[0.00, 1.65, 8.20]` (lekko przed spawnem), `lookAt: [0.00, 2.75, 0.00]`.
- **FOV:** `52°`.
- **Oświetlenie i kompozycja:** Światło dzienne `5200K` ze świetlika `8.0 m` rysuje czyste cienie na posadzce z betonu `#CFCBC4`; centralna rzeźba z dębu i mosiądzu przecina środek kadru, a w tle przez otwarty portal `3.2 × 3.2 m` na północy majaczy monumentalna instalacja kolejnej sali. Idealny kadr otwierający na landing page i do zrzutu ekranu `16:9`.

### Kadr 2 — „The Scale Room: 1 vs 5 114” (`9:16`, TikTok / Reels / Shorts)
- **Sala i punkt kamery:** The Scale Room (`16 × 24 m`), końcowa klatka choreografii (§2.6, krok 4): `[0.35, 3.40, 7.80]` względem cokołu Hero, `lookAt: [0.00, 3.20, -9.50]`.
- **FOV:** `72°` (pionowy kadr `9:16`).
- **Oświetlenie i kompozycja:** Na samym dole kadru mały ciemny cokół z pojedynczą kremową filiżanką oświetloną punktowo `3300K`; nad nią rozpościera się cała `12 × 6.8 m` ściana tysięcy filiżanek, a w górnej ćwiartce widać świetlik `8.0 m`. Ujęcie podsumowujące całą ideę „od jednej filiżanki do skali życia”.

### Kadr 3 — „Sala Nawyków: Zakręt przed ścianą” (`4:5`, Instagram / Karuzela)
- **Sala i punkt kamery:** Sala Nawyków (`16 × 18 m`), pozycja `[−3.20, 1.55, 2.80]` względem środka głównej ściany `object-wall`, `lookAt: [0.40, 1.45, −1.80]`.
- **FOV:** `48°`.
- **Oświetlenie i kompozycja:** Ujęcie ukośne pod kątem ~`35°`: na pierwszym planie z boku wyraźna sylwetka pojedynczej filiżanki na cokole (lekko z prawej w trójpodziale), za nią perspektywiczny skrót półek ciągnących się przez pół ściany i skośne światło reflektorów podkreślające głębię półek.

### Kadr 4 — „Sala Czasu: Wiersze życia i 168 godzin” (`16:9`, Desktop)
- **Sala i punkt kamery:** Sala Czasu (`12 × 14 m`), pozycja `[−3.80, 1.90, 4.40]` z narożnika południowo-zachodniego, `lookAt: [0.60, 1.50, −3.20]`.
- **FOV:** `56°`.
- **Oświetlenie i kompozycja:** Przekątna kompozycja obejmująca z bliska dębową Oś Życia z mosiężnymi znacznikami lat, w głębi mozaikową Ścianę Dni (`wall-of-days`), a po prawej matrycę Tygodnia `168 h` z nakładającymi się pasmami aktywności.

### Kadr 5 — „Sala Przyszłości: 1 → 50 lat” (`9:16` lub `16:9`)
- **Sala i punkt kamery:** Sala Przyszłości (`12 × 14 m`), pozycja `[−2.40, 1.65, 3.60]`, `lookAt: [0.50, 1.85, −2.50]`.
- **FOV:** `54°` (`16:9`) / `66°` (`9:16`).
- **Oświetlenie i kompozycja:** Pięć stopniowanych kolumn `1Y / 5Y / 10Y / 20Y / 50Y` rosnących po przekątnej w głąb kadru, z wyraźnym kontrastem dębowego rdzenia obecnego tempa i półprzezroczystej mosiężno-szklanej nadbudowy scenariusza oraz czytelnym napisem `MATHEMATICAL SCENARIO — NOT A FORECAST` nad instalacją.

---

## 5. Ryzyka wydajnościowe, puste stany i wytyczne implementacyjne

1. **Brak danych dla sali lub eksponatu (`docs/handoff/E1-03.md`):**
   - Jeśli użytkownik pominął wszystkie pytania przypisane do danej sali (np. brak nawyków w `habits` albo brak stawek w `future`), generator utrzymuje przechodnią salę z oświetleniem, a na środku (lub tylnej ścianie) wiesza architektoniczną tabliczkę `gallery-wall` / `dark-steel` z komunikatem z i18n („No data yet for this gallery — edit your answers to generate exhibits”) i przyciskiem `[E] Edit data`.
2. **Alokacje w `useFrame` i przebudowa geometrii:**
   - Zabronione jest tworzenie nowych `BufferGeometry`, `Material`, `Vector3` czy `Matrix4` wewnątrz pętli klatek (szczególnie w Sali Przyszłości przy suwaku oraz w Scale Room). Wstępnie alokowany `Object3D` pomocniczy aktualizuje `mesh.scale.y` / `instanceMatrix`, a geometrie statyczne (półki, stelaże, cokoły) łączone są jednorazowo przy montowaniu sali (`mergeGeometries`).
3. **Limity `CanvasTexture` dla tabliczek i ekranów:**
   - Wszystkie tabliczki 3D renderować leniwie (przy wejściu do danej sali lub z puli max `20` tekstur `512 × 320 px` jednocześnie; zwalniać `.dispose()` przy odmontowaniu muzeum). W Sali Cyfrowej ekran kinowy aktualizować max co `200 ms`, a na presecie `Low` zamienić na statyczną teksturę.
4. **Korytarz Godzin a kolizje AABB:**
   - W `MuseumLayout.collision.solids` przechodni `hour-corridor` oraz `life-timeline` muszą mieć poprawne strefy przejścia: `life-timeline` leży jako pełny obrys `length × 1.2 m` do obejścia wokół (`clearance = 2.2 m`), natomiast `hour-corridor` (`2.6 × 5.5 m`) — jeśli ma być przechodni środkiem — wymaga zapisu dwóch osobnych pasów kolizji po bokach (`0.25 × 5.5 m` każdy), o czym informujemy Architekta (`E2-04`) i Generatora (`E2-05`).
5. **Progi degradacji na mobile (`Low`):**
   - Brak cieni dynamicznych, maksymalnie `2` światła punktowe w sali, zamiana kafelków Ściany Dni z `BoxGeometry` (12 trójkątów) na `PlaneGeometry` (2 trójkąty) oraz redukcja maksymalnej liczby instancji w `object-wall` / `scale-room` do `1 000` (przez wcześniejsze podbicie `unitsPerModel ×10` z zachowaniem dokładnej liczby na tabliczce).
