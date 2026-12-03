# Kierunek artystyczny 3D: Modern Gallery — Specyfikacja v0

Źródło wymagań: `docs/PRODUCT.md` §12, §13, §15–19, §27–28, §30, §46; `docs/DECISIONS.md` D-005, D-008.  
Cel: Spójna, realistycznie wyglądająca współczesna galeria sztuki (jak nowoczesne muzea architektury betonowo-drewnianej), w 100% wykonalna **geometrią proceduralną Three.js** bez zewnętrznych modeli i ciężkich tekstur w etapie 1.

---

## 1. Paleta materiałów PBR (`MeshStandardMaterial`)

Aby uniknąć płaskiego „plastikowego” wyglądu, powierzchnie różnicuje się wartością `roughness` i subtelnym proceduralnym szumem (opcjonalna lekka mapa chropowatości CanvasTexture 256×256 lub jednolita powierzchnia z dobrym oświetleniem):

| Materiał | Zastosowanie | Color (Hex) | Roughness | Metalness | Uwagi |
|---|---|---|---|---|---|
| **Jasna ściana galeryjna** | Ściany wewnętrzne sal | `#EDEBE6` | `0.90` | `0.00` | Ciepła złamana biel (nigdy `#FFFFFF`, by nie przepalać reflektorów) |
| **Beton architektoniczny** | Podłogi sal, portale przejść, ściany konstrukcyjne w Atrium | `#CFCBC4` (podłoga) / `#B8B3AA` (ściany akcentowe) | `0.82` | `0.02` | Matowy, delikatnie chłodniejszy niż tynk |
| **Sufit akustyczny / tynk** | Sufity poza świetlikami | `#E3E0D9` | `0.95` | `0.00` | Rozprasza światło odbite |
| **Drewno dębowe** | Cokoły, ławki galeryjne, ramy wykończeniowe, listwy | `#B08B5E` | `0.62` | `0.00` | Ociepla beton i biel ścian |
| **Ciemna stal malowana** | Ramy drzwi/portali, obudowy reflektorów, stelaże instalacji | `#242422` | `0.45` | `0.65` | Wyraźne krawędzie architektoniczne |
| **Mosiądz satynowy** | Detale tabliczek, pierścienie rzeźby Atrium, wybrane akcenty | `#A8844A` | `0.32` | `0.85` | Oszczędnie, jako akcent jakości |
| **Szkło architektoniczne** | Gabloty, przegrody, świetliki | `#E8F0F2` | `0.08` | `0.05` | `transparent: true`, `opacity: 0.24`, `depthWrite: false` |
| **Cokoły eksponatów** | Postumenty pod pojedyncze obiekty | `#2A2927` lub `#E2DFD7` | `0.70` | `0.05` | Kontrast do ustawionego obiektu |

---

## 2. Oświetlenie i nastrój

Nastrój: **jasny, spokojny, dzienny** — jak w muzeum ze świetlikami dachowymi. Bez neonów, bez kolorowych świateł dyskotekowych.

- **Światło ogólne (`HemisphereLight`):**
  - Niebo (góra): `#FFFDF8` (intensywność `0.65`)
  - Ziemia (odbicie od betonu): `#C8C2B8` (intensywność `0.35`)
- **Główne światło dzienne ze świetlika (`DirectionalLight`):**
  - Temperatura: `~5200K` (`#FFF8EE`), intensywność `1.1`
  - Cienie włączone wyłącznie dla tego jednego źródła na presetach `Medium` / `High` (na `Low` i mobile cienie wyłączone lub uproszczone zgodnie z §46).
- **Reflektory nad eksponatami:**
  - Temperatura: ciepła galeryjna `~3300K` (`#FFE6C7`).
  - Na desktopie (`High`): lekki `SpotLight` (bez rzucania cieni lub max 2 aktywne w bieżącej sali).
  - Na `Low` / mobile: geometryczna oprawa na suficie + delikatny półprzezroczysty stożek światła (additive/alpha gradient mesh) lub `PointLight` o małym zasięgu (`distance: 5`), by utrzymać ≥ 30 FPS.
- **Świetliki dachowe:** Emisyjne prostokąty w suficie Atrium i dużych hal (`emissive: #FFFDF7`, `emissiveIntensity: 0.85`), które dają czytelny punkt orientacyjny w górze.

---

## 3. Proporcje sal i ergonomia FPP (w metrach)

Wszystkie wymiary w jednostkach Three.js (`1 unit = 1 meter`):

| Parametr | Wartość | Uzasadnienie |
|---|---|---|
| **Wysokość oczu kamery** | `1.65 m` | Naturalna perspektywa dorosłego zwiedzającego |
| **Wysokość sufitu — sala standardowa** | `4.20 m` | Oddech galeryjny, miejsce na reflektory |
| **Wysokość sufitu — Atrium i Scale Room** | `8.00 m` | Monumentalność, miejsce na rzeźbę i odjazd kamery |
| **Minimalny rozmiar małej sali** | `8.0 m × 8.0 m` | Swoboda ruchu wokół centralnego eksponatu |
| **Standardowa sala (Czasu / Nawyków / Cyfrowa)** | `12.0 m × 14.0 m` (lub skalowana od danych) | Miejsce na ścianę obiektów i oś do przejścia |
| **Szerokość portalu (przejścia między salami)** | `3.20 m` | Wygodne przejście bez zahaczania o futryny |
| **Wysokość portalu** | `3.20 m` | Wyraźna rama ze stali/betonu, pełna widoczność sąsiedniej sali |
| **Grubość ścian** | `0.30 m` | Realistyczna głębia ościeży w przejściach |
| **Minimalna szerokość ścieżki przejścia** | `2.20 m` | Pomiędzy eksponatami a ścianą dla kolizji 2D (promień gracza `0.45 m`) |
| **Wysokość cokołu przypodłogowego** | `0.12 m` | Ciemniejszy pasek lub cofnięcie przy podłodze (detal architektoniczny) |

---

## 4. Tabliczki informacyjne w 3D (wspólny komponent)

Każdy eksponat ma w świecie 3D fizyczną tabliczkę:
- **Pozycja:** Na ścianie obok instalacji lub na niskim ukośnym pulpicie przed obiektem, na wysokości `1.15 m – 1.30 m`.
- **Wymiary płytki:** `0.60 m` szerokości × `0.38 m` wysokości × `0.02 m` grubości (na pulpicie pochylona pod kątem `35°`).
- **Materiał:** Podkład ze szczotkowanej ciemnej stali (`#242422`) + powierzchnia informacyjna (`#F7F6F2` z tekstem `#161615`).
- **Treść renderowana na teksturze (Canvas 2D / `drei`):**
  1. Tytuł eksponatu (`Newsreader`)
  2. Główna wartość + jednostka (`JetBrains Mono`)
  3. Krótka etykieta typu (`FACT` / `CALCULATED` / `ESTIMATE`)
  4. Zwięzła linijka metody lub legenda skali (np. `1 model = 100 cups`)
  5. Dyskretna wskazówka na dole: `[E] Details`

---

## 5. Rzeźba centralna Atrium (proceduralna)

Rzeźba stoi na niskim okrągłym postumencie (`średnica 3.6 m`, `wysokość 0.35 m`, beton + mosiężny pierścień) w środku Atrium:
- **Konstrukcja proceduralna:** Stos lub skręcona kolumna geometrycznych bloków/pierścieni z drewna dębowego, betonu i mosiądzu (`BoxGeometry` / `CylinderGeometry` / `TorusGeometry`).
- **Mapowanie danych użytkownika:**
  - **Liczba elementów / wysokość całkowita (`2.2 m – 4.8 m`):** proporcjonalna do wieku / liczby lat objętych danymi.
  - **Proporcje szerokości modułów:** odzwierciedlają udział głównych kategorii czasu (sen, praca/nauka, czas cyfrowy, ruch).
  - **Akcenty mosiężne i kąt skrętu:** deterministycznie z seeda oraz wybranych zainteresowań z kroku 8.
- **Animacja:** Bardzo powolna, medytacyjna rotacja wybranego pierścienia (`0.05 rad/s`), wyłączana przy `prefers-reduced-motion`.

---

## 6. Uwagi do instalacji monumentalnych i skali (§18, §28, §30)

1. **Kontrast 1 : N:** W Sali Nawyków i w The Scale Room użytkownik musi móc podejść na `0.8 m` do **pojedynczego reprezentatywnego obiektu** (np. proceduralna filiżanka kawy o wysokości `0.09 m` z cylindra + torusa ucha na małym cokole `1.0 m` z przodu), a zaraz za nim widzieć **ścianę lub matrycę tysięcy identycznych obiektów** (`InstancedMesh`).
2. **Progi agregacji (D-008 / §30):**
   - `1 – 2 000` jednostek: każdy obiekt to 1 instancja w `InstancedMesh` (np. 1 filiżanka = 1 filiżanka).
   - `2 001 – 20 000` jednostek: instancje w zgrupowanych modułach półkowych lub `1 instancja = 10 jednostek`, z wyraźnym oznaczeniem na tabliczce 3D i w HUD (`1 cup shown = 10 cups` / `1 filiżanka = 10 filiżanek`).
   - `> 20 000` (np. `1 000 000` kroków lub `30 000` godzin): reprezentacja bryłowa/warstwowa (np. bloki po `1 000` lub `10 000` jednostek) z fizyczną skalą porównawczą na podłodze (np. oznaczone pasy metrów).
3. **Kolorystyka instalacji:** Spokojna, zgodna z Modern Gallery — np. ceramiczna biel/krem dla filiżanek (`#F2EFE9`), ciemna zieleń/bursztyn dla herbaty, półprzezroczysty błękit dla wody (`#9AC2D6`), matowy grafit z subtelnym podświetleniem krawędzi dla ekranów w Sali Cyfrowej (`#1C232B` + delikatne `#4A7499`, bez krzykliwych neonów).
