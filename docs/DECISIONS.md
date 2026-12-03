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

## D-009 — Język interfejsu
EN domyślny (rynek globalny), PL od MVP. Teksty wyłącznie w plikach tłumaczeń (§48). Dokumentacja projektu i komunikacja zespołu po polsku.
