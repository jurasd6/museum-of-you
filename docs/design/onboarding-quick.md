# Quick Museum Onboarding — Specyfikacja v0

Źródło wymagań: `docs/PRODUCT.md` §8, §9, §18, §40; `docs/ROADMAP.md` Etap 1 i Etap 2 #3; `docs/DECISIONS.md` D-005, D-009.  
Cel czasowy: **60–120 sekund** od startu do wejścia do Atrium 3D.

---

## 1. Zasady UX

1. **Jedno pytanie na ekran (lub zwarta grupa powiązanych suwaków nawyku):** Brak przytłaczających formularzy-tasiemców.
2. **Każde pytanie jest pomijalne:** Wyraźny przycisk `Skip` / `Pomiń` obok `Next` / `Dalej`. Pominięte pola nie generują fałszywych eksponatów — odpowiedni eksponat jest pomijany albo oznaczany jako brak danych.
3. **Brak wrażliwych danych (§40):** Nie pytamy o imię i nazwisko, e-mail ani dokładną datę urodzenia. Wiek zbieramy wyłącznie jako **przedział wiekowy** albo **rok urodzenia** (do wyboru przez użytkownika).
4. **Brak fałszywego założenia „od urodzenia” (§9):** Nawyki (kawa, herbata, woda, czytanie, kroki) mają dodatkowe, opcjonalne pole wieku rozpoczęcia („Od ilu lat / od którego roku życia?”), domyślnie podpowiadające realistyczny próg (np. `18` dla kawy), edytowalne przez użytkownika.
5. **Pasek postępu:** Dyskretna linia `2px` na górze ekranu + licznik `Step 3 of 9` / `Krok 3 z 9`.

---

## 2. Kolejność pytań i specyfikacja pól

| # | Krok | Typ kontrolki | Zakres / Opcje | Jednostka | Domyślna / Podpowiedź | Pominięcie | Zasilana sala / eksponat |
|---|---|---|---|---|---|---|---|
| 1 | **Nazwa muzeum (opcjonalnie)** | Pole tekstowe (`maxLength: 48`) | Dowolny tekst (pseudonim lub tytuł) | — | Placeholder: `Museum of Alex` / `Muzeum Aleksa`; domyślna po pominięciu: `My Museum` / `Moje Muzeum` | Tak | Atrium (napis powitalny i tabliczka wejściowa) |
| 2 | **Wiek lub rok urodzenia** | Przełącznik trybu: `Przedział wiekowy` vs `Rok urodzenia` (bez daty dziennej!) | Przedziały: `<18`, `18–24`, `25–34`, `35–44`, `45–54`, `55–64`, `65+` lub liczba całkowita `1920..2020` | lata / rok | Brak domyślnej zaznaczonej; przy przedziale silnik używa środka przedziału jako `estimate` | Tak (wtedy brak osi życia w latach) | Atrium (rzeźba), Sala Czasu (Oś życia, Ściana dni), wszystkie obliczenia skumulowane |
| 3 | **Przeciętny sen** | Suwak + pole liczbowe | `3.0 – 12.0` (krok `0.5`) | `h / dzień` | Sugerowana podpowiedź: `7.5 h` (niezapisana dopóki nie zatwierdzona) | Tak | Sala Czasu (Tydzień 168h, Klepsydra, Zegar snu) |
| 4 | **Praca lub nauka** | Suwak + pole liczbowe + opcjonalnie `dni/tydz.` | `0 – 14` (krok `0.5`), dni: `1 – 7` | `h / dzień` | Podpowiedź: `8 h`, `5 dni/tydz.` | Tak | Sala Czasu (Tydzień 168h, Zegar pracy) |
| 5 | **Czas przed ekranem** | Suwak + pole liczbowe + checkbox `częściowo w czasie pracy/nauki` | `0 – 16` (krok `0.5`) | `h / dzień` | Podpowiedź: `4.5 h`; checkbox nakładania (§9) domyślnie zaznaczony | Tak | Sala Cyfrowa (Ściana ekranów, Korytarz godzin, Licznik), Sala Czasu (nakładanie) |
| 6 | **Codzienne nawyki (Sala Nawyków)** | Karta kompaktowa z 5 wierszami (każdy ma ilość + opcjonalne pole `Od wieku`):<br>1. Kawa<br>2. Herbata<br>3. Woda<br>4. Czytanie (strony)<br>5. Kroki | 1. Kawa: `0–10` (`filiżanki/dzień`), `Od wieku: 10–99` (domyślnie `18`)<br>2. Herbata: `0–10` (`kubki/dzień`), `Od wieku: 4–99` (domyślnie `12`)<br>3. Woda: `0–15` (`szklanki/dzień`), `Od wieku: 0–99` (domyślnie `6`)<br>4. Strony: `0–200` (`strony/dzień`), `Od wieku: 6–99` (domyślnie `12`)<br>5. Kroki: `1000–25000` co `500` (`kroki/dzień`), `Od wieku: 4–99` (domyślnie `10`) | sztuki / strony / kroki na dzień + wiek startu | Każdy wiersz można zostawić pusty lub wyłączyć przełącznikiem `Nie dotyczy` | Tak (cały krok lub wybrane wiersze) | **Sala Nawyków** (Ściany instancjonowane, Kolekcje), **The Scale Room** (wybór nawyku), **Sala Przyszłości** |
| 7 | **Muzyka i aktywność fizyczna** | 2 suwaki:<br>a) Słuchanie muzyki (z checkboxem `w tle podczas innych zajęć`)<br>b) Ruch / sport | a) `0 – 10` (`h/dzień`, krok `0.5`)<br>b) `0 – 14` (`h/tydz.`, krok `0.5`) | `h/dzień`, `h/tydz.` | a) `1.5 h/dzień` (nakładanie włączone)<br>b) `3 h/tydz.` | Tak | Sala Czasu (Zegary aktywności, Tydzień 168h), Atrium (proporcje rzeźby) |
| 8 | **Podróże i zainteresowania** | a) Krótki wybór podróży (segmented)<br>b) Multi-select tagów zainteresowań (maks. 5) | a) `Rzadko / Kilka razy w roku / Często / Bardzo często`<br>b) Tagi: `Books`, `Film`, `Music`, `Gaming`, `Sport`, `Science`, `Design`, `Travel`, `Cooking`, `Nature` | kategoria + tagi | Brak domyślnych | Tak | Atrium (rzeźba główna — kształt i akcenty), priorytet kolejności sal |
| 9 | **Estetyka muzeum** | Wybór kafelka stylu (1 aktywny w MVP) | `Modern Gallery` (aktywny, domyślny) + zapowiedzi `Midnight Museum`, `Future Archive`, `Classical` oznaczone jako `Coming after MVP` / `Wkrótce` (nieklikalne) | — | `Modern Gallery` | Tak (zostaje Modern Gallery) | Cała architektura 3D (D-005) |

---

## 3. Teksty pytań i przycisków (EN / PL)

| Krok | EN | PL |
|---|---|---|
| Nawigacja | `Back` / `Skip` / `Next` / `Generate My Museum` | `Wstecz` / `Pomiń` / `Dalej` / `Wygeneruj moje muzeum` |
| Krok 1 | **Give your museum a title** (optional) | **Nadaj swojemu muzeum tytuł** (opcjonalnie) |
| Krok 2 | **How old are you?** Choose an age range or birth year — never an exact birthday. | **Ile masz lat?** Wybierz przedział lub rok urodzenia — bez dokładnej daty. |
| Krok 3 | **How many hours do you sleep on a typical night?** | **Ile godzin śpisz przeciętnie w ciągu doby?** |
| Krok 4 | **How much time goes to work or study?** | **Ile czasu poświęcasz na pracę lub naukę?** |
| Krok 5 | **Daily screen time** (Check if some of this overlaps with work or study) | **Czas przed ekranem dziennie** (Zaznacz, jeśli pokrywa się z pracą lub nauką) |
| Krok 6 | **Small daily habits** — Add only what applies. Set the age you started so we never assume from birth. | **Małe codzienne nawyki** — Wpisz tylko te, które Cię dotyczą. Podaj wiek startu, by nie liczyć od urodzenia. |
| Krok 7 | **Music & physical movement** | **Muzyka i aktywność fizyczna** |
| Krok 8 | **Travel rhythm & main interests** | **Rytm podróży i główne zainteresowania** |
| Krok 9 | **Architectural style** (Modern Gallery is ready; more styles coming soon) | **Styl architektoniczny** (Modern Gallery jest gotowy; kolejne wkrótce) |

---

## 4. Ekran końcowy — „Budowanie muzeum”

Po kliknięciu `Generate My Museum` / `Wygeneruj moje muzeum` wyświetla się spokojny, centrowany ekran przejściowy (bez sztucznych pasków „AI myśli…” — pokazujemy rzeczywiste etapy deterministycznego silnika z §11):

1. `Calculating life statistics…` / `Obliczanie statystyk życiowych…`
2. `Designing rooms and connections…` / `Projektowanie sal i połączeń…`
3. `Placing exhibits and lighting…` / `Rozmieszczanie eksponatów i oświetlenia…`
4. `Ready.` / `Gotowe.`

Jeśli generowanie trwa `< 400ms`, przejście pokazuje krótkie potwierdzenie z dwoma przyciskami:
- **Enter Museum** / **Wejdź do muzeum** (uruchamia scenę 3D i Pointer Lock)
- **View Text Catalog** / **Otwórz katalog tekstowy** (alternatywa dostępnościowa §47)

---

## 5. Wireframe ASCII — Desktop i Mobile

### Desktop (`≥ 768px`, karta wyśrodkowana `max-width: 640px`)

```text
+----------------------------------------------------------------------+
|  <- Back          Museum of You · Quick Setup (60–120s)     [EN|PL]  |
|  ====================----------------------------------  Step 6 / 9 |
+----------------------------------------------------------------------+
|                                                                      |
|  Small daily habits                                                  |
|  Add only what applies. Set the age you started so we never          |
|  assume from birth.                                                  |
|                                                                      |
|  [x] Coffee       [  2  ] cups/day       Since age [ 18 ]            |
|  [ ] Tea          [  0  ] cups/day       Since age [ 12 ]            |
|  [x] Water        [  6  ] glasses/day    Since age [  6 ]            |
|  [x] Reading      [ 15  ] pages/day      Since age [ 12 ]            |
|  [x] Steps        [7500 ] steps/day      Since age [ 10 ]            |
|                                                                      |
|  Estimated coffee so far: ~5,114 cups (calculated, 365.25 d/yr)      |
|                                                                      |
|  ------------------------------------------------------------------  |
|  [ Skip this step ]                                    [ Next -> ]   |
+----------------------------------------------------------------------+
```

### Mobile (`360px – 430px`)

```text
+----------------------------------+
| <- Back    Step 6/9     [EN|PL]  |
| ================---------------- |
+----------------------------------+
| Small daily habits               |
| Add only what applies...         |
|                                  |
| [x] Coffee                       |
|  [ 2 ] cups/day  Since age [18]  |
| -------------------------------- |
| [ ] Tea (skipped)                |
| -------------------------------- |
| [x] Water                        |
|  [ 6 ] glasses   Since age [ 6]  |
| -------------------------------- |
| [x] Reading                      |
|  [ 15 ] pages    Since age [12]  |
| -------------------------------- |
| [x] Steps                        |
|  [7500] steps    Since age [10]  |
|                                  |
| ~5,114 cups (estimate)           |
|                                  |
| [        Next step ->          ] |
| [        Skip this step        ] |
+----------------------------------+
```
