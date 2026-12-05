# DECISIONS.md

## D-001 — Modele i dostawcy (2026-12-03)
Sprawdzone w OpenBot: Claude (opus-5-5, sonnet-5-5, haiku-5-5), Codex (gpt-6.2-astra — najmocniejszy wg użytkownika, gpt-6.2-sol), Antigravity (gemini-4-hydrogen jedyny), Cursor (Auto i in.). Zakaz modeli dodatkowo płatnych (Fable, Mythos). Przydział ról w `AGENTS.md`.

## D-002 — Środowisko (audyt 2026-12-03)
Jest: Node 24.14, npm 11.9, git 2.53, gh (zalogowany na konto użytkownika). Brak: pnpm, Docker. Hosting docelowy statyczny (GitHub Pages / Cloudflare Pages) — publikacja i zdalne repo tylko po zgodzie użytkownika.

## D-003 — Repozytorium
`C:\Users\user\OpenBot\Shared\museum-of-you`, lokalne git. Poprzedni projekt WhatIf (`Shared\whatif`) wstrzymany decyzją użytkownika; nie korzystać.

## D-004 — Zakres MVP (E0-02, Orchestrator, 2026-12-03)
Zakres etapu 1 i 2 w `docs/ROADMAP.md`. Slice: atrium + Sala Czasu, Nawyków, Cyfrowa. MVP: + Sala Przyszłości i The Scale Room, ≥15 typów eksponatów (lista w ROADMAP). Sale Snu/Muzyki/Podróży itd. — etap 4.

## D-005 — Jedno piętro, jeden styl w MVP
Generator MVP tworzy układ jednopiętrowy (bez windy/schodów), styl wyłącznie Modern Gallery (§12, §13). Wielopiętrowość po ustabilizowaniu generatora.

## D-006 — Kolizje bez silnika fizyki w MVP
Ruch po płaskiej podłodze → kolizje 2D (siatka/AABB z layoutu) jako czysta, testowalna funkcja. Rapier tylko jeśli pojawi się potrzeba (np. schody, dynamiczne obiekty). Odwracalne.

## D-007 — npm jako menedżer pakietów
Brak pnpm w środowisku; npm + `package-lock.json`.

## D-008 — Geometria proceduralna, bez zewnętrznych modeli w slice
Eksponaty i architektura w etapie 1 z geometrii proceduralnej i materiałów kodowych (brak problemów licencyjnych, mały bundle). Modele glTF tylko z jasną licencją, od etapu 2.

## D-010 — Worktree na agenta, main w głównym katalogu
Główny katalog repo zawsze na `main` (edytuje Orchestrator: dokumenty koordynacyjne, merge). Każdy agent pracuje w `..\museum-of-you-wt\<task-id>` na gałęzi `agent/<rola>/<task-id>`. Role 3 i 18 (szkielet repo, E0-05) połączone na etap 0 — Architekt zna kontrakty, brak przekazania.

## D-011 — Bramka oryginalności zaliczona (2026-12-03)
E0-01: nie znaleziono bezpośredniego odpowiednika (FPP + proceduralne muzeum z nawyków + fizyczna skala, local-first). Kontynuujemy bez pytania użytkownika. Nie twierdzimy „pierwszy na świecie” (§5). Wyróżnik do eksponowania: The Scale Room.

## D-012 — Determinizm generatora v1 (propozycja Architekta, przyjęta)
Seed = FNV-1a 32 z bajtów UTF-16LE kanonicznego JSON odpowiedzi + dnia odniesienia `asOf`; PRNG Mulberry32; seed zapamiętany przy edycji. Zmiana PRNG, kolejności losowań, katalogu modułów lub reguł grupowania → podniesienie generatorVersion.

## D-013 — Trzy niezależne wersje
`schemaVersion` (kształt danych), `generatorVersion` (algorytm), `formatVersion` (opakowanie linku). Migracje N→N+1 czyste i walidowane.

## D-014 — Share v0
Publiczna projekcja (wybrane sale i statystyki, osobny seed), JSON → gzip → base64url we fragmencie `#m=0.<gen>.<data>`. Limity: 8192 znaki całego URL, 64 KiB po rozpakowaniu, sprawdzane przed i w trakcie dekompresji. Bez zdjęć i prywatnego profilu. Nie jest szyfrowaniem — komunikat dla użytkownika.

## D-015 — Obsada etapu 1 i limit Claude
Role 5+7+9 połączone w jednego agenta Claude Sonnet („Museum World”) na slice — wspólne pliki sceny, eksponatów i ruchu, brak konfliktów. Agenci Claude (World, Generator) pracują po kolei: E1-02 → E1-03 → E1-04. Codex (Architect, Statistics, QA, Reviewer) i Gemini (Frontend) równolegle.

## D-016 — Stos npm (E0-05)
React 19.3.1, R3F 9.8.2, Three 0.187.0, Vite 8.4.1, TS 6.0.3 (TS 7 poza zakresem typescript-eslint), Tailwind 4.3.5, Zod 4.6.7, Vitest 5.1.2, Playwright 1.65.2. Drei, Zustand, Dexie, RTL — dodawane przy pierwszym użyciu (wersje sprawdzone w ARCHITECTURE §9).

## D-017 — Identyfikatory statystyk slice'a
Wspólny kontrakt ról 3/4/7/8 (stała w `src/core`, dodaje Architekt w E1-00). Sumy za życie: `coffee.total`, `tea.total`, `water.total`, `reading-pages.total`, `steps.total` (sztuki), `sleep.hours`, `work-study.hours`, `screen.hours`, `music.hours`, `movement.hours` (godziny), `life.days` (dni od urodzenia do asOf, zwykle estimate). Stawki dzienne: `<activity>.rate`. Pochodne: `<id>.years` itp. dopuszczalne, ale eksponaty slice'a wiążą się tylko z powyższymi. Brak danych → brak statystyki (nie zero).

## D-018 — Sumy bez znanego początku aktywności
Quick nie pyta o początek pracy/nauki, ekranu, muzyki i ruchu. Dla nich nie liczymy sumy za życie — statystyka `<activity>.year-hours` (godziny w roku przy obecnym tempie, kind `calculated`, 365,25 dnia). `<activity>.hours` tylko gdy początek jest znany. Wyjątek: `sleep.hours` jako `estimate` od urodzenia do asOf przy obecnej długości snu, z ujawnionym założeniem. Nawyki z polem „od wieku” (kawa, herbata, woda, strony, kroki): suma od podanego wieku; bez wieku startu — tylko `.rate` i `.year-total`. Eksponaty licznika wybierają `.hours`, a w razie braku `.year-hours`.

## D-019 — Zmiana dostawców: koniec limitów codex i antigravity (2026-12-03, decyzja użytkownika)
Limity ChatGPT (codex) i Gemini (antigravity) wyczerpane. Pracujemy na Claude i Cursorze (te same modele przez Cursor Pro). Przestawieni: Architect, Statistics → cursor gpt-6.2-astra; Frontend, Designer, Researcher → cursor gemini-4-hydrogen; Orchestrator, World → claude (zapasy w Cursorze). Nowi agenci tylko na `claude` lub `cursor`; id modeli i łańcuchy zapasowe w AGENTS.md („Modele zapasowe”). Modele Fable dostępne w Cursorze — ZAKAZANE (jak Fable/Mythos w Claude). Plan obsady: Generator (4) claude-opus-5-5; QA (16) i Reviewer (17) cursor gpt-6.2-astra. Limit Cursora też jest wspólny — nie uruchamiać wielu agentów Cursora naraz bez potrzeby.

## D-020 — Ustalenia E1-02 (moduły, eksponaty, kolizje)
Gniazdo modułu = 4 m siatki, portal 3,2 × 3,2 m wyśrodkowany na gnieździe (`portalBounds`). Progi skali ściany przedmiotów domyślnie wg art direction (≤16 single; ≤2000 1:1; ≤20 000 po 10; ≤200 000 po 1000; dalej po 10 000…, maks. ~2000 modeli); grupa 100 tylko jako jawny parametr. `geometry` dla osi życia i licznika = id typu, ustawia Generator. Narożniki przeszkód kwadratowe (AABB + promień 0,45 m); zablokowany start → movePlayer zwraca `from`, kontroler resetuje do spawnu. Obrysy modułów prostokątne w slice. Woda liczona w szklankach (count), 1 model = 1 szklanka.

## D-021 — Tryb nocny, praca autonomiczna (2026-12-03, decyzja użytkownika)
1. Nic zdalnie: bez repo GitHub, publikacji i deployu — wszystko lokalnie.
2. Gdy Claude i Cursor są na limicie: darmowe modele OpenCode (np. `opencode/big-pickle`) tylko do prostych zadań (docs, tłumaczenia, drobne poprawki); trudne zadania czekają. OpenCode nie trafia do automatycznych zapasów.
3. Po zamknięciu etapu 1 od razu rozpisać i rozpocząć etap 2 (MVP), bez czekania na użytkownika; użytkownik oceni etap 1 rano.
4. Trudne zadania (generator, scena 3D) mogą iść na modelu zapasowym, ale w TASKS.md dostają oznaczenie „wymaga re-review” i dokładne review mocnym modelem (claude-opus-5-5 lub gpt-6.2-astra) po powrocie limitu.
Pytania wymagające decyzji użytkownika → `docs/PROGRESS.md`, nagłówek „Pytania do użytkownika”; reszta pracy idzie dalej.

## D-022 — Demo i priorytet MVP (2026-12-03, decyzja użytkownika)
5. Demo muzeum („Explore a Demo Museum”): fikcyjna osoba, wyraźnie oznaczona jako przykład, bez danych użytkownika.
6. Przy braku czasu/limitów priorytet ma efekt WOW na komputerze (grafika Modern Gallery, The Scale Room, sale) przed telefonem. Mobile — poziom podstawowy wg §59, dopracowanie później.

## D-023 — Bez okien systemowych w nocy
Serwery dev/preview/e2e wyłącznie na 127.0.0.1 (Playwright już tak działa: port 4176), nigdy `--host` bez adresu ani 0.0.0.0. Bez instalacji globalnych i poleceń administratora. Coś wymaga zgody systemowej → pominąć, wpisać w PROGRESS „Pytania do użytkownika”. Zasada nr 12 w AGENTS.md.

## D-024 — Rola 13 łączona z 8 na MVP
Storage & Sharing (src/storage, src/sharing, src/profiles) przejmuje agent Museum Statistics — zna schematy core i kontrakty statystyk (projekcja publiczna share wymaga wiedzy o inputs statystyk). Brak konfliktu plików z innymi agentami.

## D-025 — Konwencje layoutu (E1-03)
yaw = Object3D.rotation.y, przód modelu = +Z. position y = 0 to podłoga; wysokość oczu (1,65 m) dodaje kamera. Nadproże nad portalem (od door.height = 3,2 m) rysuje renderer. Szczegóły: `docs/handoff/E1-03.md`.

## D-026 — Wyłączenie dostawcy claude od 2026-12-04 04:00 (decyzja użytkownika)
Od tej chwili ani główny model, ani zapas żadnego agenta nie korzysta z dostawcy `claude`; modele Claude tylko przez `cursor`. Łańcuchy zapasowe agentów Generator, Statistics, Frontend, World i Reviewer przestawione na same modele Cursora (2026-12-03). Code Reviewer (17, z rolą 15 na MVP) powołany na cursor gpt-6.2-astra.

## D-027 — Port e2e zależny od worktree
`playwright.config.ts` wylicza port 4200–4899 z hasha katalogu (nadpisanie: `E2E_PORT`), tylko 127.0.0.1 — równoległe e2e agentów w różnych worktree nie kolidują.

## D-028 — Tryb oszczędny od 4 grudnia 2026
Claude nieużywany (limit użytkownika). W Cursorze: composer-2.5 / Auto. Codex: astra/sol low–medium. Max 2–6 agentów naraz; e2e/build głównie przy odbiorze. Zakaz Fable/Mythos i dodatkowo płatnych modeli.

## D-029 — Prywatne origin GitHub + push po scaleniu
`origin` = `https://github.com/jurasd6/museum-of-you` (prywatne). Po każdym przyjętym i scalonym zadaniu Orchestrator: `git push origin main` (bez `--force`). Gałęzie `agent/*` tylko gdy potrzeba. Nie zmieniać widoczności na publiczną; nie publikować Pages ani innych hostów bez zgody; nie commitować sekretów/tokenów. Zapisane też w `AGENTS.md`.

## D-009 — Język interfejsu
EN domyślny (rynek globalny), PL od MVP. Teksty wyłącznie w plikach tłumaczeń (§48). Dokumentacja projektu i komunikacja zespołu po polsku.

## D-030 (2026-12-04) Max 2 agentów naraz
Komputer użytkownika przeciążony: maks. 2 agentów równolegle (zmiana względem D-028). Kolejka: 1) czarne paski nad drzwiami + usunięcie tabliczek z atrium (World E3-15), 2) opisy wystaw (Frontend E3-18), 3) E3-12 i szlify, 4) Reviewer E3-14. Ciężkie komendy (pełny vitest, e2e, build) tylko przy odbiorze, po jednej naraz; bez dodatkowych serwerów dev; modele bez zmian.

## D-031 (2026-12-05) Równoległa praca zespołu
Użytkownik zniósł limit liczby pracujących agentów i wymóg wyłączności przy testach oraz budowaniu aplikacji z D-030. Główne modele GPT pozostają zgodne z ustawieniami użytkownika. Tworzyciel zgłosił ustawienie DeepSeek V4.1 Flash Free jako automatycznego modelu zapasowego dla dziesięciu agentów. Najpierw odbieramy poprawki funkcjonalne, następnie dopracowujemy wygląd wszystkich sal, eksponatów, opisów i interfejsu. Publikacja wymaga osobnej zgody.
