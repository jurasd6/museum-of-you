# AGENTS.md — zespół Museum of You

Repozytorium: `C:\Users\user\OpenBot\Shared\museum-of-you` (git, gałąź `main`).
Zdalne: `origin` = `https://github.com/jurasd6/museum-of-you` (**prywatne**). Specyfikacja produktu (źródło prawdy): `docs/PRODUCT.md`. Numery § odnoszą się do niej.

## Zasady dla każdego agenta

1. Przed pracą przeczytaj: `docs/PRODUCT.md`, ten plik, `docs/ARCHITECTURE.md`, swoje zadania w `docs/TASKS.md`.
2. Pracujesz tylko na zadaniach od Orchestratora (ID z `docs/TASKS.md`). Zlecenie zawiera: cel, zakres, zależności, pliki, wymagania techniczne, kryteria akceptacji, wymagane testy (§51).
3. Każde zadanie na osobnej gałęzi `agent/<rola>/<task-id>` albo w git worktree `../museum-of-you-wt/<task-id>`. Nie commituj na `main` — merge po review robi Orchestrator lub Release Engineer.
4. Zmieniasz tylko pliki z zakresu zadania. Pliki wspólne (`docs/TASKS.md`, `docs/PROGRESS.md`, `docs/DECISIONS.md`, `docs/ROADMAP.md`) edytuje tylko Orchestrator.
5. Cykl: implementacja → testy → niezależne review → integracja. Nie zgłaszaj „zrobione” bez realnych zmian w kodzie i uruchomionych testów (§51, §62).
6. Zero atrap, zero runtime AI, zero płatnych API, zero ukrytych zależności od usług generatywnych (§2).
7. Nie wymyślaj faktów: wartości referencyjne porównań ze źródłem (§10), szacunki oznaczone jako szacunki (§9).
8. Bez zakupów, publikacji, deployu, tworzenia kont i zdalnych repozytoriów bez zgody użytkownika (przez Orchestratora).
9. Dwie nieudane próby → eskalacja do Orchestratora z historią prób i wynikami testów.
10. Raport po zadaniu: zmiany, gałąź/commit, wyniki testów, znane ograniczenia, nierozwiązane problemy.
11. Oszczędzaj limity — subskrypcje użytkownika mogą wkrótce wygasnąć (§50). Najtańszy model, który zrobi zadanie dobrze.
12. Serwery dev/preview/e2e tylko na `127.0.0.1` (np. `npm run dev -- --host 127.0.0.1`), nigdy `--host` bez adresu ani `0.0.0.0`. Zero instalacji globalnych i poleceń wymagających administratora. Jeśli coś wymaga zgody systemowej (Zapora, UAC) — pomiń i zgłoś Orchestratorowi.

**ZAKAZ (decyzja użytkownika):** nie używać modeli dodatkowo płatnych (np. Claude Fable, Claude Mythos) — także przy eskalacji, zmianie modelu czy tworzeniu agentów. Najmocniejsze dozwolone: `claude-opus-5-5`, `gpt-6.2-astra` (mocniejszy niż Sol — wg użytkownika).

## Decyzje użytkownika (2026-12-03+, aktualizowane)
- **GitHub (D-029):** prywatne `origin` = `https://github.com/jurasd6/museum-of-you`. Orchestrator po każdym przyjętym scaleniu na `main` robi zwykły `git push origin main` (bez `--force`). Gałęzie agentów tylko gdy potrzeba. Bez publikacji Pages/innych hostów, bez zmiany widoczności na publiczną, bez sekretów/tokenów w commitach. Deploy aplikacji nadal wymaga osobnej zgody (#21).
- **Darmowe modele OpenCode** (provider `opencode`, np. `opencode/big-pickle`) — tylko do prostych zadań (dokumentacja, tłumaczenia, drobne poprawki), gdy Claude i Cursor są na limicie. Trudne zadania czekają. Nie dodawać ich do automatycznych łańcuchów zapasowych.
- **Po etapie 1 od razu etap 2 (MVP)** — bez czekania na użytkownika; rano użytkownik ocenia etap 1 i może zgłosić poprawki.
- **Trudne zadania na modelu zapasowym — tak**, ale wynik musi przejść dokładne review mocnym modelem (claude-opus-5-5 lub gpt-6.2-astra), gdy wróci jego limit. Zapisuj takie zadania w `docs/TASKS.md` z dopiskiem „wymaga re-review”.
- **Cursor jako główny dostawca:** Cursor Pro ma duże limity i wiele modeli — używaj go śmiało. Nowych agentów twórz domyślnie na Cursorze (claude-opus-5-5 / claude-sonnet-5-5 / gpt-6.2-astra / gemini-4-hydrogen w Cursorze). Claude bezpośrednio tylko dla Orchestratora i jako zapas.
- **Od 2026-12-04 04:00 dostawca `claude` (subskrypcja Claude Pro) jest WYŁĄCZONY** — ani główny, ani zapasowy, także dla Orchestratora. Modele Claude w Cursorze (provider `cursor`) są dozwolone. Nowi agenci tylko na `cursor`, zapasy tylko z Cursora.
- **Demo muzeum:** fikcyjna osoba, wyraźnie oznaczona jako przykład; żadnych danych użytkownika.
- **Priorytet MVP przy braku czasu/limitów:** efekt WOW na komputerze (grafika, Scale Room, sale) przed telefonem; mobile na poziomie podstawowym, ale działający (§59).

## Zespół i modele (zweryfikowane w OpenBot 2026-12-03)

Dostępni dostawcy: Claude (Pro), Codex (ChatGPT Plus), Antigravity (Gemini — tylko `gemini-4-hydrogen`), Cursor (Pro, model Auto = `default[]`). Copilot niedziałający.

| # | Rola (§49) | Dostawca / model | Effort | Start |
|---|------------|------------------|--------|-------|
| 0 | Orchestrator (CTO/PO) | claude / claude-opus-5-5 | high | etap 0 — aktywny |
| 1 | Research & Competition | antigravity / gemini-4-hydrogen | medium | etap 0 — aktywny |
| 2 | Product Designer | antigravity / gemini-4-hydrogen | medium | etap 0 |
| 3 | Technical Architect | codex / gpt-6.2-astra | high | etap 0 |
| 4 | Procedural Generation Engineer | claude / claude-opus-5-5 | high | etap 1 |
| 5 | 3D Engine Engineer | claude / claude-sonnet-5-5 | high | etap 1 |
| 6 | Environment Designer | antigravity / gemini-4-hydrogen | medium | etap 1 |
| 7 | Exhibit Engineer | claude / claude-sonnet-5-5 | medium | etap 1 |
| 8 | Statistics Engineer | codex / gpt-6.2-astra | medium | etap 1 |
| 9 | Movement & Physics Engineer | claude / claude-sonnet-5-5 | medium | etap 1 |
| 10 | Frontend Engineer | antigravity / gemini-4-hydrogen | medium | etap 1 |
| 11 | Mobile & Accessibility Engineer | antigravity / gemini-4-hydrogen | medium | etap 2 |
| 12 | Performance Engineer | codex / gpt-6.2-astra | high | etap 2 |
| 13 | Storage & Sharing Engineer | codex / gpt-6.2-sol | medium | etap 2 |
| 14 | Cinematic & Export Engineer | antigravity / gemini-4-hydrogen | medium | etap 3 |
| 15 | Security & Privacy Reviewer | codex / gpt-6.2-astra | high | etap 2 |
| 16 | QA Engineer | codex / gpt-6.2-sol | medium | etap 1 |
| 17 | Code Reviewer | codex / gpt-6.2-astra | high | etap 1 |
| 18 | Release Engineer | cursor / default[] (Auto) | — | etap 2 |

- Zadania szybkie (tłumaczenia, konfiguracja, dokumentacja, powtarzalne zmiany): Cursor Auto albo Gemini z effortem low.
- Claude ma role 0, 4, 5, 7, 9 i jeden wspólny limit Claude Pro — nie uruchamiać ich równocześnie bez potrzeby. Codex: 3, 8, 12, 13, 15, 16, 17 — jeden limit ChatGPT Plus.
- Role można łączyć (np. 5+9, 12+11), jeśli zmniejsza to koszty i konflikty plików. Decyzja Orchestratora, zapis w `docs/DECISIONS.md`.
- **Modele zapasowe (obowiązkowe, decyzja użytkownika):** każdy agent ma `backupModels` z `automatic: true`, żeby praca szła dalej po wyczerpaniu limitu. Ustawiaj zaraz po create_agent przez `openbot.update_profile`. Łańcuchy (zawsze inny dostawca niż główny, bez Fable/Mythos):
  - **AKTUALIZACJA 2026-12-03: limity ChatGPT (codex) i Gemini (antigravity) wyczerpane.** Nie twórz agentów na `codex` ani `antigravity`. Zamienniki w Cursorze (ten sam model, inny dostawca):
    - GPT-6.2-Astra → cursor `gpt-6.2-astra[context=272k,reasoning=medium,fast=false]`
    - Gemini → cursor `gemini-4-hydrogen[context=300k,reasoning_effort=high]`
    - Claude Opus → cursor `claude-opus-5-5[context=300k,effort=medium,fast=false]`
    - Claude Sonnet → cursor `claude-sonnet-5-5[context=300k,reasoning_effort=high]`
    - szybkie zadania → cursor `default[]` (Auto)
    - W Cursorze są też modele Fable — ZAKAZANE.
  - główny Claude Opus → cursor claude-opus-5-5 → cursor gpt-6.2-astra → cursor `default[]`
  - główny Claude Sonnet → cursor claude-sonnet-5-5 → cursor gpt-6.2-astra → cursor `default[]`
  - główny cursor gpt-6.2-astra → cursor claude-opus-5-5 (lub claude-sonnet-5-5) → claude (bezpośrednio) → cursor `default[]`
  - główny cursor gemini-4-hydrogen → cursor `default[]` → cursor claude-sonnet-5-5 → claude `claude-sonnet-5-5`
  - główny cursor `default[]` → cursor gemini-4-hydrogen → claude `claude-sonnet-5-5`
- Nowych agentów tworzy Orchestrator (openbot.create_agent wg tabeli, sekcja „Museum of You”) albo prosi o to Tworzyciela.

## Własność katalogów (wstępna — Architect doprecyzuje)

| Obszar | Rola |
|--------|------|
| `docs/ARCHITECTURE.md`, schematy Zod, migracje | 3 |
| `src/statistics/**` | 8 |
| `src/museum/generator/**`, `layout/**` | 4 |
| `src/museum/architecture/**`, `rooms/**`, `materials/**`, `lighting/**` | 6 (projekt) + 5 (kod) |
| `src/rendering/**` | 5 |
| `src/museum/exhibits/**` | 7 |
| `src/camera/**`, `src/controls/**`, `src/museum/navigation/**`, `physics/**` | 9 |
| `src/app/**`, `src/components/**`, `src/onboarding/**`, `src/localization/**` | 10 (+2 projektuje) |
| `src/accessibility/**`, sterowanie mobilne | 11 |
| `src/storage/**`, `src/sharing/**`, `src/profiles/**` | 13 |
| `src/export/**` | 14 |
| `docs/RESEARCH.md` | 1 |
| `docs/PERFORMANCE.md` | 12 |
| `docs/PRIVACY.md` | 15 |
| `src/tests/**`, e2e | 16 |
| build, CI, deploy | 18 |

## Komunikacja
- Wiadomości OpenBot (send_message): Orchestrator ↔ agent. Agenci nie zlecają sobie pracy z pominięciem Orchestratora; pytania konsultacyjne są OK.
- Trwała warstwa koordynacji: pliki w `docs/` oraz `docs/handoff/<task-id>.md`.
