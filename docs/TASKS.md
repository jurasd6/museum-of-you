# TASKS.md — backlog Museum of You

Status: `todo` · `in-progress` · `review` · `done` · `blocked`. Edytuje tylko Orchestrator.

## Etap 0 — Research i fundamenty (§52)

| ID | Zadanie | Rola | Zależy od | Status |
|----|---------|------|-----------|--------|
| E0-01 | Research konkurencji i oryginalności (§5) → `docs/RESEARCH.md` z tabelą konkurencji | 1 | — | done (bramka §5: brak bezpośredniego odpowiednika) |
| E0-02 | Zakres MVP i vertical slice, priorytety, decyzje produktowe → `docs/ROADMAP.md` | 0 | — | done |
| E0-03 | Architektura, struktura `src/`, wersjonowane schematy danych (§42–43), interfejsy modułów, kontrakt generator ↔ renderer → `docs/ARCHITECTURE.md` | 3 | E0-02 | in-progress (`agent/architect/E0-03`) |
| E0-04 | UX onboardingu Quick Museum, landing, HUD, design system v0, art direction Modern Gallery (§7, §8, §13, §44) → `docs/design/` | 2 | E0-02 | in-progress (`agent/designer/E0-04`) |
| E0-05 | Weryfikacja kompatybilności bibliotek i szkielet repo (Vite + TS strict + Tailwind + ESLint + Vitest + Playwright), schematy Zod, PRNG | 3 | E0-03 | in-progress (razem z E0-03) |
| E0-06 | Lista zadań etapu 1 (vertical slice §53) z AC i właścicielami | 0 | E0-03, E0-04 | todo |

Bramka (§5): jeśli E0-01 znajdzie bezpośredni odpowiednik głównej mechaniki — Orchestrator informuje użytkownika przed kosztowną implementacją (etap 1).

## Etap 1 — Vertical slice (§53) · Etap 2 — MVP (§54) · Etap 3 — Viral (§55) · Etap 4 (§56) · Etap 5 (§57)
Rozpisuje Orchestrator po E0-06.
