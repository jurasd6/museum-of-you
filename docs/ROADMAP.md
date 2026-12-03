# ROADMAP — Museum of You

Właściciel: Orchestrator (Agent 0). Źródło prawdy funkcji: `docs/PRODUCT.md` (§). Decyzje: `docs/DECISIONS.md`.
Wersja: E0-02, 2026-12-03.

## Zasada nadrzędna

Kolejność priorytetów §61. Rdzeń produktu = **chodzenie po własnym muzeum + fizyczna skala nawyków** (§4, §18, §28).
Lepiej 6 dopracowanych sal niż 20 pustych. Każda funkcja poza rdzeniem ustępuje, jeśli zagraża terminowi lub jakości rdzenia.

## Najważniejszy przepływ (musi działać od etapu 1)

```
Landing → Quick onboarding (≤ 2 min, każde pytanie pomijalne)
→ Life Statistics Engine (czysty TS) → MuseumConfig
→ Museum Generation Engine (czysty TS, deterministyczny: profil + seed + wersja generatora) → MuseumLayout (serializowalny)
→ Renderer R3F czyta MuseumLayout → zwiedzanie FPP (WASD + mysz, kolizje) → panel eksponatu z metodą obliczenia
```

Granice modułów (§42): `statistics` i `museum/generator` nie importują Reacta, Three.js ani DOM. Renderer nie liczy statystyk.

---

## Etap 1 — Vertical slice (§53)

Cel: jedno prawdziwe, generowane z danych muzeum, po którym da się chodzić. Bez atrap.

| Obszar | Zakres slice'a | Poza zakresem slice'a |
|---|---|---|
| Onboarding | Quick: wiek/przedział, sen, ekran, praca/nauka, kawa/herbata (nawyk), muzyka, aktywność, styl stały (Modern Gallery). Pomijanie pytań. Bez zapisu albo zapis w pamięci. | Detailed, Personal Archive |
| Statystyki | Moduł `statistics`: normalizacja, okresy aktywności (start/koniec), sumy, konwersje jednostek, klasyfikacja `fact / calculated / estimate`, opis metody obliczenia. Przykład §9 (2 kawy/dzień od 18 r.ż., wiek 25 → ≈ 5114) jako test. | Scenariusze przyszłości, nakładanie aktywności poza snem/pracą/ekranem |
| Generator | Deterministyczny PRNG z seeda; wybór sal z profilu; graf połączeń (atrium = hub); rzut na siatce z modułów ze standardowymi punktami połączeń; walidacja (brak nakładania, wszystkie sale osiągalne, drzwi nie w ścianę); układ awaryjny. | Wiele pięter, winda, schody |
| Sale | Atrium + **Sala Czasu**, **Sala Nawyków**, **Sala Cyfrowa** (połączone przejściami). | Pozostałe sale |
| Eksponaty (≥3 typy) | 1) ściana przedmiotów (InstancedMesh, np. filiżanki kawy, z oznaczeniem skali gdy 1 model = N), 2) oś życia (do przejścia wzdłuż), 3) monumentalny licznik / rzeźba atrium. Każdy z tabliczką (tytuł, wartość, jednostka, typ danych, metoda). | Animacje zaawansowane |
| 3D | Scena R3F, styl Modern Gallery v0 (proceduralne materiały, bez zewnętrznych modeli), podstawowe światło, ściany/podłogi/sufity z layoutu. | Cienie wysokiej jakości, LOD, presety jakości |
| Ruch | Pointer Lock, WASD + strzałki, Shift, mysz, E (interakcja), Esc; kolizje 2D (siatka/AABB) ze ścianami i eksponatami; nie da się wyjść poza mapę; powrót do atrium. | Mobile, auto-tour |
| Testy | Vitest: statystyki (matematyka), generator (determinizm, brak nakładania, osiągalność, drzwi), kolizje (czysta funkcja). Playwright smoke: landing → onboarding → canvas renderuje się, ruch zmienia pozycję kamery. | Testy kompatybilności przeglądarek |

**Definition of Done etapu 1:** `npm run build` i `npm test` zielone; lokalnie (`npm run dev`) da się: odpowiedzieć na pytania → wejść do atrium → przejść do 3 sal → podejść do eksponatu → przeczytać tabliczkę z metodą obliczenia; inny profil daje inny układ/eksponaty; ten sam profil + seed = identyczny layout (test). Orchestrator sam uruchamia build, testy i przechodzi slice.

---

## Etap 2 — MVP (§54, kryteria ukończenia §59)

| # | Funkcja | Uwagi / decyzja zakresu |
|---|---|---|
| 1 | Landing (§7) | Nagłówek, podtytuł, CTA z §7; animowany podgląd = żywa mini-scena 3D demo lub nagrana pętla z własnego silnika; sekcja prywatności i „bez rejestracji”. Krótki, bez marketingowych tasiemców. |
| 2 | Demo Museum | Wbudowany przykładowy profil (oznaczony jako przykładowy), otwiera się bez onboardingu. |
| 3 | Quick onboarding (§8) | Pełna lista §8, pomijanie, 60–120 s do muzeum. Edycja danych później (pkt 13). |
| 4 | Generator układu | Jak w etapie 1 + wybór/kolejność sal zależne od danych, zmienna wielkość sal od wielkości instalacji. Jedno piętro (D-005). |
| 5 | Atrium (§15) | Nazwa muzeum, data, symbol, rzeźba z danych, mapa ścienna, drogowskazy, top statystyki. |
| 6 | Sala Czasu (§16) | Klepsydra, oś życia, ściana dni, tydzień 168 jednostek z nakładaniem aktywności, zegary aktywności. |
| 7 | Sala Nawyków (§18) | Kawy/herbaty/woda/pizza/strony/kroki/km; ściany instancjonowane z grupowaniem i oznaczeniem skali (§30). |
| 8 | Sala Cyfrowa (§19) | Ściana ekranów, korytarz godzin, licznik, sala kinowa. |
| 9 | Sala Przyszłości (§27) | Horyzonty 1/5/10/20/50 lat, suwaki, instalacje rosną/maleją, etykieta „scenariusz matematyczny”. |
| 10 | The Scale Room (§28) | Wybór nawyku → sala przekształca się w instalację; kamera odjeżdża od pojedynczego obiektu do całości. Wizytówka — najwyższy priorytet jakości wizualnej. |
| 11 | ≥ 15 typów eksponatów (§29) | Lista docelowa niżej. |
| 12 | Sterowanie desktop + mobile (§14) | Mobile: joystick lewy, swipe prawy, przycisk interakcji i mapy, czułość. |
| 13 | Mapa (§14, M) | Rzut 2D z layoutu, pozycja gracza, klik → nawigacja/teleport do sali (także tryb dostępności). |
| 14 | Lokalny zapis (§40) | IndexedDB (Dexie), wersjonowane schematy Zod + migracje, ponowne otwarcie muzeum, usuwanie, eksport/import pliku `.museum` (JSON). |
| 15 | Edycja danych | Zmiana odpowiedzi → regeneracja z zachowaniem seeda; zmiana danych nie gubi nazwy/ustawień. |
| 16 | Eksport zdjęcia (§35, część) | Tryb F: ukrycie HUD, FOV, proporcje 9:16/1:1/16:9/4:5, PNG/JPEG. Bez kadrów gotowych i podpisu (etap 3). |
| 17 | Udostępnianie ograniczonego profilu (§39) | Wybór sal/danych → podgląd → link z fragmentem URL (kompresja + base64url, wersja formatu i generatora). Ostrzeżenie: link ≠ szyfrowanie. |
| 18 | PL + EN (§48) | Architektura i18n od etapu 1; Intl (liczby, daty, liczba mnoga). EN domyślny, PL wg przeglądarki/przełącznika. |
| 19 | Jakość grafiki (§46) | Presety Low/Medium/High/Auto (Ultra opcjonalnie), adaptacja na mobile. |
| 20 | Dostępność minimum (§47) | Tekstowy katalog eksponatów (też fallback bez WebGL), przejście do sal bez sterowania kamerą, wyłączenie animacji, czułość. |
| 21 | Statyczny deployment | Build statyczny gotowy do GitHub/Cloudflare Pages. **Publikacja dopiero po zgodzie użytkownika.** |

### Docelowe typy eksponatów w MVP (≥15)

1. Ściana przedmiotów (instanced, grupowanie, legenda skali)
2. Kolekcja / stos przedmiotów (instanced)
3. Monumentalny licznik
4. Rzeźba proceduralna atrium (symbol muzeum)
5. Oś życia (do przejścia)
6. Ściana dni
7. Tydzień 168 jednostek (z nakładaniem aktywności)
8. Klepsydra
9. Zegary aktywności
10. Ściana ekranów
11. Korytarz godzin
12. Sala kinowa / ekran
13. Przestrzenny wykres (kolumny 3D)
14. Instalacja scenariusza przyszłości (suwak → wzrost)
15. Instalacja Scale Room (pojedynczy obiekt → agregat)
16. Porównanie skali fizycznej (np. tor długości vs boisko / obwód Ziemi, wartości referencyjne ze źródłem §10)
17. Interaktywny ekran (kiosk z metodą obliczenia i edycją danych)

Plus: tabliczki informacyjne (wspólny komponent każdego eksponatu, nie liczony).

### Poza MVP (etap 3+)

Cinematic tour i eksport wideo, wspólne muzeum, porównanie muzeów, drugi styl, udostępnianie pojedynczych eksponatów (etap 3); Sale Snu, Muzyki, Podróży, Sportu, Wiedzy, Relacji, Wspomnień, Osiągnięć, zdjęcia lokalne, wiele pięter, pozostałe style, Museum Wrapped, import plików (etap 4); społeczność (etap 5). Dźwięk: opcjonalnie w MVP tylko cicha ambientowa warstwa z legalnych/własnych zasobów, domyślnie wyciszona — jeśli zostanie czas.

---

## Kamienie milowe

| Etap | Wyjście | Bramka |
|---|---|---|
| 0 | RESEARCH, ROADMAP, ARCHITECTURE, design v0, szkielet repo, TASKS etapu 1 | §5 bramka oryginałności (decyzja użytkownika tylko przy bezpośrednim odpowiedniku) |
| 1 | Vertical slice lokalnie | DoD etapu 1, review kodu |
| 2 | MVP §59 zweryfikowane lokalnie (desktop + emulacja mobile w Playwright; realne urządzenia — jeśli dostępne) | Review bezpieczeństwa importu/linków, build prod |
| 2+ | Publikacja | Zgoda użytkownika (konto/zdalne repo/hosting) |

## Ryzyka

| Ryzyko | Mitigacja |
|---|---|
| Wygaśnięcie limitów AI | Małe, samodzielne zadania; repo zawsze budowalne na `main`; handoff w `docs/handoff/`. |
| Wydajność dużych instalacji na mobile | InstancedMesh od początku, grupowanie > progu, presety jakości. |
| „Wygląd AI” | Design system v0 przed UI; jeden dopracowany styl; review wizualne Orchestratora na zrzutach. |
| Nadmiar zakresu | Etap 1 tylko 3 sale + atrium; nowe sale dopiero po DoD. |
| Błędne statystyki | Każda wartość ma typ (fakt/obliczenie/szacunek) i metodę; testy jednostkowe na przykładach §9. |
