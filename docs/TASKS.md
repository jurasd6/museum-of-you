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
| E1-00 | Kontrakt Quick: rozszerzenie ProfileInput (zainteresowania, podrĂłĹĽe, nakĹ‚adanie aktywnoĹ›ci), katalog pytaĹ„ Quick (`src/core/quick.ts`) + czysta funkcja odpowiedzi â†’ ProfileInput, testy | 3 Architect | E0-05 | in-progress |
| E1-01 | S1 Life Statistics Engine (`src/statistics/`) + biblioteka porĂłwnaĹ„ v0 ze ĹşrĂłdĹ‚ami | 8 Statistics | E1-00 | todo |
| E1-02 | S3/S4 faza A: czyste katalogi moduĹ‚Ăłw (`museum/architecture`, `rooms`), definicje 3 typĂłw eksponatĂłw (`museum/exhibits/definitions`), `movePlayer` (`museum/physics`) + testy | 5+7+9 World | E0-05 | in-progress |
| E1-03 | S2 Generator: makeConfig, generateLayout, validateLayout, fallback, mapa, siatka kolizji | 4 Generator | E1-01 (typy), E1-02 | todo |
| E1-04 | S3/S4 faza B: scena R3F z layoutu, materiaĹ‚y i Ĺ›wiatĹ‚o Modern Gallery, widoki 3 eksponatĂłw + tabliczki, kontroler desktop (Pointer Lock, WASD, Shift, E, Esc), kamera, powrĂłt do atrium | 5+7+9 World | E1-03 | todo |
| E1-05 | S5 faza A: landing, Quick onboarding (9 krokĂłw, pomijanie), i18n EN/PL, powĹ‚oka aplikacji i stan sesji | 10 Frontend | E1-00 (onboarding) | in-progress |
| E1-06 | S5 faza B: integracja przebiegu odpowiedzi â†’ statystyki â†’ generator â†’ scena â†’ panel eksponatu | 10 Frontend | E1-01, E1-03, E1-04, E1-05 | todo |
| E1-07 | QA: e2e przejĹ›cia slice'a (3 sale, ruch kamery, panel), testy przekrojowe | 16 QA | E1-06 | todo |
| E1-08 | NiezaleĹĽne code review slice'a | 17 Reviewer | E1-06 | todo |

Bramka zamkniÄ™cia etapu 1: DoD z ROADMAP, Orchestrator sam uruchamia `npm ci`, typecheck, lint, test, build, test:e2e i przechodzi slice w przeglÄ…darce.

## Etap 2 â€” MVP (Â§54) Â· Etap 3 (Â§55) Â· Etap 4 (Â§56) Â· Etap 5 (Â§57)
Rozpisuje Orchestrator po zamkniÄ™ciu etapu 1. Znane: code-splitting bundla (1,14 MB, ostrzeĹĽenie Vite) â€” Performance w etapie 2.
