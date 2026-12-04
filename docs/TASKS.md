# TASKS.md â€” backlog Museum of You

Status: `todo` Â· `in-progress` Â· `review` Â· `done` Â· `blocked`. Edytuje tylko Orchestrator.
GaĹ‚Ä™zie: `agent/<rola>/<task-id>`, worktree `..\museum-of-you-wt\<task-id>` (D-010).

## Etap 0 â€” Research i fundamenty (Â§52) â€” ZAMKNIÄTY

| ID | Zadanie | Rola | ZaleĹĽy od | Status |
|----|---------|------|-----------|--------|
| E0-01 | Research konkurencji i oryginalnoĹ›ci (Â§5) â†’ `docs/RESEARCH.md` z tabelÄ… konkurencji | 1 | â€” | done (bramka Â§5: brak bezpoĹ›redniego odpowiednika) |
| E0-02 | Zakres MVP i vertical slice â†’ `docs/ROADMAP.md` | 0 | â€” | done |
| E0-03 | Architektura, schematy, kontrakty â†’ `docs/ARCHITECTURE.md` | 3 | E0-02 | done (scalone 969907c) |
| E0-04 | UX, design system v0, art direction Modern Gallery â†’ `docs/design/` | 2 | E0-02 | done (scalone 386596a) |
| E0-05 | Szkielet repo (Vite, TS strict, Tailwind, ESLint, Vitest, Playwright), schematy Zod, PRNG | 3 | E0-03 | done (scalone 969907c) |
| E0-06 | Lista zadaĹ„ etapu 1 z AC i wĹ‚aĹ›cicielami | 0 | E0-03, E0-04 | done |

## Etap 1 â€” Vertical slice (Â§53, DoD w `docs/ROADMAP.md`)

Pakiety S1â€“S5 wg `docs/ARCHITECTURE.md` Â§8. Agenci Claude pracujÄ… po kolei (D-015).

| ID | Zadanie | Rola / agent | ZaleĹĽy od | Status |
|----|---------|------|-----------|--------|
| E1-00 | Kontrakt Quick: rozszerzenie ProfileInput (zainteresowania, podrĂłĹĽe, nakĹ‚adanie aktywnoĹ›ci), katalog pytaĹ„ Quick (`src/core/quick.ts`) + czysta funkcja odpowiedzi â†’ ProfileInput, testy | 3 Architect | E0-05 | done (scalone 8524f08) |
| E1-01 | S1 Life Statistics Engine (`src/statistics/`) + biblioteka porĂłwnaĹ„ v0 ze ĹşrĂłdĹ‚ami | 8 Statistics | E1-00 | done (scalone 3da18d3) |
| E1-02 | S3/S4 faza A: czyste katalogi moduĹ‚Ăłw (`museum/architecture`, `rooms`), definicje 3 typĂłw eksponatĂłw (`museum/exhibits/definitions`), `movePlayer` (`museum/physics`) + testy | 5+7+9 World | E0-05 | done (scalone 9d58f6c) |
| E1-03 | S2 Generator: makeConfig, generateLayout, validateLayout, fallback, mapa, siatka kolizji | 4 Generator | E1-01 (typy), E1-02 | done (scalone db2dd5b) |
| E1-04 | S3/S4 faza B: scena R3F z layoutu, materiaĹ‚y i Ĺ›wiatĹ‚o Modern Gallery, widoki 3 eksponatĂłw + tabliczki, kontroler desktop (Pointer Lock, WASD, Shift, E, Esc), kamera, powrĂłt do atrium | 5+7+9 World | E1-02 (fixture layoutu; generator podpinany po E1-03) | done (scalone d56d741) |
| E1-05 | S5 faza A: landing, Quick onboarding (9 krokĂłw, pomijanie), i18n EN/PL, powĹ‚oka aplikacji i stan sesji | 10 Frontend | E1-00 (onboarding) | done (scalone f98148a) |
| E1-06 | S5 faza B: integracja przebiegu odpowiedzi â†’ statystyki â†’ generator â†’ scena â†’ panel eksponatu (MuseumScene w slocie MuseumView) | 5+7+9 World (Frontend zajÄ™ty E2-08) | E1-01, E1-03, E1-04, E1-05 | done (scalone merge E1-06, commit 4f6421a) |
| E1-07 | QA: e2e przejĹ›cia slice'a (3 sale, ruch kamery, panel), testy przekrojowe | 11 Mobile (brak QA) | E1-06 | done (scalone `db68a27`; slice-flow+smoke+mobile 12/12) |
| E1-08 | NiezaleĹĽne code review slice'a | 17 Reviewer | E1-06 | done (scalone `36eef3f`: 0 krytycznych, 4 waĹĽne, 2 drobne; `docs/reviews/E1-08.md`) |
| F-04 | Poprawki E1-08: W1 `buildMvpInputs` w prywatnym buildMuseum | 5+7+9 World | E1-08 | done (scalone `c6fe03b` / `86b626f`) |
| F-05 | Poprawki E1-08: W2 `webGlAvailable={webGl}`, W3 sala po udanym teleport | 10 Frontend | E1-08 | done (scalone `b5a0697` / `be0f4fd`) |
| F-06 | Poprawki E1-08: W4 `inputMode` preferuj pointer:coarse (nie maxTouchPoints) | 11 Mobile | E1-08 | done (scalone `2dc776c`) |
| E1-09 | Dane skali: polityka zaokrÄ…gleĹ„, rozciÄ…gĹ‚oĹ›Ä‡ kolekcji, nowe referencje porĂłwnaĹ„ ze ĹşrĂłdĹ‚ami, `scaleStory` dla tabliczek i Scale Room | 8 Statistics | E1-01 | done (scalone 6e21563) |
| E1-10 | Przygotowanie integracji: poprawki landingu (bez tekstĂłw deweloperskich), tĹ‚umaczenia metod statystyk, panel eksponatu, tekstowy katalog eksponatĂłw | 10 Frontend | E1-05, E1-01 | done (scalone 38275a4) |

Bramka zamkniÄ™cia etapu 1: DoD z ROADMAP, Orchestrator sam uruchamia `npm ci`, typecheck, lint, test, build, test:e2e i przechodzi slice w przeglÄ…darce.

## Etap 1 â€” zamkniÄ™cie
Etap 1 (E1-00â€¦E1-10 + E1-07/E1-08 + F-04â€¦F-06) przyjÄ™ty na main. Dalsza praca = MVP etap 2.

## Etap 2 â€” MVP (Â§54, kryteria Â§59)

Znane dĹ‚ugi: code-splitting bundla (>500 kB). **#21 deployment:** tylko przygotowanie buildu; publikacja wyĹ‚Ä…cznie po zgodzie uĹĽytkownika.

Prace przygotowawcze (juĹĽ zrobione):

| ID | Zadanie | Rola / agent | ZaleĹĽy od | Status |
|----|---------|------|-----------|--------|
| E2-01 | Dane sal MVP: Ĺ›ciana dni, oĹ› ĹĽycia, klepsydra, zegary (Sala Czasu), scenariusze 1/5/10/20/50 z suwakiem (Sala PrzyszĹ‚oĹ›ci), kandydaci Scale Room | 8 Statistics | E1-09 | done (scalone f96b082) |
| E2-02 | HUD zwiedzania, menu Esc (ustawienia, powrĂłt do atrium, edycja odpowiedzi), mapa 2D z teleportem do sal, kontener widoku muzeum, tĹ‚umaczenia metod MVP | 10 Frontend | E1-10 | done (scalone 8c0f857) |
| E2-03 | Storage & Sharing: Dexie (profile, migawki, usuwanie), plik .museum z limitami, share v0 (projekcja publiczna, fragment URL, limity D-014) | 8+13 Statistics | E1-00 | done (scalone d442db6) |
| E2-04 | Kontrakt layoutu MVP: spawnYaw, rzeĹşba atrium z parametrami, notice/titleKey sali, obrys cokoĹ‚u, `params` eksponatĂłw (unia po typie) dla 17 typĂłw, rejestr typĂłw w ARCHITECTURE Â§5, konwencja yaw (D-025) | 3 Architect | E1-03 | done (scalone 1816773) |
| E2-05 | Generator MVP: 6 sal (future, scale), 17 typĂłw eksponatĂłw z params, rzeĹşba atrium, cokoĹ‚y i korytarz godzin w kolizjach, GENERATOR_VERSION 2, DEMO_PROFILE | 4 Generator | E2-04, E2-06 | done (scalone 7f92414) |
| E2-06 | Specyfikacja wizualna sal i 17 instalacji MVP, choreografia Scale Room, kadry marketingowe â†’ `docs/design/installations-mvp.md` | 2 Designer | E1-03 | done (scalone bd53dd4) |
| R-01 | NiezaleĹĽne review scalonych moduĹ‚Ăłw: generator/layout, statistics, storage/sharing (bezpieczeĹ„stwo), physics â†’ `docs/reviews/R-01.md` | 17 Reviewer | E1-03, E2-03 | done (scalone f7168be: 0 krytycznych, 7 waĹĽnych, 2 drobne) |
| E2-07 | Sterowanie dotykowe (joystick, rozglÄ…danie, przyciski) â†’ MovementInput, tryb dostÄ™pnoĹ›ci bez FPP (nawigacja do sal/eksponatĂłw) | 11 Mobile | E1-02 | done (scalone 4ecdbfc) |
| E2-07b | PodpiÄ™cie MobileControls / touch do MuseumScene po E1-06 | 11 Mobile | E1-06, E2-07 | done (scalone `1c84e61`, `9369fde` na main) |
| F-01 | Poprawki R-01: W3 (migawka a konfiguracja), W4 (stawka zaleĹĽna od przybliĹĽonego wieku â‰  fact), W5 (suma deklaracji â‰Ą calculated), W6 (brak fikcyjnego â€žczasu pozostaĹ‚egoâ€ť), D2 (lata 0â€“99), W7 czÄ™Ĺ›Ä‡ share | 8+13 Statistics | R-01 | done (scalone b073713; zmiana `src/core/schema/installations.ts` za zgodÄ… Orchestratora) |
| E2-08 | UI zapisu i ponownego otwarcia, lista â€žTwoje muzeaâ€ť, usuwanie, eksport/import .museum, dialog udostÄ™pniania z podglÄ…dem i komunikatem D-014, otwieranie linku goĹ›cia, edycja odpowiedzi | 10 Frontend | E2-02, E2-03, F-01, E1-06 | done (scalone `968af9f` via E2-08-rebase; most scenaâ†”zapis) |
| E2-09 | PeĹ‚ne widoki 17 instalacji MVP (Scale Room WOW + Habity + Czas; reszta proceduralna PBR) zamiast placeholderĂłw | 5+7+9 World | E2-05, E2-06, E1-06 | done (scalone `d447b33`; 16 typĂłw proceduralnych + atrium-sculpture w rendererze) |
| F-02 | Poprawki R-01: W1 (budĹĽet wÄ™zĹ‚Ăłw walidatora), W2 (kolizje odtwarzane z geometrii), D1 (wartoĹ›ci poza bezpiecznym zakresem) â€” w ramach E2-05 | 4 Generator | R-01 | done (w E2-05, scalone 7f92414) |
| F-03 | Poprawka R-01: W7 (para IDâ€“jednostka w definicjach eksponatĂłw) â€” w ramach E1-04 | 5+7+9 World | R-01 | done (w E1-04, scalone d56d741) |

### MVP â€” fala A (2026-12-04, D-028 Cursor Auto)

| ID | Zadanie (ROADMAP #) | Rola / agent | ZaleĹĽy od | Status |
|----|---------|------|-----------|--------|
| E2-10 | #10 Scale Room WOW: dopracowanie choreografii kamery 9,5 s, materiaĹ‚Ăłw PBR, LOD/Low caps, wybĂłr nawyku â†’ transformacja sali; atrium rzeĹşba+Ĺ›wiatĹ‚o | 5+7+9 World | E2-09, E2-06 | done (scalone `7f8057b` z `e3478b3`; +a11y reducedMotion) |
| E2-10d | #10 Spec doprecyzowanie Scale Room + atrium (materiaĹ‚y, kadry, budĹĽety) â†’ patch `docs/design/installations-mvp.md` | 2 Designer | E2-06 | done (scalone `cb35967`; Â§6 kontrakt PBR/Ĺ›wiatĹ‚a/tris/kadry) |
| E2-11 | #3/#7 Quick: pizza + km (i brakujÄ…ce nawyki Â§18) w `quick.ts` + statistics + klucze i18n metod | 8 Statistics | E2-01 | done (scalone `c807036` / `aa440da`) |
| E2-12 | #9 Sala PrzyszĹ‚oĹ›ci: suwaki horyzontĂłw 1/5/10/20/50, reakcja instalacji, etykieta â€žscenariusz matematycznyâ€ť | 10 Frontend | E2-01, E2-09 | done (scalone `bd0ad37`; cherry-pick z `d958f4e`) |
| E2-14 | #19 Presety jakoĹ›ci Low/Medium/High/Auto w renderingu + ustawienia (cienie, DPR, instancing) | 3 Architect (+ World API) | E1-04 | done (scalone `dc8c61f` z `d0851d2`) |
| E2-15 | #20 DostÄ™pnoĹ›Ä‡: katalog bez WebGL, tour bez FPP, reducedMotion wyĹ‚Ä…cza animacje Scale/Future, czuĹ‚oĹ›Ä‡ w menu | 11 Mobile | E2-07b, E2-09 | done (scalone `8a2cb3e` / `52fc118`) |
| E2-13 | #16 Eksport zdjÄ™cia: tryb F, ukrycie HUD, FOV, 9:16/1:1/16:9/4:5, PNG/JPEG | 10 Frontend (+ World capture) | E1-06 | done (scalone `0a14271` z `5b302fe`) |
| E2-13w | Capture API sceny + 7 presetĂłw kamery Â§6.4 (gl.read / toBlob PNG|JPEG) dla trybu Foto | 5+7+9 World | E2-10, E2-10d | done (scalone `4bb8c7a` z `02ba692`; +E2-13 setFov/captureCanvas) |
| F-09 | R-02 D1: FutureScenarioView â€” `reducedMotion \|\| prefersReducedMotion()` jak Scale/Atrium | 5+7+9 World | R-02 | done (scalone `1e79e7b` z `75ba5f6`) |
| E2-18 | JakoĹ›Ä‡ grafiki Â§6: materiaĹ‚y PBR, rig Ĺ›wiateĹ‚, rzeĹşba atrium, capy tris Low â€” bez przepisywania choreografii Scale | 5+7+9 World | E2-10, E2-10d | done (scalone `d03a67e` z `e039a57`; section6+views+rendering 155/155) |
| E2-18c | Handoff wizualny po E2-18: PNG Scale Room + atrium (CAPTURE) pod Designer/QA | 5+7+9 World | E2-18 | done (scalone `f7699f5`; PNG w `docs/handoff/E2-18c/`) |

| E2-19 | QA regresja e2e po E2-18 (slice-flow + mobile + Foto F) | 11 Mobile | E2-18, E2-17 | done (10/10 slice-flow+mobile; bez zmian kodu @ c18a457) |
| E2-16 | #15 Edycja danych: regeneracja z zachowanym seedem, nazwa i ustawienia bez utraty (audyt + e2e) | 10 Frontend | E2-08 | done (scalone `673bd83` z `46fedde`) |
| E2-11b | #3 UI onboardingu dla nowych pĂłl Quick (pizza/km) + kroki + i18n | 10 Frontend | E2-11 | done (scalone `bdf555e` z `d4ad0a8`) |
| E2-11-meshes | Geometrie `pizza` + `kilometre` w `objects.ts` (object-wall/Scale; dziĹ› fallback cup) | 5+7+9 World | E2-11, E2-10 | done (scalone `6dc36ab` z `780750e`) |
| E2-21 | #21 Build statyczny prod-ready (Pages); **bez publikacji** | 10 Frontend | E2-08 | done (scalone `0418b56`; base `/museum-of-you/`, `.nojekyll`; bez publikacji) |
| F-10 | R-02 D2: po udanym share goĹ›Ä‡ widzi, ĹĽe odĹ›wieĹĽenie wraca do linku (komunikat; hash zostaje, D-014) | 10 Frontend | R-02, E2-08, E2-21 | done (scalone `607f694` z `f9f0601`; guest.refreshNotice HUD+Esc) |
| E2-22 | #1 Landing: ĹĽywy mini-podglÄ…d 3D (demo atrium) zamiast samego diagramu SVG â€” lekki, bez peĹ‚nej sesji muzeum | 10 Frontend (+ World API jeĹ›li trzeba) | E2-21, E2-18 | done (scalone `ca53edd` / `4d2b999`; Low R3F atrium + SVG fallback) |
| R-03 | Review koĹ„cowy MVP po E2-18/E2-21/F-10 (share/guest notice, build Pages, grafika Â§6) â†’ `docs/reviews/R-03.md` | 17 Reviewer | E2-18, E2-21, F-10 | done (scalone `ed5ee73`; 0 krytycznych, 2 waĹĽne, 2 drobne; `docs/reviews/R-03.md`) |
| F-11 | R-03 W1: `#m=` nie kasuje prywatnej sesji bez potwierdzenia (confirm albo stash; Dexie OK) | 10 Frontend | R-03 | done (scalone `a7036b7` z `c5673a6`; dialog EN/PL, 540/540, e2e 10/10) |
| F-12 | R-03 W2: per-sala sun/hemi Â§6.2 w SceneLighting (nie tylko lokalny rig) | 5+7+9 World | R-03, E2-18 | done (scalone `b1629dc` z `cf89e0a`; 541/541, e2e 10/10) |

| F-13 | R-03 D2: guest.refreshNotice widoczny takĹĽe w trybie Foto | 10 Frontend | R-03, F-10 | done (scalone `cac6c7d` z `166205b`; DOM-only, poza eksportem; 544/544, e2e 10/10) |
| F-14 | R-03 D1: JSDoc QualityHints â€” tylko `(pointer: coarse)` (F-08) | 3 Architect | R-03, F-08 | done (scalone `c372bda` / `07bddf8`) |
| R-02 | Review bezpieczeĹ„stwa + jakoĹ›ci MVP (import/link/share + scena) | 17 Reviewer | E2-10â€¦E2-15 | done (scalone `52c7cb0` z `82e6424`; 0 krytycznych, 3 waĹĽne, 2 drobne) |
| F-07 | R-02 W1: `buildMuseumSnapshot` / `layoutFromConfig` z `buildMvpInputs` (tydzieĹ„/Ĺ›ciana/klepsydra w zapisie) | 10 Frontend | R-02 | done (scalone `1ee56e2` z `a8051e0`) |
| F-08 | R-02 W2: `detectTouchPrimary` = tylko `(pointer: coarse)` jak `detectInputMode` | 3 Architect | R-02 | done (scalone `21eb63e` z `4a99675`) |
| E2-17 | QA e2e MVP desktop+mobile (Playwright) | 11 Mobile | R-02 lub po falach A | done (scalone `1df758f` z `fdfffd5`; 10/10) |

### Etap 2+ â€” audyt 21 punktĂłw MVP na ĹĽywej aplikacji (2026-12-04, D-028)

Ustalenia audytu (127.0.0.1:5173, demo + wĹ‚asne muzeum): landing, demo, onboarding 9 krokĂłw, generator 4 sal, mapa/teleport, Foto, share, zapis/edycja, katalog, presety, PL/EN, build dziaĹ‚ajÄ…. Braki: aplikacja generuje tylko `SLICE_ROOMS` (brak Sali PrzyszĹ‚oĹ›ci i Scale Room), Atrium nie pokazuje nazwy/daty/symbolu/mapy/drogowskazĂłw/top statystyk (Â§15), scena wyglÄ…da pĹ‚asko (materiaĹ‚y/Ĺ›wiatĹ‚o/bryĹ‚y), brak budĹĽetĂłw PERFORMANCE.md, brak e2e przejĹ›cia sal w `prefers-reduced-motion`.

| ID | Zadanie (ROADMAP #) | Rola / agent | ZaleĹĽy od | Status |
|----|---------|------|-----------|--------|
| E3-01 | #4/#9/#10 WĹ‚Ä…cz `future` + `scale` do realnej aplikacji: `buildMuseum`/`persistence`/demo uĹĽywajÄ… `MVP_ROOMS`, mapa i nawigacja pokazujÄ… 6 sal, Scale Room osiÄ…galny (wybĂłr nawyku â†’ transformacja), Future Room z suwakami; determinizm i migracje bez regresji | 4 Generator (+ World konsultacja) | â€” | in-progress (gaĹ‚Ä…Ĺş agent/generator/E3-01) |
| E3-02 | #5 Atrium Â§15: nazwa muzeum, data, symbol, top statystyki, mapa Ĺ›cienna i drogowszki w 3D (DOM/3D labels), wpis w katalogu tekstowym; bez psucia Foto/share | 10 Frontend | â€” | in-progress (gaĹ‚Ä…Ĺş agent/frontend/E3-02) |
| F-15 | Szybka poprawka wizualna wg art-direction Â§1â€“Â§2: jasny sufit `#E3E0D9` zamiast ciemnooliwkowego, bez plam â€žhotspotâ€ť na suficie, drewno `#B08B5E` r0.62 (nie â€žkartonâ€ť), mosiÄ…dz metal 0.85 + env, Ĺ›ciany `#EDEBE6`; Scale Room: nawyk bez wĹ‚asnej bryĹ‚y nie jako kubki, ciemne tĹ‚o za matrycÄ… â†’ Ĺ›ciana galerii | 5+7+9 World | â€” | in-progress (gaĹ‚Ä…Ĺş agent/world/F-15) |
| F-16 | Tabliczki: surowy klucz i18n `stat.method.habit-total` widoczny na tabliczce Scale; mapa: etykiety maĹ‚ych sal nieczytelne (min. 11px / skrĂłt) | 10 Frontend | po E3-02 | todo |
| E3-03 | #10/#5/#7/#8 DuĹĽa przebudowa grafiki (rzeĹşba atrium, tekstury proceduralne, detal architektury, pĂłĹ‚ki Scale, toĹĽsamoĹ›Ä‡ eksponatĂłw, AO/kontakt cienie) | World + Designer | **zgoda uĹĽytkownika** na propozycjÄ™ | blocked (czeka na zatwierdzenie) |
| E3-04 | #12/#20 e2e: wejĹ›cie do muzeum i przejĹ›cie do innej sali przy `prefers-reduced-motion` (mapa + ruch), Foto, mobile HUD; regresja slice-flow/mobile | 11 Mobile | â€” | in-progress (gaĹ‚Ä…Ĺş agent/mobile/E3-04) |
| E3-05 | #19/#46 PERFORMANCE.md: budĹĽety (tris, draw calls, DPR, frametime Low/Med/High), audyt instancingu i LOD, test/harness pomiaru; poprawki tylko jeĹ›li budĹĽet przekroczony | 3 Architect | â€” | in-progress (gaĹ‚Ä…Ĺş agent/architect/E3-05) |
| E3-06 | Spec duĹĽej przebudowy wizualnej E3-03 (rzeĹşba atrium, tekstury CanvasTexture, detal architektury, pĂłĹ‚ki Scale Â§371) z wartoĹ›ciami liczbowymi i budĹĽetem tris â†’ `docs/design/audyt-mvp.md`; bez kodu | 2 Designer | â€” | in-progress (gaĹ‚Ä…Ĺş agent/designer/E3-06) |
| E3-07 | Review koĹ„cowy po E3-01â€¦E3-06: potwierdzenie 21 punktĂłw na ĹĽywej aplikacji + bezpieczeĹ„stwo importu/linkĂłw | 17 Reviewer | E3-01â€¦E3-06 | todo |
