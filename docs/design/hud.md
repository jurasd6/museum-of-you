# HUD i interfejs zwiedzania — Specyfikacja v0

Źródło wymagań: `docs/PRODUCT.md` §14, §31, §35, §44, §47, §48; `docs/ROADMAP.md` Etap 1 i Etap 2 #12–16, #20.  
Zasada nadrzędna: **HUD jest dyskretny i kontekstowy.** W trakcie zwykłego chodzenia po muzeum ponad 95% ekranu pozostaje wolne dla architektury 3D.

---

## 1. HUD — Desktop (Pointer Lock aktywny)

### Elementy widoczne podczas zwiedzania:
1. **Celownik centralny:** Kropka `4px × 4px` (`color.hud.reticle` z obwódką `1px` `reticleOutline`). Gdy promień z kamery trafia w interaktywny eksponat w zasięgu `≤ 3.5 m`, kropka rozszerza się do pustego pierścienia `10px`.
2. **Etykieta bieżącej sali (lewy górny róg):** Niewielki napis (`type.caption`, `rgba(20,20,19,0.65)`, `padding: 6px 10px`, `radius.xs`), np. `Hall of Habits` / `Sala Nawyków`.
3. **Kontekstowa podpowiedź interakcji (poniżej celownika, tylko w zasięgu `≤ 3.5 m`):**
   - Pasek w stylu Dark Glass: `[E] Inspect · 5,114 Coffee Cups` / `[E] Zbadaj · 5 114 filiżanek kawy`.
   - Znika natychmiast po odwróceniu wzroku lub odejściu.
4. **Krótka pomoc sterowania (prawy dolny róg):**
   - Dyskretna linia skrótów: `WASD Move · Shift Run · E Inspect · M Map · F Photo · Esc Menu` (PL: `WASD Ruch · Shift Szybciej · E Zbadaj · M Mapa · F Foto · Esc Menu`).
   - Po 12 sekundach ruchu może przygasnąć do `opacity: 0.45` (z możliwością całkowitego ukrycia w ustawieniach).

### Wireframe — Desktop HUD

```text
+------------------------------------------------------------------------+
| [ Hall of Habits ]                                                     |
|                                                                        |
|                                                                        |
|                                  (o)                                   |
|                      [E] Inspect · 5,114 Coffee Cups                   |
|                                                                        |
|                                                                        |
|  WASD Move · Shift Run · E Inspect · M Map · F Photo · Esc Menu        |
+------------------------------------------------------------------------+
```

---

## 2. HUD — Mobile (Touch)

Układ zaprojektowany pod obsługę kciukami w orientacji pionowej i poziomej (bez Pointer Lock):

1. **Lewa strefa dolna (40% szerokości, 45% wysokości):** Wirtualny joystick (`96px` średnicy bazy, `40px` uchwyt, `rgba(247,246,242,0.18)` z ramką `1px`). Działa płynnie bez blokowania krawędzi.
2. **Prawa strefa (60% szerokości):** Dowolne przesunięcie palcem (swipe) obraca kamerę.
3. **Prawy górny róg:** Przyciski ikonowe (`44×44px` cel dotykowy): `[Mapa]` oraz `[Menu]`.
4. **Lewy górny róg:** Nazwa bieżącej sali.
5. **Kontekstowy przycisk interakcji (prawy dolny róg, nad kciukiem):** Widoczny wyłącznie wtedy, gdy w centrum kadru znajduje się eksponat w zasięgu `≤ 3.5 m`: `[ Inspect · 5,114 Coffee Cups ]` (min. `44px` wysokości).

### Wireframe — Mobile HUD

```text
+----------------------------------+
| [Hall of Habits]     [Map] [Menu]|
|                                  |
|               (o)                |
|                                  |
|    .--.                          |
|   ( () )          [ Inspect ]    |
|    '--'          5,114 Coffee    |
+----------------------------------+
```

---

## 3. Kontekstowy panel eksponatu (§31)

Otwierany po naciśnięciu `E` (desktop) lub tapnięciu przycisku `Inspect` (mobile). Zwalnia Pointer Lock.  
**Układ:**
- Desktop: wysuwany panel po prawej stronie (`width: 380px`, `height: calc(100vh - 32px)`, margines `16px`, `color.hud.bg.glass` lub jasna karta z `tokens.json` — zalecane `color.hud.bg.glass` z `color.hud.text.primary`, aby nie oślepiać w scenie 3D).
- Mobile: dolny arkusz (`max-height: 58vh`, uchwyt do zamknięcia / przycisk `×`).

**Obowiązkowe pola (kolejność z góry na dół):**
1. **Nagłówek:** Nazwa eksponatu (`Newsreader`, `type.display.md`) + przycisk zamknięcia `[× / Esc]`.
2. **Główna statystyka:** Duża liczba (`JetBrains Mono`, `type.stat.hero`, `tabular-nums`) + jednostka.
3. **Badge pewności danych (§9):** Dokładnie jeden z:
   - `Fact` / `Fakt` (`#1E6B4B` na `#EAF4EF`)
   - `Calculated` / `Obliczenie` (`#1D568A` na `#EBF2F8`)
   - `Estimate` / `Szacunek` (`#8A5314` na `#FBF3E8`)
4. **Opis:** 1–3 zwięzłe zdania o tym, co przedstawia instalacja w przestrzeni.
5. **Porównanie skali (§10):** Krótki blok z wartością referencyjną i jej źródłem (np. `Equivalent to ~435 liters — about 2.2 standard bathtubs` z przypisem źródła).
6. **Metoda obliczenia (§9):** Czytelny blok w `JetBrains Mono` pokazujący wzór i przyjęte parametry (np. `2 cups/day × (25 - 18) yrs × 365.25 d/yr = 5,113.5 ≈ 5,114`).
7. **Źródło danych:** Np. `Quick Onboarding · Habit: Coffee (since age 18)`.
8. **Akcje na dole panelu:**
   - `Edit this data` / `Edytuj te dane` → otwiera mini-formularz tej wartości i po zapisie regeneruje muzeum z zachowaniem tego samego seeda.
   - `Focus exhibit` / `Zbliż widok` (opcjonalnie w Scale Room / dla animowanych instalacji: uruchamia lub resetuje animację/odjazd kamery).

---

## 4. Menu `Esc` (Pauza i ustawienia)

Wycentrowany, wąski panel modalny (`max-width: 440px`, `color.light.bg.canvas` lub `hud.bg.solid`):
- **Resume exploring** / **Wznów zwiedzanie**
- **Return to Atrium** / **Wróć do Atrium** (§14)
- **Edit Museum Data** / **Edytuj dane muzeum** (otwiera edycję odpowiedzi z zachowaniem seeda i nazwy)
- **Text Catalog (Accessibility)** / **Katalog tekstowy (Dostępność)** (§47)
- **Settings** / **Ustawienia**:
  - Język: `EN | PL`
  - Czułość myszy / dotyku: suwak `0.2 – 2.5`
  - Jakość grafiki (§46): `Auto | Low | Medium | High`
  - Ograniczony ruch / wyłącz animacje (§47): przełącznik
- **Save / Export / Share** / **Zapisz / Eksportuj / Udostępnij** (plik `.museum` lub link z wyborem sal, Etap 2)
- **Exit to Home** / **Wyjdź na stronę główną**

---

## 5. Mapa 2D (`M`)

Nakładka o wymiarach `min(720px, 90vw)` × `min(540px, 80vh)`:
- **Lewa/główna część:** Czysty rzut 2D wygenerowany z `MuseumLayout`: prostokąty sal, linie ścian, otwory przejść, etykiety nazw sal, znacznik aktualnej pozycji i kierunku patrzenia gracza.
- **Prawa kolumna (lub lista poniżej na mobile):** Spis wszystkich sal. Kliknięcie dowolnej sali (na mapie lub na liście) uruchamia **Teleport to room** / **Przejdź do sali** (działa zarówno na desktopie/mobile, jak i jako pełna nawigacja bez sterowania FPS dla dostępności §47).

---

## 6. Tryb fotograficzny (`F`) — zarys dla Etapu 2

Po naciśnięciu `F` (lub wyborze z menu):
- Wszystkie elementy zwykłego HUD (celownik, nazwa sali, podpowiedzi) znikają.
- Na krawędziach pojawia się delikatna ramka kadru (letterbox/pillarbox półprzezroczysty `#141413` o `opacity: 0.7`) dopasowana do wybranych proporcji.
- Dolny, wąski pasek foto (`height: 52px`):
  - Proporcje: `16:9` | `4:5` | `1:1` | `9:16`
  - Suwak `FOV`: `45° – 90°`
  - Format pliku: `PNG` | `JPEG`
  - Przycisk główny: `Capture` / `Zrób zdjęcie` (pobiera plik na urządzenie)
  - Przycisk wyjścia: `Exit (F)` / `Wyjdź (F)`

---

## 7. Tekstowy katalog eksponatów (§47)

Dostępny z trzech miejsc: stopki landingu, ekranu po wygenerowaniu muzeum oraz menu `Esc` (a także automatycznie jako fallback, gdy przeglądarka nie obsługuje WebGL).
- Układ: Prosta strona w palecie `Context Light` (`#F7F6F2`), nawigacja klawiaturą (`Tab`, nagłówki `h1`–`h3`, semantic HTML).
- Sekcje pogrupowane według sal (Atrium, Sala Czasu, Sala Nawyków, Sala Cyfrowa, Sala Przyszłości, The Scale Room).
- Każdy eksponat wyświetla: tytuł, główną statystykę, badge `Fact / Calculated / Estimate`, opis, porównanie skali, metodę obliczenia oraz przycisk `Edit` (i `Open in 3D`, jeśli WebGL jest dostępny).
