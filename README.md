# Museum of You

Lokalny szkielet aplikacji generującej muzeum w przeglądarce. Po uruchomieniu widać proceduralny sześcian na scenie R3F. Kontrakty danych i plan pierwszego zwiedzalnego muzeum opisuje [architektura](docs/ARCHITECTURE.md).

## Praca równoległa

Każdy agent zakłada własny worktree w `..\museum-of-you-wt\<task-id>`. Główny katalog pozostaje na `main`. Poniższe polecenia uruchom z głównego katalogu repo po podmianie roli i identyfikatora zadania.

```powershell
git worktree add -b "agent/<rola>/<task-id>" "../museum-of-you-wt/<task-id>" main
Set-Location "../museum-of-you-wt/<task-id>"
```

Instalację, edycje, testy i commity wykonuj w katalogu zadania.

## Uruchomienie

Node.js 24.x, npm 11.x. Sprawdzono na Windows z Node 24.14.0 i npm 11.9.0. Instalacja pobiera pakiety, a test przeglądarkowy wymaga lokalnej binarki Chromium dostarczanej przez Playwright. Scena korzysta z WebGL 2.

```sh
npm ci
npx playwright install chromium
npm run dev
```

Otwórz adres lokalny wypisany przez Vite. Na świeżym Linuksie zależności systemowe przeglądarki można doinstalować poleceniem `npx playwright install --with-deps chromium`.

| Komenda | Wynik |
|---|---|
| `npm run dev` | Serwer lokalny z odświeżaniem zmian |
| `npm run typecheck` | Strict TS dla rdzenia bez DOM, następnie dla całego projektu |
| `npm run lint` | ESLint wraz z granicami importów |
| `npm test` | Testy schematów, przykładowej migracji i seeda w Node |
| `npm run build` | Kontrola typów i statyczny build w `dist/` |
| `npm run preview` | Lokalny podgląd po zbudowaniu |
| `npm run test:e2e` | Playwright uruchamia własny Vite na wolnym porcie 4176, sprawdza scenę w Chromium i zamyka serwer |

Wersje są przypięte w `package-lock.json`. Schematy importuje się z `src/core/schema`, sygnatury przyszłych modułów z `src/core/contracts.ts`. Własność plików i zakres produktu określają [zasady zespołu](AGENTS.md) i [roadmapa](docs/ROADMAP.md).
