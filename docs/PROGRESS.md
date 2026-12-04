# PROGRESS.md

## 2026-12-03
- Repozytorium i dokumenty koordynacyjne utworzone (Tworzyciel).
- Powołani: Orchestrator (Claude Opus) i Research & Competition (Gemini). Research E0-01 wystartował.
- Następny krok: Orchestrator — E0-02 (zakres MVP), potem powołanie Architekta (3) i Product Designera (2).
- E0-02 zakończone przez Orchestratora: `docs/ROADMAP.md`, decyzje D-004…D-010.
- Powołani (sekcja „Museum of You”):
  - Agent 2 — Museum Designer (antigravity / gemini-4-hydrogen, medium), id `agent-d937293a-6eb2-4e7a-8692-378c95eee71c` → E0-04.
  - Agent 3 — Museum Architect (codex / gpt-6.2-astra, high), id `agent-89324393-9615-4b48-881c-c74650077c84` → E0-03 + E0-05.
  - Agent 1 — Museum Researcher, id `agent-780aec5a-731c-4631-8b95-b228324b6e9d` → E0-01 (w toku).
- E0-01 zakończone i przyjęte: `docs/RESEARCH.md` (20 pozycji). Brak bezpośredniego odpowiednika głównej mechaniki; najbliżej The Memory Palace (3D pokoje wspomnień, bez statystyk i skali) i Intel Museum of Me (2011, nieaktywny). Bramka §5 zaliczona — implementacja etapu 1 może ruszyć po E0-03/E0-04.
- E0-04 zakończone i scalone: `docs/design/` (design system, tokens.json, landing, onboarding Quick 9 kroków, HUD, art direction Modern Gallery). Fonty OFL self-hosted (Newsreader, Inter, JetBrains Mono), ikony lucide (ISC). Otwarte: podpięcie tokenów do Tailwinda (CSS variables — decyzja Frontend), wartości referencyjne porównań ze źródłem dostarczy Statistics (§10).
- E0-03/E0-05 przyjęte po weryfikacji Orchestratora (typecheck, lint, test 7/7, build, e2e Chromium — zielone) i scalone (969907c). E0-06: zadania etapu 1 w TASKS, decyzje D-012…D-017.
- **Etap 0 zamknięty.**

## Etap 1 — start
- E1-00 → Architect (kontrakt Quick + identyfikatory statystyk).
- Powołany Agent 5+7+9 — Museum World (claude / claude-sonnet-5-5, high; zapas: codex gpt-6.2-sol → gemini → cursor Auto), id `agent-94ec6d76-e6b4-4cf5-a52c-00737b48d95c` → E1-02 (katalogi modułów, definicje eksponatów, fizyka).
- Powołany Agent 10 — Museum Frontend (antigravity / gemini-4-hydrogen, medium; zapas: cursor Auto → codex gpt-6.2-sol → claude sonnet), id `agent-b983ab37-22d8-4467-a048-55d707efebf7` → E1-05 (landing, i18n, powłoka; onboarding po E1-00).
- E1-00 przyjęte (weryfikacja: typecheck, lint, test 22/22) i scalone (8524f08). Decyzja D-018 (sumy bez znanego początku).
- Powołany Agent 8 — Museum Statistics (codex / gpt-6.2-astra, medium; zapas: claude opus → gemini → cursor Auto), id `agent-246c80f8-f3ba-4c41-9b3e-6823cd0a8aa5` → E1-01.
- Następny: po E1-02 Generator (4, Claude Opus) → E1-03.
- E1-02 faza A zweryfikowana (87 testów, build) — czeka na poprawki (id z core, D-018, woda w szklankach); D-020.
- E1-05 przyjęte (typecheck, lint, 31 testów, build, 3 e2e: desktop, pełny przebieg, mobile 390×844) i scalone (f98148a). Zależności: zustand, lucide-react, @fontsource-variable (OFL), RTL. Do poprawy w E1-06: na landingu teksty deweloperskie w slocie podglądu („Reserved for … in MVP”, podpis „Live preview”) oraz opisy przykładowych eksponatów muszą odpowiadać temu, co silnik faktycznie buduje.
- E1-01 przyjęte (typecheck, lint, test, build; na main 54 testy) i scalone (3da18d3). calculateStatistics, typicalWeek (168 h z nakładaniem), futureScenario, porównania v0: 8 referencji ze źródłami (NASA, IFAB, World Athletics, World Aquatics, NIST). Klucze metod dla tłumaczeń: `src/statistics/method-keys.md` (Frontend w E1-06). Przyjęte: pasmo 65+ = dolna granica (estimate); flagi nakładania tylko w typicalWeek (rozszerzenie schematu dopiero, gdy będą potrzebne w layoucie).
- Decyzje użytkownika na noc: D-021 (lokalnie, OpenCode tylko do prostych zadań, etap 2 od razu po etapie 1, „wymaga re-review” dla trudnych zadań na zapasie), D-022 (demo = fikcyjna osoba; WOW na desktopie przed mobile), D-023 (serwery tylko 127.0.0.1, bez admina). Nowi agenci domyślnie na Cursorze; Claude bezpośrednio jako zapas.
- E1-02 przyjęte po poprawkach (id z core, D-018, woda w szklankach; 120 testów, build) i scalone (9d58f6c).
- Powołany Agent 4 — Museum Generator (cursor / claude-opus-5-5 medium; pierwsza tura E1-03 jeszcze na claude opus — nie dało się przerwać; zapas: cursor gpt-6.2-astra → claude opus → cursor Auto), id `agent-f3eb03f9-91e3-4c36-a7be-888a948f0cf9` → E1-03.
- Równolegle (Cursor): World → E1-04 (scena na fixture), Frontend → E1-10, Statistics → E1-09.
- E1-09 przyjęte (138 testów, build) i scalone (6e21563): roundForDisplay (5113,5 → ≈5114), collectionExtent, scaleStory, 7 nowych referencji (NPS — Statua Wolności, IFAB — bramka, NIST — objętości). Statistics → E2-01 (dane sal MVP, przygotowanie etapu 2).
- E2-01 przyjęte (155 testów, build) i scalone (f96b082): wallOfDays, lifeTimeline, hourglass (jawne przekroczenia i nakładanie), activityClocks, scaleCandidates, futureScenario 1/5/10/20/50 (zawsze estimate).
- E1-10 przyjęte (na main 161 testów, build, 3 e2e) i scalone (38275a4): landing bez tekstów deweloperskich (rysunek SVG atrium, 3 przykłady z prawdziwego silnika), ExhibitPanel, TextCatalog, tłumaczenia metod EN/PL.
- Nowe: Frontend → E2-02 (HUD, menu Esc, mapa), Statistics (+ rola 13, D-024) → E2-03 (zapis lokalny, .museum, link share).
- E2-03 przyjęte (181 testów, build, e2e) i scalone (d442db6): Dexie (profile, migawki, usuwanie, quota), plik .museum (limit 5 MiB przed parsowaniem), share v0 (projekcja publiczna, URL ≤ 8192, dekompresja ≤ 64 KiB), kody błędów dla UI w `src/storage/API.md`. Zależności: dexie 4.4.7, fake-indexeddb 6.2.8 (dev), Apache-2.0.
- **E1-03 Generator przyjęty** (na main 206 testów, build, 3 e2e) i scalony (db2dd5b): deterministyczny rzut z atrium-hubem, 600 layoutów testowych (200 seedów × 3 profile) poprawnych w 1. próbie, fallback „krzyż”, walidator (nakładanie, drzwi, BFS po grafie i siatce z promieniem gracza), ~3 ms/generacja. 3 fikcyjne profile w `src/museum/generator/fixtures` (demo: example-full, D-022). Generator zrobiony na claude-opus-5-5 (model główny) — bez potrzeby re-review modelem zapasowym; niezależne review w R-01.
- Port e2e zależny od worktree (D-027) — usunięta kolizja portów między agentami.
- Nowe: Architect → E2-04 (kontrakt layoutu MVP), Designer → E2-06 (specyfikacja instalacji MVP), Reviewer (nowy, cursor gpt-6.2-astra, id `agent-48ca66f8-04d8-49fe-91d8-dcbe5338f28b`) → R-01. World kończy E1-04 na prawdziwym generatorze, Frontend E2-02 z tłumaczeniami eksponatów. Generator czeka na E2-04 (→ E2-05).
- Od 2026-12-04 04:00 dostawca claude wyłączony (D-026) — zapasy agentów przestawione na Cursor.
- E2-04 przyjęte (224 testy, build, e2e) i scalone (1816773): kontrakt MVP — 17 typów eksponatów z `params`, rzeźba atrium, spawnYaw, notice/titleKey sal, obrys cokołu.
- E2-06 scalone (bd53dd4): `docs/design/installations-mvp.md` — sale i 17 instalacji, choreografia Scale Room (9,5 s, 9:16/16:9), budżety wydajności.
- E1-04 (scena) zgłoszone: MuseumScene z layoutu, widoki 3 eksponatów, tabliczki, sterowanie desktop, harness — World kończy przełączenie na prawdziwy generator + W7; zrzuty w `docs/handoff/E1-04/` na gałęzi. Uwaga jakości: rzeźba atrium i tabliczki do dopracowania w MVP; 677k trójkątów w Sali Nawyków (high) do optymalizacji.
- E2-02 (HUD, menu, mapa) zgłoszone — Frontend kończy tłumaczenia eksponatów z generatora (niezgodność kluczy `.desc` vs `.description` zgłoszona).
- R-01 (review) scalone (f7168be): 0 krytycznych, 7 ważnych, 2 drobne; testy reprodukujące jako `it.fails`. Poprawki: F-01 Statistics, F-02 Generator (w E2-05), F-03 World (w E1-04).
- Nowe: Generator → E2-05 (generator MVP), Mobile (nowy agent 11, cursor gemini, id `agent-5e6c2b72-77e5-4c12-a3bd-9da50ff0a537`) → E2-07.
- E2-02 przyjęte i scalone (8c0f857): HUD, menu Esc (ustawienia, powrót do atrium, edycja odpowiedzi), mapa SVG z teleportem, tłumaczenia kluczy eksponatów z generatora, testy na prawdziwym generateLayout.
- F-01 przyjęte i scalone (8c0f857, b073713): W3–W7 (część share), D2 naprawione; reguła tygodnia/klepsydry wspólna dla silnika i schematu instalacji. Na main 253 testy + 2 oczekiwane porażki (W2 → Generator w E2-05, W7 → World w E1-04).
- Frontend → E2-08 (UI zapisu, listy muzeów, eksportu/importu, udostępniania).
- E1-04 + F-03 (W7) przyjęte i scalone (d56d741), E2-07 przyjęte i scalone (4ecdbfc). Naprawione kodowanie `src/museum/navigation/index.ts` (e479a0f) — skan zależności Vite padał, przez co pierwsze e2e po `npm ci` bywało niestabilne. Na main (4ecdbfc): typecheck, lint, 414 testów, build, e2e 10/10. Pusty widok muzeum w aplikacji = brak E1-06 (scena jeszcze niepodpięta), nie błąd renderu.
- **STOP 2026-12-03 ~23:10 (polecenie użytkownika):** przerwani World (E1-06, zlecone przed chwilą), Generator (E2-05, w toku) i Frontend (E2-08, w toku) — możliwe commity WIP na ich gałęziach, nic niescalone. Jutro: wznowić E1-06 → E1-07/E1-08 → zamknięcie etapu 1. Do zlecenia: nowy Exhibit Engineer (widoki 14 instalacji MVP), R-02 (review sceny i mobile), baza wydajności (code-splitting), eksport zdjęcia, integracja mobile po E1-06. U Generatora anulowano 2 zakolejkowane wiadomości — przy wznowieniu wysłać mu zlecenie E2-05 ponownie.

- 2026-12-04 — Wznowiono E1-06 z 0af9311 i E2-05/F-02 z b1ecfc6 w trybie D-028. E2-08 czeka. Po odbiorze integracji sceny następują QA E1-07 i niezależny przegląd E1-08.
- **E2-05 + F-02 przyjęte i scalone** (7f92414): GENERATOR_VERSION 2, 6 sal MVP, 17 typów z params, poprawki R-01 W1/W2/D1; testy generatora/layout 45/45; ~50 ms/layout w Node. Orchestrator: fixture migawki v2 + nagłówek linku share `#m=0.2.*`. Na main 426/430 testów — 4 oczekiwane do Frontend (i18n nowych eksponatów) i World (rejestr widoków 17 typów). World → E1-06; Frontend → uzupełnienie tłumaczeń przed E2-08.
- **E1-06 przyjęte i scalone** (merge z `4f6421a`): ankieta (także same skipy) lub demo → statystyki → generator → scena 3D w aplikacji; mapa, Home/atrium, panel eksponatu (E), błędy buildu EN/PL, CTA demo. Orchestrator: typecheck, lint, build, 431/435 vitest (4 znane: i18n + widoki MVP), e2e slice-flow 4/4 + smoke 4/4. Zrzut `docs/handoff/E1-06/app-demo-museum.png`. Bez zapisu/linku (E2-08). Następne: E1-07 QA, E1-08 review, Mobile podpięcie touch, World — placeholdery widoków 17 typów.
- **2026-12-04 ~17:50 (D-028, pilne Tworzyciel):** na `main` HEAD `49ca4a6` (E2-05 `7f92414`, E1-06 `4f6421a`, fixture/share `2f81014`). Równolegle max 5–6 agentów: Frontend E2-08 + wąskie i18n eksponatów MVP (Orchestrator), Reviewer prep E1-08 (Tworzyciel), Mobile E2-07b integracja sceny (Tworzyciel + Orchestrator). Nowych agentów nie powoływano. Kolejka po scaleniach: World widoki 17 typów, E1-07 QA.
- **E2-07b (Mobile) przyjęte na main:** `1c84e61` + `9369fde` — `MobileControls`/`MobileSceneControls`, `useInputMode` w App, tour `applyNavigationTarget`; vitest 21/21 w zakresie, e2e `mobile.spec.ts` 1/1; pełny vitest main **436/436** (`ce01999`).
- **World (placeholdery MVP):** cherry-pick `b41d3d4` → main `2f1158e` — `PlaceholderExhibitView` + 13 typów z generatora E2-05; `generated.test.ts` + `views.test.ts` 81/81.
- **i18n E2-05:** na main (`6f080cd`); `localization.test.ts` 9/9; vitest 436/436.
- **2026-12-04 ~18:05 (pilne użytkownika / Cursor Auto):** równolegle zlecone (max 4): Frontend — rebase E2-08 `06451d7` + most scena↔zapis; Reviewer — E1-08; Mobile — E1-07 QA e2e; World — E2-09 pełne widoki 17 instalacji (Scale Room priorytet). Modele bez zmian. Kolejka po scaleniach: R-02, wydajność, rozszerzony onboarding.
- **E1-07 przyjęte** (`db68a27`): rozszerzony `e2e/slice-flow` — Quick skip/filled, demo, inspect, mapa+Home, Esc, mobile HUD; Orchestrator: 12/12 (slice-flow+smoke+mobile). SwiftShader only.
- **E2-08 przyjęte** (merge `968af9f` z `agent/frontend/E2-08-rebase`): zapis IDX, lista muzeów, `.museum`, share `#m=0.2.`, gość, most `liveScene`+`sessionLayout` z E1-06/E2-07b. Orchestrator: typecheck/lint, vitest **447/447**, e2e slice/smoke/share 16/16 + handoff. Handoff: `docs/handoff/E2-08/`.
- **E1-08 przyjęte** (`36eef3f`): 0 krytycznych, 4 ważne, 2 drobne. Najważniejsze W1: prywatny `buildMuseum` bez `buildMvpInputs` → brak week-168/wall-of-days/hourglass. Poprawki: World F-04 (W1), Frontend F-05 (W2–W3), Mobile F-06 (W4). D1–D2 później.
- **E2-09 przyjęte** (`d447b33`): pełne widoki PBR 16 typów (Scale Room 9,5 s, Habity, Czas, Digital, Future…); atrium-sculpture w rendererze. Zrzuty `docs/handoff/E2-09/`. Uwaga: bez F-04 (mvp w buildMuseum) część typów w prywatnej sesji nadal się nie pojawi.
- **F-06 przyjęte** (`e78413f`): touch tylko przy `(pointer: coarse)`; laptop z panelem zostaje desktop. Vitest mobile 15/15, e2e mobile 1/1.
- **F-04 przyjęte** (`c6fe03b`): prywatny `buildMuseum` dokłada `buildMvpInputs` → week-168 / wall-of-days / hourglass w sesji lokalnej; share bez zmian. Vitest buildMuseum 7/7.
- **F-05 przyjęte** (`b5a0697`): katalog bez fałszywego „powrót do 3D” bez WebGL; mapa ustawia salę dopiero po udanym teleport. Poprawki E1-08 W1–W4 zamknięte.
- **2026-12-04 ~18:40 (ciągła praca MVP):** Etap 1 uznany za zamknięty. Fala A (6 agentów, D-028 Cursor Auto): World E2-10 Scale Room WOW; Designer E2-10d; Statistics E2-11 pizza/km; Frontend E2-12 Sala Przyszłości suwaki; Architect E2-14 presety jakości; Mobile E2-15 dostępność. Kolejka: E2-13 foto, E2-11b onboarding UI, E2-16 edycja seed, E2-21 build (bez publikacji), R-02, E2-17 QA. Rutyna OpenBot co 15 min: odbiór + następne zlecenia.
- **D-029:** prywatne `origin` GitHub; po każdym scaleniu `git push origin main` (bez force).
- **E2-10d przyjęte** (`cb35967`): `installations-mvp.md` v1.1 §6 — PBR/envMap, rig świateł Atrium/Scale, capy tris Low, 7 kadrów Foto. World E2-10 ma kontrakt.
- **E2-15 przyjęte** (`8a2cb3e`): `reducedMotion` → Scale/Future/Atrium; czułość Esc→desktop; a11y 8/8, mobile e2e 1/1.
- **E2-11 przyjęte** (`c807036`): Quick `pizza` + `km`, statistic-ids, object-wall; vitest 124 w zakresie. Zlecone E2-11b (Frontend UI). World: geometrie mesh pizza/kilometre jeśli brak.
- **E2-12 przyjęte** (`bd0ad37` z `d958f4e`): horyzonty 1/5/10/20/50 + suwak stawki → `futureScenario` (sesja); disclaimer EN/PL w panelu i HUD; podświetlenie filaru w FutureScenarioView. typecheck✓; futureScenarioSession + futureHorizonControls + a11y OK. Localization 2 fail = brak i18n pizza/km (E2-11b).
- **E2-14 przyjęte** (`dc8c61f`): QUALITY_PRESETS Low/Medium/High/Auto (cienie, DPR, instancing); menu + settingsStore; quality.test 111+.
- **E2-10 przyjęte** (`7f8057b`): Scale Room WOW (wybór nawyku → przemiana 0,9 s, spot 3300K), atrium sculpture z `layout.sculpture` + pierścienie; zmerge z E2-15 reducedMotion. typecheck✓; views+rendering+a11y 126.
- **Fala A zamknięta** (E2-10…E2-15). Zlecone: R-02 Reviewer; Frontend kończy E2-11b → potem E2-13.
- **E2-11b przyjęte** (`bdf555e`): Quick UI pizza/km + i18n EN/PL; localization + onboarding 13/13. Zlecone E2-13 (eksport zdjęcia).

## Pytania do użytkownika
- (brak)
- Uwaga techniczna: w Windows PowerShell 5.1 nie edytować plików `docs/` przez Get-Content/Set-Content (psuje UTF-8) — tylko edytorem/narzędziami plikowymi.
