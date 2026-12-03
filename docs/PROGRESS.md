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

## Pytania do użytkownika
- (brak)
- Uwaga techniczna: w Windows PowerShell 5.1 nie edytować plików `docs/` przez Get-Content/Set-Content (psuje UTF-8) — tylko edytorem/narzędziami plikowymi.
