# Landing Page — Museum of You

Źródło wymagań: `docs/PRODUCT.md` §7, §40, §44, §47, §48; `docs/ROADMAP.md` Etap 2 #1–2; `docs/design/design-system.md`.  
Cel: W ciągu 5 sekund pokazać istotę produktu (chodzone muzeum 3D z własnych danych), bez długiego marketingowego lejka, bez rejestracji i bez „wyglądu AI”.

---

## 1. Układ i zasady kompozycji

- **Tło strony:** `#F7F6F2` (`color.light.bg.canvas`), bez gradientów i wzorów.
- **Maksymalna szerokość treści:** `1200px` (`margin: 0 auto`, padding boczny `24px` mobile / `48px` desktop).
- **Liczba sekcji:** dokładnie 4 zwięzłe bloki (maks. ~2 ekrany wysokości na desktopie):
  1. **Top Bar** (wysokość `64px`): znak + nazwa „Museum of You” po lewej; po prawej przełącznik języka `EN | PL` oraz (jeśli w IndexedDB istnieje zapisane muzeum) link tekstowy `Resume my museum` / `Wróć do muzeum`.
  2. **Hero (Split 50/50 desktop, stos mobile):**
     - Lewa kolumna: nagłówek (`Newsreader`, `type.display.xl`), podtytuł (`Inter`, `type.body.lg`), dwa przyciski CTA obok siebie, pod nimi jednolinijkowa informacja o prywatności i braku konta.
     - Prawa kolumna: **animowany podgląd muzeum** (kontener `16:10` lub `4:3`, `radius.md`, ramka `1px solid #DCD9D0`).
       - Tryb domyślny: lekka, nieinteraktywna mini-scena 3D (powolny przelot kamery po fragmencie Atrium / Sali Nawyków z profilu Demo) lub pre-renderowana pętla z własnego silnika.
       - Gdy `prefers-reduced-motion: reduce` lub brak WebGL: statyczny kadr wysokiej jakości z opisem `alt`.
  3. **3 Przykładowe eksponaty (pasek poziomy z podziałem `1px` bez ciężkich kart):**
     - Pokazują zasadę „mały obiekt ↔ ogromna skala” na danych przykładowego profilu Demo (wyraźnie oznaczone jako `Example profile · Estimate` / `Profil przykładowy · Szacunek`).
  4. **Prywatność i mechanika (3 krótkie kolumny) + minimalistyczna stopka:**
     - Krótkie wyjaśnienie procesu (1. Pytania 60–120 s → 2. Lokalne obliczenia → 3. Spacer po muzeum 3D) oraz jasna deklaracja local-first i braku rejestracji.
     - W stopce link do **Tekstowego katalogu Demo** (§47 fallback bez WebGL) oraz przełącznik wersji językowej.

---

## 2. Dokładne teksty UI (EN i PL)

Domyślny język to **EN** (D-009). Wszystkie klucze trafiają do `src/localization/`.

| Klucz | EN (źródło §7) | PL |
|---|---|---|
| `landing.hero.title` | **What if your entire life was a museum?** | **A gdyby całe Twoje życie było muzeum?** |
| `landing.hero.subtitle` | **Turn your habits, memories and everyday moments into a unique 3D museum you can actually explore.** | **Zamień swoje nawyki, wspomnienia i codzienne chwile w unikalne muzeum 3D, po którym możesz chodzić.** |
| `landing.cta.primary` | **Build My Museum** | **Zbuduj moje muzeum** |
| `landing.cta.secondary` | **Explore a Demo Museum** | **Zwiedź muzeum demo** |
| `landing.hero.trust` | Runs locally in your browser. No account, no sign-up, zero runtime AI. | Działa lokalnie w przeglądarce. Bez konta, bez rejestracji, zero AI w tle. |
| `landing.preview.caption` | Live preview · Modern Gallery (Demo Profile) | Podgląd na żywo · Modern Gallery (profil demo) |
| `landing.exhibits.heading` | From numbers to physical space | Od liczb do fizycznej przestrzeni |
| `landing.exhibits.badge` | Example profile | Profil przykładowy |
| `landing.exhibit.1.title` | 5,114 Coffee Cups | 5 114 filiżanek kawy |
| `landing.exhibit.1.desc` | 2 cups a day from age 18 to 25 — arranged on a 12-meter gallery wall. | 2 filiżanki dziennie od 18. do 25. roku życia — ustawione na 12-metrowej ścianie galerii. |
| `landing.exhibit.2.title` | The 168-Hour Week | Tydzień 168 godzin |
| `landing.exhibit.2.desc` | Sleep, work, screens, and overlap mapped as walkable architectural blocks. | Sen, praca, ekrany i nakładanie się zajęć jako przestrzenne bloki do przejścia. |
| `landing.exhibit.3.title` | Screen Corridor | Korytarz ekranów |
| `landing.exhibit.3.desc` | Daily screen hours turned into illuminated frames along a gallery hall. | Dzienne godziny przed ekranem zamienione w podświetlone ramy wzdłuż sali. |
| `landing.privacy.1.title` | Local-first by design | Domyślnie lokalnie |
| `landing.privacy.1.body` | Your answers stay in your browser (IndexedDB). Export or delete anytime. | Twoje odpowiedzi zostają w przeglądarce (IndexedDB). Eksport i usunięcie w dowolnej chwili. |
| `landing.privacy.2.title` | No registration | Bez rejestracji |
| `landing.privacy.2.body` | Start in 60 seconds without an email, password, or external account. | Zacznij w 60 sekund bez e-maila, hasła i zewnętrznych kont. |
| `landing.privacy.3.title` | Transparent math | Jawne obliczenia |
| `landing.privacy.3.body` | Every exhibit shows whether a number is a fact, calculation, or estimate. | Każdy eksponat pokazuje, czy liczba jest faktem, obliczeniem czy szacunkiem. |
| `landing.footer.a11y` | Open accessible text catalog (Demo) | Otwórz tekstowy katalog (Demo) |

---

## 3. Wireframe ASCII — Desktop (`≥ 1024px`)

```text
+----------------------------------------------------------------------------+
| [■] Museum of You                      [Resume my museum]     [ EN | PL ]  |
+----------------------------------------------------------------------------+
|                                                                            |
|  What if your entire life              +--------------------------------+  |
|  was a museum?                         |                                |  |
|                                        |   [ Animowany podgląd 3D ]     |  |
|  Turn your habits, memories and        |   powolny przelot przez Atrium |  |
|  everyday moments into a unique        |   i Salę Nawyków               |  |
|  3D museum you can actually explore.   |                                |  |
|                                        +--------------------------------+  |
|  [ Build My Museum ]  [ Explore a Demo Museum ]                            |
|  Runs locally · No sign-up · Zero runtime AI   Live preview · Demo Profile |
|                                                                            |
+----------------------------------------------------------------------------+
|  FROM NUMBERS TO PHYSICAL SPACE                        [Example profile]   |
|  ------------------------------------------------------------------------  |
|  5,114 Coffee Cups         | The 168-Hour Week       | Screen Corridor     |
|  2 cups/day from age 18–25 | Sleep, work & overlap   | Daily screen hours  |
|  on a 12m gallery wall.    | as walkable blocks.     | as gallery frames.  |
+----------------------------------------------------------------------------+
|  Local-first by design     | No registration         | Transparent math    |
|  Stays in IndexedDB.       | Start in 60s, no email. | Fact / Calc / Est.  |
+----------------------------------------------------------------------------+
|  Museum of You · Local-first 3D     Open accessible text catalog (Demo)    |
+----------------------------------------------------------------------------+
```

---

## 4. Wireframe ASCII — Mobile (`360px – 430px`)

```text
+------------------------------------+
| [■] Museum of You       [EN | PL]  |
+------------------------------------+
|                                    |
| What if your entire life           |
| was a museum?                      |
|                                    |
| Turn your habits, memories and     |
| everyday moments into a unique     |
| 3D museum you can actually         |
| explore.                           |
|                                    |
| [       Build My Museum        ]   |
| [    Explore a Demo Museum     ]   |
|                                    |
| Runs locally · No sign-up · No AI  |
|                                    |
| +--------------------------------+ |
| |   [ Animowany podgląd 3D ]     | |
| |   (lub statyczny kadr)         | |
| +--------------------------------+ |
| Live preview · Demo Profile        |
|                                    |
+------------------------------------+
| FROM NUMBERS TO PHYSICAL SPACE     |
| [Example profile]                  |
| ---------------------------------- |
| 5,114 Coffee Cups                  |
| 2 cups/day from age 18–25...       |
| ---------------------------------- |
| The 168-Hour Week                  |
| Sleep, work & overlap...           |
| ---------------------------------- |
| Screen Corridor                    |
| Daily screen hours...              |
+------------------------------------+
| Local-first · No registration      |
| Transparent math (Fact/Calc/Est)   |
|                                    |
| Open accessible text catalog       |
+------------------------------------+
```

---

## 5. Zachowanie przycisków

- **Build My Museum** (`#161615` tło, `#F7F6F2` tekst, `44px` wysokości, `radius.sm`): otwiera `/onboarding/quick`.
- **Explore a Demo Museum** (`transparent` tło, `1px solid #9E9B93`, `#161615` tekst, `44px` wysokości): ładuje deterministyczny profil Demo (oznaczony jako przykładowy) i wchodzi prosto do widoku 3D w Atrium.
- **Resume my museum** (widoczny tylko gdy istnieje zapis w IndexedDB): wczytuje ostatnio zapisane muzeum bez ponownego onboardingu.
