# Design System v0 — Museum of You

Wersja: 0.1 (Etap 0 / E0-04)  
Źródło wartości maszynowych: [`tokens.json`](./tokens.json)  
Zasada nadrzędna (§44 `docs/PRODUCT.md`): **Najważniejszym elementem wizualnym jest muzeum, a nie interfejs.** Interfejs ma być architektoniczny, powściągliwy, czytelny i pozbawiony typowych ozdobników „aplikacji AI” (brak dekoracyjnych gradientów, brak neonów, brak wszechobecnych zaokrąglonych kart i dashboardowych widżetów).

---

## 1. Zasady wizualne (anty-„AI look”)

1. **Powierzchnie zamiast kart:** Tam, gdzie wystarczą odstępy i cienka linia podziału (`1px solid`), nie zamykamy treści w obramowanych kartach z cieniem.
2. **Ostre i umiarkowane promienie:** Maksymalny promień kontenera to `6px` (`--radius-md`). Jedynym wyjątkiem są elementy ze swej natury koliste (kropka celownika, wirtualny joystick, przełącznik typu toggle).
3. **Brak gradientów dekoracyjnych:** Kolory powierzchni są płaskie (lub w HUD półprzezroczyste z rozmyciem tła 3D).
4. **Kolor służy informacji:** Akcenty barwne oznaczają wyłącznie akcję główną, fokus klawiatury albo status pewności danych (`fact` / `calculated` / `estimate`).

---

## 2. Typografia

Wszystkie fonty są dystrybuowane na licencji **SIL Open Font License 1.1 (OFL-1.1)** i muszą być **self-hostowane** w `public/fonts/` (w formacie `.woff2`) — bez zewnętrznych zapytań do Google Fonts w runtime (zgodnie z zasadą local-first i prywatności, §40).

| Rola | Font | Licencja | Zastosowanie | Zestaw znaków |
|---|---|---|---|---|
| **Display / Editorial** | **Newsreader** (Production Type) | SIL OFL 1.1 | Nagłówek landingu, nazwy sal w atrium, tytuły eksponatów w panelu | Latin + Latin Extended (PL: `ąęćłńóśźż`) |
| **UI / Body** | **Inter** (Rasmus Andersson) | SIL OFL 1.1 | Interfejs, formularze onboardingu, opisy eksponatów, HUD, menu | Latin + Latin Extended (PL) |
| **Mono / Data** | **JetBrains Mono** (JetBrains) | SIL OFL 1.1 | Wartości liczbowe statystyk (`tabular-nums`), metody obliczeń, skróty klawiszowe (`WASD`, `E`, `M`) | Latin + Latin Extended |

Stosy awaryjne (fallback):
- Display: `'Newsreader', Georgia, 'Times New Roman', serif`
- UI: `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`
- Mono: `'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace`

### Skala rozmiarów

| Token | Rozmiar | Line-height | Weight | Tracking | Zastosowanie |
|---|---|---|---|---|---|
| `type.display.xl` | `clamp(2.25rem, 4.5vw, 3.75rem)` (36–60px) | `1.08` | `400` | `-0.02em` | Główny nagłówek landingu |
| `type.display.lg` | `2rem` (32px) | `1.15` | `400` | `-0.015em` | Tytuł muzeum, nagłówki sekcji |
| `type.display.md` | `1.5rem` (24px) | `1.25` | `500` | `-0.01em` | Nazwa eksponatu w panelu, nagłówek kroku onboardingu |
| `type.heading.sm` | `1.125rem` (18px) | `1.35` | `600` | `-0.005em` | Podtytuły sekcji, nazwy sal na mapie |
| `type.body.lg` | `1.125rem` (18px) | `1.55` | `400` | `0` | Podtytuł landingu, lead |
| `type.body.md` | `1rem` (16px) | `1.55` | `400` | `0` | Standardowy tekst UI, pytania onboardingu |
| `type.body.sm` | `0.875rem` (14px) | `1.5` | `400` | `0` | Opisy pomocnicze, metody obliczeń, HUD tooltipy |
| `type.caption` | `0.75rem` (12px) | `1.4` | `500` | `0.02em` | Etykiety statusu, skróty klawiszowe, źródła |
| `type.stat.hero` | `clamp(2rem, 3vw, 2.75rem)` (32–44px) | `1.05` | `500` | `-0.02em` | Główna liczba eksponatu (`font-variant-numeric: tabular-nums`) |

---

## 3. Kolory i kontrast (WCAG AA)

System używa dwóch kontekstów powierzchni:
1. **Context Light (Galeria / Papier muzealny):** Landing, onboarding, katalog tekstowy, modalne ustawienia.
2. **Context Dark Glass (HUD 3D):** Nakładki wyświetlane bezpośrednio na scenie 3D podczas zwiedzania.

### Context Light

| Token | Hex | Rola |
|---|---|---|
| `color.light.bg.canvas` | `#F7F6F2` | Główne tło strony (ciepły alabaster) |
| `color.light.bg.surface` | `#FFFFFF` | Powierzchnia kontrolek, aktywne pola formularza |
| `color.light.bg.subtle` | `#ECEAE4` | Sekcje wtórne, tło podglądu, nieaktywne paski |
| `color.light.border.subtle` | `#DCD9D0` | Linie podziału, obramowania wejściowe |
| `color.light.border.strong` | `#9E9B93` | Obramowania w stanie hover / aktywne granice |
| `color.light.text.primary` | `#161615` | Nagłówki i tekst główny |
| `color.light.text.secondary` | `#52514E` | Opisy, podtytuły, treść pomocnicza |
| `color.light.text.muted` | `#6B6964` | Metadane, etykiety osi, podpowiedzi |
| `color.light.accent.primary` | `#161615` | Tło głównego przycisku CTA (tekst `#F7F6F2`) |
| `color.light.accent.warm` | `#7A4E1D` | Akcent architektonicznego mosiądzu (linki, wyróżnienia) |
| `color.light.focus` | `#1D568A` | Pierścień fokusu klawiatury (`2px` + `2px` offset) |

### Context Dark Glass (HUD na scenie 3D)

| Token | Wartość | Rola |
|---|---|---|
| `color.hud.bg.glass` | `rgba(20, 20, 19, 0.84)` | Tło paneli HUD (`backdrop-filter: blur(12px)`) |
| `color.hud.bg.solid` | `#141413` | Fallback bez `backdrop-filter` / tryb niskiej jakości |
| `color.hud.border` | `rgba(247, 246, 242, 0.16)` | Cienka krawędź panelu HUD |
| `color.hud.text.primary` | `#F7F6F2` | Tekst główny w HUD |
| `color.hud.text.secondary` | `#B8B5AE` | Tekst drugorzędny, skróty klawiszowe |
| `color.hud.reticle` | `rgba(247, 246, 242, 0.85)` | Celownik centralny (z obwódką `1px rgba(20,20,19,0.5)`) |

### Semantyka danych (§9) i stany

| Token | Tekst / Ikona | Tło badge | Zastosowanie |
|---|---|---|---|
| `color.status.fact` | `#1E6B4B` | `#EAF4EF` | Dane podane bezpośrednio przez użytkownika (`fact`) |
| `color.status.calculated` | `#1D568A` | `#EBF2F8` | Wartość obliczona matematycznie (`calculated`) |
| `color.status.estimate` | `#8A5314` | `#FBF3E8` | Szacunek lub scenariusz (`estimate`) |
| `color.status.danger` | `#A62626` | `#FCEEEE` | Ostrzeżenia, usuwanie danych, błędy walidacji |

### Zweryfikowane pary kontrastu (WCAG 2.1 AA: ≥ 4.5:1 tekst, ≥ 3.0:1 duży tekst/UI)

| Para (tekst na tle) | Kontrast przybliżony | Status |
|---|---|---|
| `#161615` na `#F7F6F2` (`text.primary` / `bg.canvas`) | `16.8 : 1` | AAA |
| `#52514E` na `#F7F6F2` (`text.secondary` / `bg.canvas`) | `7.3 : 1` | AAA |
| `#6B6964` na `#F7F6F2` (`text.muted` / `bg.canvas`) | `5.0 : 1` | AA |
| `#7A4E1D` na `#FFFFFF` (`accent.warm` / `bg.surface`) | `6.7 : 1` | AA |
| `#F7F6F2` na `#141413` (`hud.text.primary` / `hud.bg.solid`) | `17.2 : 1` | AAA |
| `#B8B5AE` na `#141413` (`hud.text.secondary` / `hud.bg.solid`) | `8.9 : 1` | AAA |
| `#1E6B4B` na `#EAF4EF` (`status.fact`) | `5.8 : 1` | AA |
| `#1D568A` na `#EBF2F8` (`status.calculated`) | `6.5 : 1` | AA |
| `#8A5314` na `#FBF3E8` (`status.estimate`) | `5.4 : 1` | AA |
| `#A62626` na `#FCEEEE` (`status.danger`) | `6.0 : 1` | AA |

---

## 4. Odstępy, promienie, linie i cienie

### Odstępy (siatka 4px)
`space.1 = 4px`, `space.2 = 8px`, `space.3 = 12px`, `space.4 = 16px`, `space.6 = 24px`, `space.8 = 32px`, `space.12 = 48px`, `space.16 = 64px`, `space.24 = 96px`.

### Promienie zaokrągleń
- `radius.none = 0px` — linie, tabele, ramy przekrojów
- `radius.xs = 2px` — badge statusu danych, znaczniki klawiszy (`[E]`, `[M]`)
- `radius.sm = 4px` — przyciski, pola tekstowe, suwaki
- `radius.md = 6px` — panele HUD, okna modalne, podgląd 3D
- `radius.full = 9999px` — wyłącznie wirtualny joystick, kropka pozycji na mapie, celownik

### Grubości linii
- `border.hairline = 1px` — standardowe obramowania i separatory
- `border.medium = 1.5px` — ikony Lucide, zaznaczony przycisk radio/wyboru
- `border.focus = 2px` — pierścień fokusu (`outline: 2px solid #1D568A; outline-offset: 2px`)

### Cienie (stosować oszczędnie)
- `shadow.none = none` — domyślne dla większości elementów
- `shadow.panel = 0 8px 24px rgba(22, 22, 21, 0.12)` — wyłącznie dla pływających paneli (panel eksponatu, mapa, menu `Esc`)
- `shadow.hud = 0 4px 16px rgba(0, 0, 0, 0.28)` — elementy HUD nad jasnymi ścianami w 3D

---

## 5. Ruch i `prefers-reduced-motion`

| Token | Czas | Easing | Zastosowanie |
|---|---|---|---|
| `motion.instant` | `100ms` | `cubic-bezier(0.2, 0.0, 0.0, 1.0)` | Stany hover, podpowiedź klawisza `[E]` |
| `motion.fast` | `180ms` | `cubic-bezier(0.2, 0.0, 0.0, 1.0)` | Otwieranie panelu eksponatu, przejście kroku |
| `motion.base` | `280ms` | `cubic-bezier(0.0, 0.0, 0.2, 1.0)` | Otwarcie mapy, menu `Esc` |
| `motion.slow` | `450ms` | `cubic-bezier(0.4, 0.0, 0.2, 1.0)` | Przejście między landingiem a budowaniem muzeum |

**Wariant `prefers-reduced-motion: reduce` (oraz ustawienie dostępności w aplikacji):**
- Wszystkie czasy przejść UI skracane do `0ms` (lub krótkie `80ms` wyłącznie dla `opacity`, bez przesunięć `transform`).
- W scenie 3D: wyłączone płynne kołysanie kamery (head-bob), wyłączone animacje odjazdu kamery w Scale Room (natychmiastowe przejście do ujęcia przeglądowego), zatrzymane dekoracyjne rotacje rzeźby w atrium.

---

## 6. Ikonografia

- **Biblioteka:** **Lucide** (`lucide-react`), licencja **ISC** (open source, darmowa).
- **Parametry renderowania:** `strokeWidth={1.5}`, domyślne rozmiary: `16px` (inline przy tekście), `20px` (przyciski HUD i kontrolki), `24px` (główne ikony nawigacji mobile).
- **Własne SVG (wyłącznie 2 elementy):**
  1. Geometryczny symbol muzeum w atrium / logo (generowany z prostych prymitywów na bazie seeda lub znaku ramy architektonicznej).
  2. Strzałka kierunku gracza na mapie 2D.
