# TASKS.md — backlog Museum of You

Status: `todo` · `in-progress` · `review` · `done` · `blocked`. Edytuje tylko Orchestrator.
Gałęzie: `agent/<rola>/<task-id>`, worktree `..\museum-of-you-wt\<task-id>` (D-010).

## Etap 0 — Research i fundamenty (§52) — ZAMKNIĘTY

| ID | Zadanie | Rola | Zależy od | Status |
|----|---------|------|-----------|--------|
| E0-01 | Research konkurencji i oryginalności (§5) → `docs/RESEARCH.md` z tabelą konkurencji | 1 | — | done (bramka §5: brak bezpośredniego odpowiednika) |
| E0-02 | Zakres MVP i vertical slice → `docs/ROADMAP.md` | 0 | — | done |
| E0-03 | Architektura, schematy, kontrakty → `docs/ARCHITECTURE.md` | 3 | E0-02 | done (scalone 969907c) |
| E0-04 | UX, design system v0, art direction Modern Gallery → `docs/design/` | 2 | E0-02 | done (scalone 386596a) |
| E0-05 | Szkielet repo (Vite, TS strict, Tailwind, ESLint, Vitest, Playwright), schematy Zod, PRNG | 3 | E0-03 | done (scalone 969907c) |
| E0-06 | Lista zadań etapu 1 z AC i właścicielami | 0 | E0-03, E0-04 | done |

## Etap 1 — Vertical slice (§53, DoD w `docs/ROADMAP.md`)

Pakiety S1–S5 wg `docs/ARCHITECTURE.md` §8. Agenci Claude pracują po kolei (D-015).

| ID | Zadanie | Rola / agent | Zależy od | Status |
|----|---------|------|-----------|--------|
| E1-00 | Kontrakt Quick: rozszerzenie ProfileInput (zainteresowania, podróże, nakładanie aktywności), katalog pytań Quick (`src/core/quick.ts`) + czysta funkcja odpowiedzi → ProfileInput, testy | 3 Architect | E0-05 | done (scalone 8524f08) |
| E1-01 | S1 Life Statistics Engine (`src/statistics/`) + biblioteka porównań v0 ze źródłami | 8 Statistics | E1-00 | done (scalone 3da18d3) |
| E1-02 | S3/S4 faza A: czyste katalogi modułów (`museum/architecture`, `rooms`), definicje 3 typów eksponatów (`museum/exhibits/definitions`), `movePlayer` (`museum/physics`) + testy | 5+7+9 World | E0-05 | done (scalone 9d58f6c) |
| E1-03 | S2 Generator: makeConfig, generateLayout, validateLayout, fallback, mapa, siatka kolizji | 4 Generator | E1-01 (typy), E1-02 | done (scalone db2dd5b) |
| E1-04 | S3/S4 faza B: scena R3F z layoutu, materiały i światło Modern Gallery, widoki 3 eksponatów + tabliczki, kontroler desktop (Pointer Lock, WASD, Shift, E, Esc), kamera, powrót do atrium | 5+7+9 World | E1-02 (fixture layoutu; generator podpinany po E1-03) | done (scalone d56d741) |
| E1-05 | S5 faza A: landing, Quick onboarding (9 kroków, pomijanie), i18n EN/PL, powłoka aplikacji i stan sesji | 10 Frontend | E1-00 (onboarding) | done (scalone f98148a) |
| E1-06 | S5 faza B: integracja przebiegu odpowiedzi → statystyki → generator → scena → panel eksponatu (MuseumScene w slocie MuseumView) | 5+7+9 World (Frontend zajęty E2-08) | E1-01, E1-03, E1-04, E1-05 | done (scalone merge E1-06, commit 4f6421a) |
| E1-07 | QA: e2e przejścia slice'a (3 sale, ruch kamery, panel), testy przekrojowe | 11 Mobile (brak QA) | E1-06 | done (scalone `db68a27`; slice-flow+smoke+mobile 12/12) |
| E1-08 | Niezależne code review slice'a | 17 Reviewer | E1-06 | done (scalone `36eef3f`: 0 krytycznych, 4 ważne, 2 drobne; `docs/reviews/E1-08.md`) |
| F-04 | Poprawki E1-08: W1 `buildMvpInputs` w prywatnym buildMuseum | 5+7+9 World | E1-08 | done (scalone `c6fe03b` / `86b626f`) |
| F-05 | Poprawki E1-08: W2 `webGlAvailable={webGl}`, W3 sala po udanym teleport | 10 Frontend | E1-08 | done (scalone `b5a0697` / `be0f4fd`) |
| F-06 | Poprawki E1-08: W4 `inputMode` preferuj pointer:coarse (nie maxTouchPoints) | 11 Mobile | E1-08 | done (scalone `2dc776c`) |
| E1-09 | Dane skali: polityka zaokrągleń, rozciągłość kolekcji, nowe referencje porównań ze źródłami, `scaleStory` dla tabliczek i Scale Room | 8 Statistics | E1-01 | done (scalone 6e21563) |
| E1-10 | Przygotowanie integracji: poprawki landingu (bez tekstów deweloperskich), tłumaczenia metod statystyk, panel eksponatu, tekstowy katalog eksponatów | 10 Frontend | E1-05, E1-01 | done (scalone 38275a4) |

Bramka zamknięcia etapu 1: DoD z ROADMAP, Orchestrator sam uruchamia `npm ci`, typecheck, lint, test, build, test:e2e i przechodzi slice w przeglądarce.

## Etap 1 — zamknięcie
Etap 1 (E1-00…E1-10 + E1-07/E1-08 + F-04…F-06) przyjęty na main. Dalsza praca = MVP etap 2.

## Etap 2 — MVP (§54, kryteria §59)

Znane długi: code-splitting bundla (>500 kB). **#21 deployment:** tylko przygotowanie buildu; publikacja wyłącznie po zgodzie użytkownika.

Prace przygotowawcze (już zrobione):

| ID | Zadanie | Rola / agent | Zależy od | Status |
|----|---------|------|-----------|--------|
| E2-01 | Dane sal MVP: ściana dni, oś życia, klepsydra, zegary (Sala Czasu), scenariusze 1/5/10/20/50 z suwakiem (Sala Przyszłości), kandydaci Scale Room | 8 Statistics | E1-09 | done (scalone f96b082) |
| E2-02 | HUD zwiedzania, menu Esc (ustawienia, powrót do atrium, edycja odpowiedzi), mapa 2D z teleportem do sal, kontener widoku muzeum, tłumaczenia metod MVP | 10 Frontend | E1-10 | done (scalone 8c0f857) |
| E2-03 | Storage & Sharing: Dexie (profile, migawki, usuwanie), plik .museum z limitami, share v0 (projekcja publiczna, fragment URL, limity D-014) | 8+13 Statistics | E1-00 | done (scalone d442db6) |
| E2-04 | Kontrakt layoutu MVP: spawnYaw, rzeźba atrium z parametrami, notice/titleKey sali, obrys cokołu, `params` eksponatów (unia po typie) dla 17 typów, rejestr typów w ARCHITECTURE §5, konwencja yaw (D-025) | 3 Architect | E1-03 | done (scalone 1816773) |
| E2-05 | Generator MVP: 6 sal (future, scale), 17 typów eksponatów z params, rzeźba atrium, cokoły i korytarz godzin w kolizjach, GENERATOR_VERSION 2, DEMO_PROFILE | 4 Generator | E2-04, E2-06 | done (scalone 7f92414) |
| E2-06 | Specyfikacja wizualna sal i 17 instalacji MVP, choreografia Scale Room, kadry marketingowe → `docs/design/installations-mvp.md` | 2 Designer | E1-03 | done (scalone bd53dd4) |
| R-01 | Niezależne review scalonych modułów: generator/layout, statistics, storage/sharing (bezpieczeństwo), physics → `docs/reviews/R-01.md` | 17 Reviewer | E1-03, E2-03 | done (scalone f7168be: 0 krytycznych, 7 ważnych, 2 drobne) |
| E2-07 | Sterowanie dotykowe (joystick, rozglądanie, przyciski) → MovementInput, tryb dostępności bez FPP (nawigacja do sal/eksponatów) | 11 Mobile | E1-02 | done (scalone 4ecdbfc) |
| E2-07b | Podpięcie MobileControls / touch do MuseumScene po E1-06 | 11 Mobile | E1-06, E2-07 | done (scalone `1c84e61`, `9369fde` na main) |
| F-01 | Poprawki R-01: W3 (migawka a konfiguracja), W4 (stawka zależna od przybliżonego wieku ≠ fact), W5 (suma deklaracji ≥ calculated), W6 (brak fikcyjnego „czasu pozostałego”), D2 (lata 0–99), W7 część share | 8+13 Statistics | R-01 | done (scalone b073713; zmiana `src/core/schema/installations.ts` za zgodą Orchestratora) |
| E2-08 | UI zapisu i ponownego otwarcia, lista „Twoje muzea”, usuwanie, eksport/import .museum, dialog udostępniania z podglądem i komunikatem D-014, otwieranie linku gościa, edycja odpowiedzi | 10 Frontend | E2-02, E2-03, F-01, E1-06 | done (scalone `968af9f` via E2-08-rebase; most scena↔zapis) |
| E2-09 | Pełne widoki 17 instalacji MVP (Scale Room WOW + Habity + Czas; reszta proceduralna PBR) zamiast placeholderów | 5+7+9 World | E2-05, E2-06, E1-06 | done (scalone `d447b33`; 16 typów proceduralnych + atrium-sculpture w rendererze) |
| F-02 | Poprawki R-01: W1 (budżet węzłów walidatora), W2 (kolizje odtwarzane z geometrii), D1 (wartości poza bezpiecznym zakresem) — w ramach E2-05 | 4 Generator | R-01 | done (w E2-05, scalone 7f92414) |
| F-03 | Poprawka R-01: W7 (para ID–jednostka w definicjach eksponatów) — w ramach E1-04 | 5+7+9 World | R-01 | done (w E1-04, scalone d56d741) |

### MVP — fala A (2026-12-04, D-028 Cursor Auto)

| ID | Zadanie (ROADMAP #) | Rola / agent | Zależy od | Status |
|----|---------|------|-----------|--------|
| E2-10 | #10 Scale Room WOW: dopracowanie choreografii kamery 9,5 s, materiałów PBR, LOD/Low caps, wybór nawyku → transformacja sali; atrium rzeźba+światło | 5+7+9 World | E2-09, E2-06 | done (scalone `7f8057b` z `e3478b3`; +a11y reducedMotion) |
| E2-10d | #10 Spec doprecyzowanie Scale Room + atrium (materiały, kadry, budżety) → patch `docs/design/installations-mvp.md` | 2 Designer | E2-06 | done (scalone `cb35967`; §6 kontrakt PBR/światła/tris/kadry) |
| E2-11 | #3/#7 Quick: pizza + km (i brakujące nawyki §18) w `quick.ts` + statistics + klucze i18n metod | 8 Statistics | E2-01 | done (scalone `c807036` / `aa440da`) |
| E2-12 | #9 Sala Przyszłości: suwaki horyzontów 1/5/10/20/50, reakcja instalacji, etykieta „scenariusz matematyczny” | 10 Frontend | E2-01, E2-09 | done (scalone `bd0ad37`; cherry-pick z `d958f4e`) |
| E2-14 | #19 Presety jakości Low/Medium/High/Auto w renderingu + ustawienia (cienie, DPR, instancing) | 3 Architect (+ World API) | E1-04 | done (scalone `dc8c61f` z `d0851d2`) |
| E2-15 | #20 Dostępność: katalog bez WebGL, tour bez FPP, reducedMotion wyłącza animacje Scale/Future, czułość w menu | 11 Mobile | E2-07b, E2-09 | done (scalone `8a2cb3e` / `52fc118`) |
| E2-13 | #16 Eksport zdjęcia: tryb F, ukrycie HUD, FOV, 9:16/1:1/16:9/4:5, PNG/JPEG | 10 Frontend (+ World capture) | E1-06 | done (scalone `0a14271` z `5b302fe`) |
| E2-13w | Capture API sceny + 7 presetów kamery §6.4 (gl.read / toBlob PNG|JPEG) dla trybu Foto | 5+7+9 World | E2-10, E2-10d | done (scalone `4bb8c7a` z `02ba692`; +E2-13 setFov/captureCanvas) |
| F-09 | R-02 D1: FutureScenarioView — `reducedMotion \|\| prefersReducedMotion()` jak Scale/Atrium | 5+7+9 World | R-02 | done (scalone `1e79e7b` z `75ba5f6`) |
| E2-18 | Jakość grafiki §6: materiały PBR, rig świateł, rzeźba atrium, capy tris Low — bez przepisywania choreografii Scale | 5+7+9 World | E2-10, E2-10d | done (scalone `d03a67e` z `e039a57`; section6+views+rendering 155/155) |
| E2-18c | Handoff wizualny po E2-18: PNG Scale Room + atrium (CAPTURE) pod Designer/QA | 5+7+9 World | E2-18 | done (scalone `f7699f5`; PNG w `docs/handoff/E2-18c/`) |

| E2-19 | QA regresja e2e po E2-18 (slice-flow + mobile + Foto F) | 11 Mobile | E2-18, E2-17 | done (10/10 slice-flow+mobile; bez zmian kodu @ c18a457) |
| E2-16 | #15 Edycja danych: regeneracja z zachowanym seedem, nazwa i ustawienia bez utraty (audyt + e2e) | 10 Frontend | E2-08 | done (scalone `673bd83` z `46fedde`) |
| E2-11b | #3 UI onboardingu dla nowych pól Quick (pizza/km) + kroki + i18n | 10 Frontend | E2-11 | done (scalone `bdf555e` z `d4ad0a8`) |
| E2-11-meshes | Geometrie `pizza` + `kilometre` w `objects.ts` (object-wall/Scale; dziś fallback cup) | 5+7+9 World | E2-11, E2-10 | done (scalone `6dc36ab` z `780750e`) |
| E2-21 | #21 Build statyczny prod-ready (Pages); **bez publikacji** | 10 Frontend | E2-08 | done (scalone `0418b56`; base `/museum-of-you/`, `.nojekyll`; bez publikacji) |
| F-10 | R-02 D2: po udanym share gość widzi, że odświeżenie wraca do linku (komunikat; hash zostaje, D-014) | 10 Frontend | R-02, E2-08, E2-21 | done (scalone `607f694` z `f9f0601`; guest.refreshNotice HUD+Esc) |
| E2-22 | #1 Landing: żywy mini-podgląd 3D (demo atrium) zamiast samego diagramu SVG — lekki, bez pełnej sesji muzeum | 10 Frontend (+ World API jeśli trzeba) | E2-21, E2-18 | done (scalone `ca53edd` / `4d2b999`; Low R3F atrium + SVG fallback) |
| R-03 | Review końcowy MVP po E2-18/E2-21/F-10 (share/guest notice, build Pages, grafika §6) → `docs/reviews/R-03.md` | 17 Reviewer | E2-18, E2-21, F-10 | done (scalone `ed5ee73`; 0 krytycznych, 2 ważne, 2 drobne; `docs/reviews/R-03.md`) |
| F-11 | R-03 W1: `#m=` nie kasuje prywatnej sesji bez potwierdzenia (confirm albo stash; Dexie OK) | 10 Frontend | R-03 | done (scalone `a7036b7` z `c5673a6`; dialog EN/PL, 540/540, e2e 10/10) |
| F-12 | R-03 W2: per-sala sun/hemi §6.2 w SceneLighting (nie tylko lokalny rig) | 5+7+9 World | R-03, E2-18 | done (scalone `b1629dc` z `cf89e0a`; 541/541, e2e 10/10) |

| F-13 | R-03 D2: guest.refreshNotice widoczny także w trybie Foto | 10 Frontend | R-03, F-10 | done (scalone `cac6c7d` z `166205b`; DOM-only, poza eksportem; 544/544, e2e 10/10) |
| F-14 | R-03 D1: JSDoc QualityHints — tylko `(pointer: coarse)` (F-08) | 3 Architect | R-03, F-08 | done (scalone `c372bda` / `07bddf8`) |
| R-02 | Review bezpieczeństwa + jakości MVP (import/link/share + scena) | 17 Reviewer | E2-10…E2-15 | done (scalone `52c7cb0` z `82e6424`; 0 krytycznych, 3 ważne, 2 drobne) |
| F-07 | R-02 W1: `buildMuseumSnapshot` / `layoutFromConfig` z `buildMvpInputs` (tydzień/ściana/klepsydra w zapisie) | 10 Frontend | R-02 | done (scalone `1ee56e2` z `a8051e0`) |
| F-08 | R-02 W2: `detectTouchPrimary` = tylko `(pointer: coarse)` jak `detectInputMode` | 3 Architect | R-02 | done (scalone `21eb63e` z `4a99675`) |
| E2-17 | QA e2e MVP desktop+mobile (Playwright) | 11 Mobile | R-02 lub po falach A | done (scalone `1df758f` z `fdfffd5`; 10/10) |

### Etap 2+ — audyt 21 punktów MVP na żywej aplikacji (2026-12-04, D-028)

Ustalenia audytu (127.0.0.1:5173, demo + własne muzeum): landing, demo, onboarding 9 kroków, generator 4 sal, mapa/teleport, Foto, share, zapis/edycja, katalog, presety, PL/EN, build działają. Braki: aplikacja generuje tylko `SLICE_ROOMS` (brak Sali Przyszłości i Scale Room), Atrium nie pokazuje nazwy/daty/symbolu/mapy/drogowskazów/top statystyk (§15), scena wygląda płasko (materiały/światło/bryły), brak budżetów PERFORMANCE.md, brak e2e przejścia sal w `prefers-reduced-motion`.

| ID | Zadanie (ROADMAP #) | Rola / agent | Zależy od | Status |
|----|---------|------|-----------|--------|
| E3-01 | #4/#9/#10 Włącz `future` + `scale` do realnej aplikacji: `buildMuseum`/`persistence`/demo używają `MVP_ROOMS`, mapa i nawigacja pokazują 6 sal, Scale Room osiągalny (wybór nawyku → transformacja), Future Room z suwakami; determinizm i migracje bez regresji | 4 Generator (+ World konsultacja) | — | done (scalone `ff26550` z `eaa7b7e`; 6 sal) |
| E3-02 | #5 Atrium §15: nazwa muzeum, data, symbol, top statystyki, mapa ścienna i drogowszki w 3D (DOM/3D labels), wpis w katalogu tekstowym; bez psucia Foto/share | 10 Frontend | — | done (scalone `a4966c0` z `2a895ac`) |
| F-15 | Szybka poprawka wizualna wg art-direction §1–§2: jasny sufit `#E3E0D9` zamiast ciemnooliwkowego, bez plam „hotspot” na suficie, drewno `#B08B5E` r0.62 (nie „karton”), mosiądz metal 0.85 + env, ściany `#EDEBE6`; Scale Room: nawyk bez własnej bryły nie jako kubki, ciemne tło za matrycą → ściana galerii | 5+7+9 World | — | done (scalone `45a5bf1` z `52f4664`; uwaga: scena teraz prześwietlona — korekta ekspozycji w E3-03) |
| F-16 | Tabliczki: surowy klucz i18n `stat.method.habit-total` widoczny na tabliczce Scale; mapa: etykiety małych sal nieczytelne (min. 11px / skrót) | 10 Frontend | po E3-02 | done (scalone `6e9451f` z `87d9736`) |
| E3-03 | #10/#5/#7/#8 Duża przebudowa grafiki (rzeźba atrium, tekstury proceduralne, detal architektury, półki Scale, tożsamość eksponatów, AO/kontakt cienie) | World | F-15 | done P0 (scalone `84de5fa` z `e8641f6`: totem atrium, półki Scale, sylwetki; npm test 564/564, e2e 15/15). Użytkownik zatwierdził też P1/P2 → E3-08…E3-10 |
| E3-08 | Ekspozycja/kontrast (scena prześwietlona po F-15), `object-stack` jako „wiszące” półprzezroczyste kwadraty → stos na cokole, sylwetki Future za małe/blade; potem P1 audyt §2 tekstury `CanvasTexture` + §3 detal architektury | World (Sonnet) | E3-03 | done (scalone `5b05517` z `0ffebd0`; npm test 575/575, e2e 15/15) |
| F-18 | HUD/prompt pokazuje surowy klucz `steps.future-10y` (Sala Przyszłości) — tłumaczenia EN/PL + test kompletności kluczy promptów eksponatów | 10 Frontend | — | done (scalone `cc5bdad` z `129d929`; błąd tylko w etykietach harnessu; npm test 587/587) |
| F-19 | Wygładzenie cienia, usunięcie oprawy przecinającej świetlik atrium i czytelniejsze ślady stóp w Sali Przyszłości | World | E3-08 | done (scalone `8bac027` z `c9b6823`) |
| E3-09 | P2 audyt §6: contact shadows / AO w budżecie PERFORMANCE.md (wariant A; B tylko High) | 3 Architect | E3-03 | done (scalone `3403a3a` z `71721f3`; SSAO B pominięte; krawędź cienia postrzępiona — do E3-08) |
| E3-10 | P1 audyt §7: czytelność tabliczek (typografia, rozmiar, LOD tekstu, CanvasTexture wg budżetu) | 10 Frontend | E3-03 | done (scalone `21adfd1` z `4527439`; npm test 575, e2e 15/15) |
| F-17 | Niestabilny test „czas generacji < 50 ms” (generator.test.ts) pada przy pełnym `npm test` pod obciążeniem, przechodzi solo — ustabilizować (np. mediana z N prób / próg CI) bez osłabiania sensu | 4 Generator | — | done (scalone `940a367` z `a10ad76`; mediana 9 prób, próg skalowany sondą CPU ≤200 ms, retry 2; npm test 587/587) |
| E3-04 | #12/#20 e2e: wejście do muzeum i przejście do innej sali przy `prefers-reduced-motion` (mapa + ruch), Foto, mobile HUD; regresja slice-flow/mobile | 11 Mobile | — | done (scalone `acdb7b0` z `e1c78fe`; e2e 12/12) |
| E3-05 | #19/#46 PERFORMANCE.md: budżety (tris, draw calls, DPR, frametime Low/Med/High), audyt instancingu i LOD, test/harness pomiaru; poprawki tylko jeśli budżet przekroczony | 3 Architect | — | done (scalone `475f056` z `d74137b`; npm test 564/564, e2e 15/15) |
| E3-06 | Spec dużej przebudowy wizualnej E3-03 (rzeźba atrium, tekstury CanvasTexture, detal architektury, półki Scale §371) z wartościami liczbowymi i budżetem tris → `docs/design/audyt-mvp.md`; bez kodu | 2 Designer | — | done (scalone `3d64e92` z `35b78fb`) |
| E3-07 | Review końcowy po E3-01…E3-06: potwierdzenie 21 punktów na żywej aplikacji + bezpieczeństwo importu/linków | 17 Reviewer | E3-01…E3-10 | done (scalone `e0095bd` z `4b3c9d3`; 21/21 OK; 0 kryt., 1 ważne → F-20, drobne = F-17/F-18/F-19) |
| F-20 | Komunikat EN/PL o uszkodzonym linku przy otwartym prywatnym muzeum i zachowanie sesji | Frontend | E3-07 | done (scalone `cda9068` z `ba1f8ab`) |
| F-21 | Potwierdzenie wejścia jako gość z poprawnego linku przy otwartym muzeum bez zapisanego profilu. Osobny commit koryguje test podpisu podglądu na stronie startowej | Frontend | F-20 | done (scalone z `cb3cb02`/`ed95bfc`; typecheck, vitest zielone) |
| E3-11 | Widok z wejścia do atrium. Tablice statystyk stoją po bokach rzeźby i są skierowane do wchodzącej osoby | World | F-19 | done (scalone `c8ecee7` z `6da542d`) |
| E3-12 | Przejść wszystkie sześć sal i zebrać porównywalne kadry przed i po. Poprawić ciemne płaskie eksponaty Scale Room, faktury, detal architektury i światło oraz widoczne usterki w pozostałych salach. Sprawdzić limity wydajności | World | E3-11 | done (scalone `591838a` z `ee1a33d`; Scale odlew/strony, półki, cokół Hero) |
| E3-13 | Test przeglądarkowy widoczności rzeźby z pozycji startowej demo na komputerze i telefonie | Mobile | F-19 | done (scalone `3a6160c` z `7503111`; po E3-11 wszystkie próbki widoczne w obu kadrach) |
| E3-15 | Usunąć paski nad drzwiami i stojące tablice statystyk w atrium. Zachować przejścia, nawigację, widoczność rzeźby i dane w katalogu tekstowym. Sprawdzić portale z obu stron | Architect | E3-11, E3-13 | done (Architect `7ef78ef` + World `f0a8786`: usunięte paski i stojaki, czarne bloki Czas/Cyfrowa/Nawyki naprawione) |
| E3-16 | Napisać krótkie opisy wystaw z sześciu sal po polsku i angielsku. Określić treść tablic, inspekcji i katalogu oraz tekstową prezentację statystyk atrium zgodnie z §15 | Designer | — | done (scalone; docs/design/exhibit-copy.md po weryfikacji Statistics) |
| E3-17 | Sprawdzić znaczenie liczb, jednostki, źródła porównań i oznaczenia wiarygodności. Zweryfikować treść E3-16 względem danych dla wszystkich wystaw | Statistics | — | done (scalone; docs/handoff/E3-17.md) |
| E3-18 | Wdrożyć teksty PL/EN na tabliczkach oraz w szczegółach eksponatu i katalogu. Sprawdzić czytelność, kompletność tłumaczeń i limity renderowania | Frontend | E3-16, E3-17 | done (scalone `acea678`; E3-19 `1b5eb4e` domyka porównania i panel [E] rzeźby) |
| E3-14 | Na scalonym MVP powtórzyć 21 punktów w działającej aplikacji. Sprawdzić sześć sal, drzwi i nawigację, brak stojaków w atrium, katalog i tabliczki PL/EN oraz linki. Zapisać zrzuty w docs/handoff/ i wynik odbioru | Reviewer | F-21, E3-12, E3-15…E3-18 | in-progress (raport częściowy w docs/reviews/E3-14.md; pełna lista 21 punktów czeka na odbiór końcowy) |
| E3-20 | Czytelne tabliczki i mapa, nazwy sal i odmiana jednostek PL/EN | Frontend | E3-14 | done (scalone 6b7f17d) |
| E3-21 | Lampy, ekspozycje, kadr mobilny, sekwencja Sali Skali i etykieta po teleporcie | World | E3-14 | in-progress |
