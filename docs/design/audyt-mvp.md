# Audyt MVP → propozycja przebudowy wizualnej (E3-03)

| Pole | Wartość |
|------|---------|
| Status | **do zatwierdzenia przez użytkownika** (E3-03 blocked bez zgody) |
| Spec | E3-06 — Design (`agent/designer/E3-06`) |
| Implementacja | World (E3-03) + Frontend (tabliczki/i18n F-16) |
| Źródło oceny | Zrzuty żywej aplikacji `museum-of-you-review/E3-shots/` (SwiftShader, preset High), 2026-12-04 |
| Spójność | `art-direction-modern-gallery.md`, `installations-mvp.md` (§1.3–1.4, §2.5–2.6, §3.1≈object-wall, §3.4 atrium, §6 E2-10d), moduły `atrium-grand` 24×24×h8, `hall-monumental` 16×24×h8, galerie h4.2 |
| Poza zakresem | F-15 (szybkie kolory/światło — World równolegle); zmiany kodu w tej gałęzi; push/merge |

---

## 0. Werdykt z zrzutów (stan obecny)

| Objaw (zrzut) | Co widać | Cel po E3-03 |
|---|---|---|
| `07-museum-entry`, `10-room-atrium-wide` | Rzeźba = stos pudeł + spirala; ściany płaskie; świetlik bez oprawy/wiązki | Totem cylindryczny dąb/beton/mosiądz; faktura; detal arch |
| `11-scale-ex0-scale-room`, `10-room-scale-wide` | Kubki w pustce / matryca 3D na czarnym tle | Ściana półek galeryjnych jak `object-wall` §371; Hero 1:1; ściana galerii za instalacją |
| `11-future-ex0-future-scenario` | Gołe prostopadłościany w gablotach; plamy na suficie | Sylwetki nawyku (cup/page/step…); oprawy + faktura |
| `11-habits-ex1-object-stack` | Stos jako monolityczna kostka; tabliczki nieczytelne z dystansu | Warstwy z czytelnej jednostki; większa typografia / LOD tekstu |
| Wspólne | Brak AO/contact → „unoszenie”; czarne listwy zamiast detalu | Contact shadow + listwy/ławki/portale |

**Zasada:** muzeum pierwsze, UI drugie (§44). Bez gradientów, neonów, kart. Wszystko proceduralnie (D-008) — prymitywy Three.js + `CanvasTexture` / `DataTexture`, zero modeli zewnętrznych.

**Legenda tabel:** wpływ na odbiór **H / M / L**; koszt implementacji **S / M / L**; budżet tris **Low** (mobile) / **High** (desktop).

---

## 1. Nowa rzeźba atrium (`atrium-sculpture`)

| | |
|---|---|
| **Wpływ** | **H** — pierwszy kadr muzeum; dziś wygląda jak „kartony z rurką” |
| **Koszt** | **M** — wymiana generatora warstw, bez zmiany kolizji/postumentu |
| **Agent** | World |
| **Tris** | Low **≤ 2 000** (≤ 3 DC) · High **≤ 4 500** (≤ 4 DC) — bez zmian względem §6.3 |

### Problem
Z `spawn` (6 m) widać ostrokątne pudła dębowe i cienką spiralę. Brak rytmu cylindrycznego, brak czytelnego związku warstwa ↔ kategoria życia, mosiądz nie czyta się jako metal.

### Propozycja (kontrakt installations §3.4 + §6.1)
1. **Postument** bez zmian: ø **3.60 m**, h **0.35 m**, `concrete-accent` `#B8B3AA` r0.82 / m0.02 / env0.35 + pierścień `satin-brass` `#A8844A` r0.32 / m0.85 / env0.90. Kolizja **3.60 × 3.60 m**.
2. **Trzon wyłącznie cylindryczny** (zakaz `BoxGeometry` w trzonie High/Med): `4–8` warstw `CylinderGeometry(rTop, rBot, hSeg, radial)` naprzemiennie `oak-wood` / `concrete-floor`. High `radial = 8`, Low `radial = 6`. Promienie warstw **0.45–1.15 m** z udziałów `typicalWeek` (sleep / work-study / screen / movement / music). Skręt warstw **±12°…±45°** z `seed` + `interests`.
3. **2–3 pierścienie** `TorusGeometry` mosiądz między warstwami (nie jedna długa spirala). High `(r, 0.035, 10, 48)`; Low `(…, 6, 24)`.
4. **Zwieńczenie:** High `OctahedronGeometry(0.28, 0)`; Low `BoxGeometry(0.36³)` — `satin-brass`.
5. **Wysokość:** `2.20–4.80 m` z `life.days / 365.25`; brak wieku → **2.60 m / 4 warstwy**.
6. **Merge:** beton+postument / dąb / mosiądz → **3–4 DC**.
7. **Faktura:** te same `CanvasTexture` co §2 (beton na postumencie, drewno na warstwach oak) — UV cylindryczne, repeat `1×(hSeg/0.4)`.
8. **Animacja:** pierścienie `+0.05` / `−0.03 rad/s`; `prefers-reduced-motion` → `0`.

### Kryterium akceptacji
Z kadru `shot.atr.sculpt.9x16` (FOV 58) rzeźba czyta się jako **totem muzealny**, nie mebel; z 1.5 m widać różnicę materiałów (ziarno dębu vs porowaty beton vs metal). Tris w limicie §6.3.

### Poza zakresem
Zmiana pozycji spawn / mapy / drogowskazów (E3-02). F-15 kolory bazowe mogą wejść wcześniej.

---

## 2. Tekstury proceduralne `CanvasTexture` (beton, drewno, tynk)

| | |
|---|---|
| **Wpływ** | **H** — płaskie ściany/posadzka to główny powód „pustki klinicznej” |
| **Koszt** | **M** — 3 generatory + cache per preset; raz na sesję / wejście do sali |
| **Agent** | World |
| **Tris** | **0** (tylko VRAM tekstur). Budżet VRAM poniżej |

### Problem
Ściany `#EDEBE6` / posadzka `#CFCBC4` / dąb `#B08B5E` bez ziarna → karton i plastelina. Sufit ciemny z plamami to osobny F-15; tu dodajemy **mikro-fakturę**, nie nowe światła.

### Specyfikacja generatorów (2D canvas → `CanvasTexture` → `MeshStandardMaterial.map` + opcjonalnie `roughnessMap`)

| ID | Użycie | Rozmiar Low | Rozmiar High | Algorytm (bez assetów) | Koszt CPU (raz) | VRAM szac. |
|---|---|---|---|---|---|---|
| `tex.concrete` | posadzka, postument, cokół | **256²** | **512²** | value-noise + sparse dark speckles; kontrast ±4% od `#CFCBC4` / `#B8B3AA` | ~4–8 ms | Low 0.25 MB · High 1 MB (RGBA) |
| `tex.plaster` | ściany `gallery-wall` | **256²** | **512²** | fine grain ±2% od `#EDEBE6`; bez dużych plam | ~3–6 ms | j.w. |
| `tex.oak` | listwy, warstwy rzeźby, półki | **256×128** | **512×256** | pasma wzdłuż U (słój) + rare knots; baza `#B08B5E` | ~5–10 ms | Low 0.12 MB · High 0.5 MB |

Zasady:
- `wrapS/T = RepeatWrapping`; ściany: repeat **4×3** na 8 m; posadzka atrium: **8×8** na 24 m; półki: **1×1** na listwę.
- `anisotropy`: Low 1 · High 4.
- `generateMipmaps: true`.
- **Jedna tekstura na materiał globalny** (share między salami) — max **3 mapy kolorów + 3 roughness** = ≤ 6 tekstur proceduralnych w pamięci.
- Low: tylko `map` (bez `roughnessMap`). High: `map` + `roughnessMap` (ta sama canvas, kanał jasności → roughness ±0.08).
- Nie używać `normalMap` proceduralnego w MVP (koszt L, wpływ M) — odłożyć po E3-03 jeśli AO nie wystarczy.
- Generować **lazy** przy pierwszym wejściu do muzeum (nie na landingu).

### Budżet tris / DC
Bez zmian geometrii. VRAM Low **≤ ~1.5 MB**, High **≤ ~6 MB** na zestaw proceduralny.

### Kryterium akceptacji
Z 4 m ściana i posadzka nie są jednolitym flatem; z 0.8 m widać ziarno, nie bitmapowy szum ekranu. FPS bez regresji >3 ms na Low przy pierwszym wejściu (generacja off-frame / idle).

---

## 3. Detal architektury (portale, listwy, ławki, świetliki, oprawy)

| | |
|---|---|
| **Wpływ** | **H** — bez detalu sala = pudełko; zrzuty pokazują czarne „ramki” bez głębi |
| **Koszt** | **L** (atrium + scale + shared kit) / **M** jeśli wszystkie 6 sal od razu |
| **Agent** | World |
| **Tris** | Low atrium arch+stałe **≤ 4 500** (w limicie atrium całość 6 500) · High arch atrium **≤ 13 500** (całość 18 000) · Scale arch Low **≤ 3 500** · High **≤ 8 000** (§6.3) |

### Problem
Portale płaskie, brak opraw reflektorów, świetlik = dziura w suficie, brak ławek/listew poza czarną linią przypodłogową.

### Kit współdzielony (merge per sala → 1–2 DC)

| Element | Geometria (m) | Materiał | Gdzie | Tris szac. High / szt. |
|---|---|---|---|---|
| **Portal frame** | ościeżnica `0.08` wokół otworu **3.20×3.20**; głębokość **0.30** (grubość ściany) | `dark-steel` `#242422` r0.45 m0.65 | każde przejście | ~96 |
| **Listwa przypodłogowa** | `h 0.12 × d 0.04` wzdłuż ścian (bez drzwi) | `oak-wood` lub `concrete-accent` (nie czarny flat) | wszystkie sale | merge |
| **Listwa sufitowa** | `h 0.06 × d 0.04` | `gallery-wall` lekko ciemniejszy `#E3E0D9` | atrium + scale | merge |
| **Ławka** | siedzisko **2.20 × 0.45 × 0.08** na nogach **0.45** (`0.06×0.06`) | blat oak, nogi steel | atrium ×2–4 przy ścianach, clearance ≥ **2.20** od rzeźby | ~120 / szt. |
| **Świetlik** | wnęka **8.0 × 8.0 × 0.25** (atrium); tafla emissive `#FFFDF7` **0.85** High / **0.55** Low | rama steel + plane emissive | atrium (scale: 2 paski **12×1.2**) | ~80 |
| **Wiązka świetlika** | 4× `PlaneGeometry` półprzezroczyste (`opacity 0.04–0.08`, depthWrite false) od wnęki w dół **3–4 m** | `#FFFDF7` | tylko High/Med; **wyłącz** Low + `reduced-motion` | ~8 |
| **Oprawa reflektora** | cylinder ø **0.12 × 0.08** + krótki arm **0.25** | `dark-steel` | nad Hero Scale, nad rzeźbą, nad Future columns (1:1 ze `SpotLight`) | ~48 / szt. |
| **Drogowskaz belka** | **3.20 × 0.32 × 0.06** @ Y **3.55** | oak + CanvasTexture | atrium (E3-02 content) | ~24 |

### Kolejność wdrożenia
1. Atrium + Scale (WOW).  
2. Shared kit na galerie (time/habits/digital/future).  

### Kryterium akceptacji
Portal ma widoczną głębokość 0.3 m; nad reflektorem widać oprawę; świetlik atrium rzuca subtelną wiązkę na High. Przejścia ≥ **2.20 m**. Tris arch w limicie §6.3.

---

## 4. Scale Room → ściana półek (nie matryca 3D)

| | |
|---|---|
| **Wpływ** | **H** — główny WOW (D-022); dziś „kubki w kosmosie” |
| **Koszt** | **L** — przebudowa layoutu `scale-layout` na logikę `object-wall` |
| **Agent** | World (+ Generator tylko jeśli API layoutu) |
| **Tris** | Instalacja Low **≤ 45 000** · High **≤ 220 000**; kadr Scale łącznie Low **≤ 55 000** / High **≤ 250 000**; DC instalacji **≤ 5** (§6.3) |

### Problem
Kod układa `cols×rows×depthLayers` (siatka wolumetryczna). Zrzuty: obiekty w czarnej pustce lub jako blok w przestrzeni. Design od dawna wymaga **ściany półek** jak §371.

### Propozycja (przenieść język `object-wall` §371 → `hall-monumental` 16×24×h8)

1. **Ściana nośna** instalacji na osi hali: stelaż **12.0 m szer. × 4.0 m wys. × 0.45 m głęb.** (instalacja N z §2.6: bounding **12.0 × 6.8 × 4.0** z clearance; front półek w strefie kolizji `z ≈ 1.0…5.2`).
2. **Półki:** poziome listwy `oak-wood` **depth 0.28 m**; pionowe profile `dark-steel` **0.04×0.04**; `mergeGeometries` → **1 DC**.
3. **Instancje** na półkach (nie w powietrzu): te same prymitywy co §371 (`cup` ~96 / `teacup` ~84 / `glass` ~60 / `page`/`step` 12 tris). Cap High/Med **≤ 2000** (godziny ≤1000); Low **≤ 1000** (godziny ≤500). LOD Low: cylinder 6-kąt ~24 tris.
4. **Hero 1:1** na cokole `plinth-dark` **0.80×1.00×0.80**, **9.5 m** przed środkiem instalacji (`heroZ`); wysokość obiektu ~**1.05 m**; ≤ **~120** tris zawsze High LOD.
5. **Tło:** ściana galerii `gallery-wall` + `tex.plaster` — **zakaz** czarnego void za matrycą (zgodnie z F-15 / art-dir).
6. **Pas skali** podłogowy + rama `dark-steel` (merge 1 DC każdy).
7. **Zatoka reszty** `REMAINDER_BAY_WIDTH = 1.20 m` po prawej.
8. **Reveal** 9.50 s + kadry §6.4 bez zmian czasów/easingów; kamera kończy na ścianie półek, nie na „tunelu kubków”.
9. **Agregacja:** ≤2000 → 1:1; 2001–20k → 1:10 / gęstsze półki; >20k → bloki 1k/10k + pas metrów (art-dir §6).

### Kryterium akceptacji
Kadr `shot.scale.finale.9x16` (FOV 72): rytmiczna **biblioteka przedmiotów**, Hero czytelny, przejście ≥2.20 m. Brak czarnego tła-pustki. Tris w limicie §6.3.

---

## 5. Tożsamość obiektów (Future, stosy, porównania)

| | |
|---|---|
| **Wpływ** | **H** (Future / porównania) · **M** (stosy już sugerują objętość) |
| **Koszt** | **M** — katalog 5–7 sylwetek + mapowanie nawyk→mesh |
| **Agent** | World |
| **Tris** | Future sala Low **≤ 12 000** · High **≤ 22 000** (≤ 26 DC); `future-scenario` ≤ **1.2k** / 6 DC; `object-stack` ≤ **12 000** / 2 DC; `physical-comparison` ≤ **800** / 4 DC |

### Problem
`11-future-ex0`: pięć gablot z **gołymi boxami** — zero rozpoznawalności nawyku. Stosy bywają jednolitą kostką bez jednostki wzorcowej.

### Katalog sylwetek (reuse z §371; bez nowych assetów)

| Nawyk / typ | Sylwetka proceduralna | Materiał | Min. rozpoznawalność z 4 m |
|---|---|---|---|
| kawa | cup + ucho | `ceramic-cream` `#F2EFE9` r0.38 | ucho widoczne |
| herbata | teacup + spodek | `tea-amber` `#6E5A3E` r0.42 | spodek |
| woda | glass cylinder | `water-glass` `#9AC2D6` opac 0.55 (Low opaque r0.35) | smukły walec |
| strony / czytanie | page box + grzbiet oak | `#F7F6F2` + oak | proporcje książki |
| kroki | step plaque | concrete + brass accent | płytka stopy |
| ekran / digital | zaokrąglony tablet `0.12×0.18×0.01` + bezel steel | steel + `#1A1A18` | proporcje 2:3 |
| sen / czas (gdy brak obiektu) | **klepsydra** 2× cone + torus — nie cup | brass + glass | zakaz „fałszywych kubków” (F-15) |

### Future (`future-scenario`)
- Kolumny horyzontów `[1,5,10,20,50]`: zamiast pudła w gablocie → **skalowana sylwetka nawyku** (InstancedMesh lub 5× mesh LOD) wewnątrz gabloty szkła `opac 0.24`.
- Obrys stały **7.00 × 2.40**; H kolumn do **3.40** (cap pod sufit 4.2).
- Interpolacja wysokości `1-exp(-8*dt)` ~0.45 s; **zero** new geom w `useFrame`.
- Pas etykiety **5.60 × 0.42** @ Y **3.65**: `MATHEMATICAL SCENARIO — NOT A FORECAST` / PL odpowiednik.

### `object-stack` / `physical-comparison`
- Stos: warstwy z **widocznym typem jednostki** (grzbiety książek / rzędy filiżanek), wzorzec 1:1 na boku platformy `2.40×2.40`.
- Porównanie: lewa = 1 obiekt użytkownika, prawa = referencja (ta sama sylwetka, inna skala/liczba) — nie dwa boxy.

### Kryterium akceptacji
Z wejścia Future użytkownik odgaduje nawyk bez HUD. Suwak zmienia wysokość/liczbę sylwetek płynnie. Etykieta scenariusza czytelna.

---

## 6. AO / contact shadows w budżecie

| | |
|---|---|
| **Wpływ** | **M→H** — obiekty „unoszą się”; tanie contact shadow daje 80% efektu |
| **Koszt** | **S** (blob contact) · **M** (SSAOlight) |
| **Agent** | World |
| **Tris** | Contact blobs: **0** tris geometrii eksponatów; +**2 tris × N** plane’ów. N Low **≤ 12** · High **≤ 40**. SSAO: 0 tris, koszt fill-rate |

### Problem
Brak kontaktu z podłogą/cokolem na wszystkich zrzutach.

### Propozycja warstwowa (wybrać A; B opcjonalnie High)

**A — Contact shadow (MVP, wymagane)**  
- Elipsa `PlaneGeometry` tuż nad podłogą (`y = 0.002`), material `MeshBasicMaterial` kolor `#161615`, `opacity 0.18–0.28`, `depthWrite: false`, `polygonOffset`.  
- Pod: rzeźbą (1), Hero Scale (1), każdym cokolem/pulpitem w sali, ławkami.  
- Skala elipsy ≈ 0.85 × footprint obiektu.  
- Low: tylko Hero + rzeźba + ≤4 najbliższe cokoły (distance cull 8 m).  
- **Bez** dynamicznych map cieni z lamp (zostaje art-dir: max lokalne spoty).

**B — Lekki AO (opcjonalnie High desktop)**  
- `EffectComposer` + SSAO tylko High, radius **0.35 m**, intensity **0.40**, wyłączane natychmiast przy spadku < 45 fps lub `reduced-motion`.  
- Low/Med: **wyłączone**.

### Kryterium akceptacji
Cokół i postument „siadają” na posadzce. Low bez SSAO, z blobami. Brak dodatkowych shadow maps.

---

## 7. Czytelność tabliczek

| | |
|---|---|
| **Wpływ** | **H** — bez czytelnej liczby instalacja traci sens |
| **Koszt** | **S–M** (LOD tekstu + większy canvas + F-16 i18n) |
| **Agent** | World (CanvasTexture 3D) + Frontend (F-16 klucze i18n, HUD) |
| **Tris** | bez zmian geometrii słupka; canvas Low **512×320** (było 256×160) dla pulpitu w zasięgu · High **1024×512** hero / **512×320** standard |

### Problem
Z 3–5 m tekst rozmydlony; na Scale bywa surowy klucz i18n (`stat.method…`) — F-16.

### Propozycja

| Odległość kamery → tabliczka | Treść widoczna | Canvas |
|---|---|---|
| **> 6 m** | tylko **główna liczba + jednostka** (JetBrains Mono ≥ 96 px @1024) + badge kolorowy 24 px | High 1024×512; Low 512×320 |
| **3–6 m** | + tytuł Newsreader | j.w. |
| **< 3 m** / fokus E | pełny layout §1.4: opis, porównanie, metoda, źródło, FACT/CALCULATED/ESTIMATE | 512×320 min |

Dodatkowo:
1. Płyta front `#F7F6F2` / tekst `#161615` — kontrast WCAG AA (już w design-system).
2. Wysokość czytelności **1.15–1.30 m** (ścienna 1.25; pulpit 1.15, pochylenie 35°).
3. Słupek **0.65 m** przed obrysem; płyta **0.60 × 0.38 × 0.02**.
4. **Scale / monumental:** liczba zawsze ≥ 30% wysokości canvas.
5. Max **20** tekstur tabliczek 512² w puli; lazy przy wejściu do sali (§3.x installations).
6. F-16: zero surowych kluczy na canvas — tylko stringi EN/PL.

### Kryterium akceptacji
Z 5 m od Hero Scale / Future widać rząd wielkości liczby. Po F-16 brak kluczy i18n. Mapa: etykiety sal min. czytelne (Frontend).

---

## 8. Macierz priorytetów (rekomendacja kolejki E3-03)

| # | Punkt | Wpływ | Koszt | Agent | Tris Low / High (delta względem dziś ≈0 faktury) | Rekomendacja |
|---|---|---|---|---|---|---|
| 4 | Scale Room półki | H | L | World | ≤45k / ≤220k (instalacja) | **P0 — robić pierwsze** |
| 1 | Rzeźba atrium | H | M | World | ≤2k / ≤4.5k | **P0** |
| 5 | Tożsamość obiektów | H | M | World | Future ≤12k / ≤22k | **P0** (Future + Scale sylwetki) |
| 2 | CanvasTexture materiały | H | M | World | 0 tris | **P1** |
| 3 | Detal architektury | H | L | World | arch Scale ≤3.5k / ≤8k; atrium w limicie 6.5k/18k | **P1** (najpierw atrium+scale) |
| 7 | Tabliczki | H | S–M | World + Frontend | 0 tris | **P1** (+ F-16) |
| 6 | AO / contact | M–H | S | World | +24…80 tris planes | **P2** (szybki win po P0) |

**Szacunek łączny kadr najcięższy (Scale High):** arch ≤8k + instalacja ≤220k + Hero/UI ≤2k + blobs ≈ **≤ 230k** → w limicie kadru **250k**.  
**Atrium High:** arch+rzeźba+stałe **≤ 18k**.  
**Low mobile:** Scale kadr **≤ 55k**, Atrium **≤ 6.5k**.

---

## 9. Ryzyka

| Ryzyko | Impact | Mitygacja |
|---|---|---|
| Półki Scale + 2000× cup przekroczą 220k tris | H | LOD Low 24 tris; cap 1000; merge stelaża; bez depth layers |
| CanvasTexture CPU spike na weak mobile | M | Low 256²; generuj w idle; share global |
| Wiązki świetlika / SSAO na SwiftShader | M | feature-detect; wyłącz na Low i przy <45 fps |
| Sylwetki Future ≠ dane Statistics | L | mapowanie tylko istniejących method-keys; fallback klepsydra/page — nie cup |
| F-15 i E3-03 kolidują na kolorach | M | F-15 = tokeny bazowe; E3-03 = geometria/faktura; te same hex z art-dir |

---

## 10. Poza zakresem / zależności

- **F-15** (jasny sufit, PBR tokeny, tło Scale) — World, może wejść przed E3-03.
- **F-16** — Frontend i18n tabliczek.
- **E3-01** — Future + Scale w `MVP_ROOMS` (bez sal przebudowa niewidoczna w buildzie).
- **E3-02** — content atrium (nazwa, mapa, drogowskazy).
- **E3-05** — PERFORMANCE.md / harness pomiaru.
- Brak kodu w `src/` w zadaniu E3-06; brak push/merge.

---

## 11. Decyzja do zatwierdzenia (użytkownik)

Proszę o **jedną** decyzję dla E3-03:

1. **Tak — pełny zakres P0+P1+P2** jak §§1–7 (rekomendowane).  
2. **Tak — tylko P0** (rzeźba + półki Scale + sylwetki); P1/P2 osobno.  
3. **Nie / zmiana kierunku** — opisz co wyciąć.

Po zgodzie World implementuje na gałęzi `agent/world/E3-03` wg tej specyfikacji; Designer nie zmienia modelu ani nie merge’uje main.
