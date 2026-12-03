# RESEARCH.md — Analiza konkurencji i oryginalności Museum of You

**Data weryfikacji:** 2026-12-03  
**Autor:** Agent 1 — Research & Competition  
**Zakres:** Zgodnie z `docs/PRODUCT.md` (§3–5, §28, §33–34, §38) — weryfikacja oryginalności głównej mechaniki (proceduralne, zwiedzalne w FPP muzeum 3D generowane lokalnie bez AI w runtime z danych o życiu i nawykach użytkownika, z fizyczną reprezentacją skali liczb).

---

## 1. Metodologia i zakres wyszukiwań

Przeszukano źródła: Google, GitHub, Product Hunt, Steam, itch.io, App Store, Google Play, Reddit (`r/QuantifiedSelf`, `r/MuseumPros`), niezależne aplikacje webowe, projekty artystyczne, publikacje o wizualizacji danych i fizycznej reprezentacji danych (*data physicalization*) oraz polskie projekty popularyzujące statystyki.

Wykorzystane zapytania (m.in.):
- `personal life statistics virtual museum`, `"museum of your life"`, `"museum of me"`
- `walkable 3D museum of your life`, `procedural personal museum generator`
- `lifetime habits immersive visualization`, `personal data museum first person`
- `quantified self interactive 3D exhibition`, `virtual museum generated from personal habits`
- `"your life in weeks"`, `"life stats" neal.fun`, `"life in numbers" interactive web app`
- `"Spotify Wrapped 3D"`, `"AI memory palace" 3D`, `"Museum of Me" Intel`
- `site:github.com "museum" ("personal" OR "life" OR "habits" OR "3d") "three.js" OR "procedural"`
- `site:producthunt.com "virtual museum" OR "life stats" OR "memory palace" OR "3d gallery"`
- `site:itch.io OR site:store.steampowered.com "museum of" ("life" OR "memories" OR "me" OR "personal")`
- `"Life Stats" OR "Life Counter" OR "The Memory Palace" app "App Store" OR "Google Play"`
- `reddit "museum of my life" OR "virtual museum" "life stats" OR "quantified self" 3d`
- `"wirtualne muzeum" ("nawyki" OR "statystyki" OR "własne życie")`, `"życie w liczbach" kalkulator aplikacja`
- `"Gyroscope" app quantified self`, `"Exist.io"`, `"Nomie"`, `"data physicalization" personal habits`

Każda pozycja w tabeli pochodzi z faktycznie otwartego/sprawdzonego źródła (HTTP check, GitHub API, przeglądarka lub wyniki wyszukiwania). Elementy niesprawdzone bezpośrednio oznaczono jako **niezweryfikowane**.

---

## 2. Tabela konkurencji i projektów pokrewnych

| Nazwa | Adres (URL) | Status projektu | Data weryfikacji | Funkcjonalności | Podobieństwa | Różnice | Ryzyko bezpośredniej konkurencji |
|---|---|---|---|---|---|---|---|
| **The Museum of Me (Intel)** | https://www.unit9.com/project/the-museum-of-me/ *(case study UNIT9; strona projektu nieaktywna)* | Porzucony (kampania z 2011 r., wygasła po zmianach API Facebooka) | 2026-12-03 | Łączył konto Facebook, pobierał zdjęcia, statusy, check-iny i sieć znajomych, tworząc spersonalizowaną wycieczkę po wirtualnym muzeum. | Idea „osobistego muzeum o sobie”; automatyczne generowanie wystawy z danych użytkownika. | Oparty wyłącznie na danych z social media i Flash/wczesnym HTML5; brak fizycznej skali nawyków, brak swobodnego zwiedzania FPP nowej generacji, projekt nieaktywny. | **Niskie** — projekt historyczny i nieaktywny, oparty na social graphie zamiast na nawykach i skali liczb. |
| **The Memory Palace** | https://www.thememorypalace.ai/ | Aktywny (iOS / Android) | 2026-12-03 | Aplikacja mobilna 3D: zdjęcia, nagrania głosowe i historie rodzinne dostają własne wirtualne pokoje do zwiedzania; prywatna domyślnie, z zaproszeniami dla rodziny. | Zwiedzalne w 3D pokoje osobiste, tryb zapraszania bliskich, narracja wspomnieniowa. | Ręczne kuratorowanie wspomnień/mediów; brak kalkulatora nawyków i statystyk życiowych; brak proceduralnej reprezentacji skali liczb (*Scale Room*). | **Średnie** — najbliższy aktywny produkt w kategorii „osobiste muzeum/pałac 3D”, ale skupiony na archiwum zdjęć/audio, nie na statystykach i skali nawyków. |
| **Eternal 3D** | https://eternal3d.com/ | Aktywny | 2026-12-03 | Platforma do tworzenia i dzielenia się wirtualnymi wystawami 3D o życiu, biografiach, sztuce i historii („Celebration of Life”). | Biograficzne wystawy 3D poświęcone historii życia człowieka; dzielenie się linkiem. | Kuratorowane ręcznie jako pamiętnik/upamiętnienie; brak silnika statystyk życiowych i proceduralnej wizualizacji nawyków w skali. | **Niskie/Średnie** — inna intencja (biografia/upamiętnienie), brak proceduralności z nawyków. |
| **Neal.fun — Life Stats** | https://neal.fun/life-stats/ | Aktywny (zweryfikowano w przeglądarce) | 2026-12-03 | Po wpisaniu daty urodzenia wylicza m.in. uderzenia serca, oddechy, mrugnięcia, dni snu, drogę wokół Słońca i zmiany na świecie w czasie życia użytkownika. | Silnik obliczeń statystyk życiowych, porównania skali czasu, natychmiastowy efekt „wow” bez rejestracji. | Czysto 2D strona z przewijanym tekstem; brak danych o indywidualnych nawykach, brak 3D i zwiedzania. | **Średnie (jako punkt odniesienia UX)** — dowodzi wiralowego potencjału statystyk życiowych, ale nie wchodzi w 3D ani w nawyki. |
| **Neal.fun — Where does the day go?** | https://neal.fun/where-does-the-day-go/ | Aktywny *(HTTP 403 dla prostego bota, znany z katalogu Neal.fun)* | 2026-12-03 | Interaktywne suwaki 2D pozwalające rozłożyć dobowy czas na sen, pracę, ekran i inne aktywności. | Zbieranie deklaracji nawyków czasowych bez logowania. | Wyłącznie wykres 2D dobowy, bez rzutowania na całe życie i bez przestrzeni 3D. | **Niskie** — inspiracja dla szybkiego onboardingu, nie konkurent. |
| **Life in Weeks** | https://lifeweeks.app/ oraz https://bryanbraun.com/your-life/weeks.html | Aktywny | 2026-12-03 | Wizualizuje całe życie jako siatkę tygodni (inspiracja esejem Tima Urbana *Wait But Why*), z możliwością dodawania kamieni milowych. | Perspektywa całego życia i fizyczne/wizualne poczucie skali czasu. | Siatka 2D kwadratów; brak nawyków, brak 3D i zwiedzania FPP. | **Niskie** — prosta wizualizacja 2D osi czasu. |
| **Galerra** | https://galerra.art/ | Aktywny | 2026-12-03 | Webowy kreator wirtualnych galerii 3D — upload obrazów generuje zwiedzalną galerię 3D w ~60 s z linkiem do udostępnienia. | Szybkie tworzenie zwiedzalnej przestrzeni 3D w przeglądarce i prosty share link. | Narzędzie do wystawiania obrazów/sztuki; brak danych osobowych o nawykach i eksponatów proceduralnych ze statystyk. | **Niskie** — infrastruktura galerii 3D dla artystów, nie produkt o życiu użytkownika. |
| **Menel** | https://www.menel.art/ | Aktywny | 2026-12-03 | Kreator wystaw i muzeów 3D w przeglądarce dla artystów i galerii (wersja darmowa + Pro). | Zwiedzanie 3D w przeglądarce, kuracja sal, udostępnianie jednym linkiem. | Ręczne ustawianie dzieł sztuki w gotowych wnętrzach; brak generacji z pytań o życie. | **Niskie** — narzędzie B2B/artystyczne. |
| **MyGallery3D** | https://mygallery3d.com/ | Aktywny | 2026-12-03 | Z wklejonego linku do sklepu lub portfolio automatycznie generuje zwiedzalną galerię 3D w przeglądarce. | Automatyczna generacja układu 3D z danych wejściowych w minutę. | Generuje showroom e-commerce/portfolio, nie muzeum życia ani statystyk. | **Niskie** — ciekawy benchmark konwersji „input → galeria 3D w 60 s”. |
| **Instamuseum** | https://www.producthunt.com/products/instamuseum *(brak działającej domeny własnej)* | Porzucony / nieaktywny | 2026-12-03 | Zamieniał galerię zdjęć z Instagrama w wirtualną wystawę VR/3D. | Automatyczne muzeum z danych własnych użytkownika. | Wyłącznie zdjęcia z Instagrama; projekt wygasł po zamknięciu starszego API Instagrama. | **Niskie** — projekt nieaktywny. |
| **linkwalk** | https://github.com/notbigmuzzy/linkwalk | Aktywny (ostatni push: 2026-01-14, 22★) | 2026-12-03 | Open-source muzeum 3D w Three.js generujące sale na żywo z artykułów Wikipedii. | Proceduralne tworzenie sal muzealnych w Three.js w przeglądarce z zewnętrznych/strukturalnych danych. | Źródłem jest Wikipedia, a nie życie i nawyki użytkownika; brak skali liczb. | **Niskie** — świetna referencja techniczna dla Three.js. |
| **Threejs-museum** | https://github.com/KerimKochekov/Threejs-museum | Nieaktywny / archiwalny (ostatni push: 2024-10-25, 11★) | 2026-12-03 | Wirtualne muzeum w Three.js z wieloma piętrami i układem pokoi. | Wielopiętrowe muzeum 3D w przeglądarce. | Szablon/demo deweloperskie bez silnika statystyk życiowych. | **Niskie** — projekt edukacyjny/demo. |
| **contextual-dioramas** | https://github.com/moppius/contextual-dioramas | Nieaktywny / demo (ostatni push: 2024-01-07, 28★) | 2026-12-03 | Proceduralnie generowane dioramy 3D w Three.js na podstawie danych kontekstowych. | Proceduralna geometria 3D w Three.js sterowana danymi. | Brak warstwy muzealnej FPP i kalkulatora życia. | **Niskie** — referencja proceduralnej generacji scen. |
| **Museum of Memories** | https://katesmith.itch.io/museum-of-memories | Aktywny (itch.io, Global Game Jam 2021) | 2026-12-03 | Wirtualna wystawa 3D ze zbiorem sentymentalnych obiektów low-poly i krótkich historii nadesłanych przez ludzi z internetu. | Emocjonalny klimat osobistych obiektów i tabliczek z historiami w FPP. | Zbiór statyczny (crowdsourced), nie generowany z danych konkretnego użytkownika ani ze statystyk nawyków. | **Niskie** — inspiracja emocjonalna i narracyjna. |
| **Gyroscope** | https://gyrosco.pe/ | Aktywny (subskrypcja + AI) | 2026-12-03 | Aplikacja Quantified Self łącząca kroki, sen, treningi i czas ekranowy w raporty i „Health Score” z coachingiem AI. | Agregacja nawyków życiowych (sen, ruch, czas ekranowy). | Płatna subskrypcja, wymaga konta i trackerów, używa AI, prezentacja 2D (dashboardy i wykresy). | **Niskie** — zupełnie inna kategoria (płatny tracker zdrowotny 2D). |
| **Exist.io** | https://exist.io/ | Aktywny | 2026-12-03 | Agreguje dane z wearables, Last.fm, GitHuba, pogody itp. i wylicza korelacje między nawykami. | Analiza nawyków i aktywności życiowych. | Dashboard 2D z korelacjami; brak 3D, brak narracji muzealnej. | **Niskie** — narzędzie analityczne 2D. |
| **DailyNomie / Nomie** | https://dailynomie.com/ *(błąd DNS w dniu testu)* | Nieznany / niezweryfikowany | 2026-12-03 | *(Wg wyników wyszukiwania)* Local-first aplikacja do ręcznego logowania nawyków, nastroju i kawy bez chmury. | Podejście local-first i prywatność danych o nawykach. | Wyłącznie logowanie i wykresy 2D; status domeny niepewny. | **Niskie** — brak wymiaru 3D i muzeum. |
| **Memory Palace (AI Journal)** | https://memorypalaceapp.com/ | Aktywny | 2026-12-03 | Prywatny dziennik z AI analizujący wzorce życiowe na podstawie notatek użytkownika. | Wzorce życiowe i prywatność. | Aplikacja tekstowa z AI; brak 3D, mimo nazwy nie jest wirtualnym muzeum. | **Niskie** — zbieżność nazwy, inny produkt. |
| **ciekaweliczby.pl** | https://ciekaweliczby.pl/ | Aktywny | 2026-12-03 | Polski serwis zbierający ciekawe liczby, statystyki i sondaże w czytelnej formie. | Budowanie ciekawości wokół dużych liczb i skali zjawisk. | Treści publicystyczne 2D, nie osobiste statystyki użytkownika ani 3D. | **Niskie** — brak interakcji osobistej i 3D. |
| **Spotify Wrapped** | https://newsroom.spotify.com/ *(kampania coroczna; brak stałego URL 3D)* | Aktywny (corocznie) | 2026-12-03 | Coroczne podsumowanie nawyków słuchania muzyki w formie viralowych kart 2D (okazjonalnie z aktywacjami 3D/AR). | Mechanika viralowego podsumowania nawyków, udostępnianie kart, efekt tożsamościowy. | Zamknięte w ekosystemie Spotify, 2D stories, brak swobodnego muzeum 3D i szerokich nawyków życiowych. | **Niskie/Średnie** — wyznacza oczekiwania użytkowników co do atrakcyjności „Wrapped”, nie konkuruje w FPP 3D. |

---

## 3. Wniosek o oryginalności głównej mechaniki

**Odpowiedź jednoznaczna: NIE ZNALEZIONO bezpośredniego odpowiednika głównej mechaniki Museum of You.**

Uzasadnienie oparte na zweryfikowanych źródłach:
1. Żaden z odnalezionych aktywnych projektów nie łączy **wszystkich czterech filarów** Museum of You:
   - zbierania deklaracji o nawykach i życiu użytkownika w przeglądarce (**local-first, bez konta i bez AI w runtime**),
   - **proceduralnego generowania architektury** muzeum 3D na podstawie tych danych,
   - **swobodnego zwiedzania w widoku pierwszoosobowym (FPP)**,
   - **fizycznej reprezentacji skali liczb** (jak *The Scale Room* — np. 5000 filiżanek kawy lub 1000 książek jako przestrzenna instalacja zamiast wykresu 2D).
2. Istniejące rozwiązania dzielą się na rozłączne nisze:
   - **Kreatory galerii 3D i muzea wspomnień** (*The Memory Palace*, *Eternal 3D*, *Galerra*, *Menel*, *MyGallery3D*) dają przestrzeń 3D, ale wymagają ręcznego wgrywania zdjęć/mediów i nie obliczają ani nie wizualizują skali nawyków.
   - **Kalkulatory życia i Quantified Self** (*Neal.fun Life Stats*, *Life in Weeks*, *Gyroscope*, *Exist.io*) liczą statystyki i nawyki, ale prezentują je wyłącznie w 2D (tekst, siatki, wykresy).
   - **Historyczne eksperymenty** (*Intel: The Museum of Me*, *Instamuseum*) były najbliższe idei „muzeum wygenerowanego z danych o mnie”, lecz bazowały na zamkniętych później API mediów społecznościowych (Facebook/Instagram), nie działały local-first i nie wizualizowały skali nawyków.

*(Uwaga metodologiczna: wniosek dotyczy stanu otwartej sieci i głównych sklepów/platform zindeksowanych na dzień 2026-12-03; nie wyklucza istnienia nieopublikowanych prototypów prywatnych lub zamkniętych instalacji galerii sztuki offline.)*

---

## 4. Szanse wyróżnienia i pomysły do adaptacji (bez kopiowania)

### Główne szanse wyróżnienia Museum of You
1. **„Scale Room” jako wizytówka produktu (§28):** Żaden kalkulator życia (nawet *Neal.fun*) nie pozwala *wejść do środka* liczby i poczuć jej fizycznej objętości w 3D (np. góra 5000 filiżanek kawy, tunel godzin przed ekranem). To najsilniejszy wyróżnik viralowy (idealny pod krótkie wideo 9:16).
2. **Prawdziwy local-first i brak AI w runtime (§2):** W przeciwieństwie do *Gyroscope* czy *Memory Palace AI* użytkownik nie oddaje wrażliwych danych chmurze i nie musi zakładać konta — a w porównaniu z *Intel Museum of Me* aplikacja nie jest wrażliwa na wyłączenie zewnętrznych API.
3. **Szybkość „60–120 sekund do pierwszego muzeum” (§6, §8):** Połączenie prostoty onboardingu *Neal.fun* (kilka suwaków/pytań) z natychmiastowym wygenerowaniem zwiedzalnego muzeum 3D (jak szybkość *MyGallery3D* / *Galerra*).
4. **Muzeum Wspólne i Tryb Porównania (§33–34):** Funkcje społecznościowe bez backendu (dwie równoległe galerie „2026 vs 2027” lub „Ty vs Znajomy” przez skompresowany link/plik), których nie ma żaden z badanych kreatorów 3D.

### Pomysły warte adaptacji z najlepszych znalezionych projektów
- **Z *Neal.fun (Life Stats / Where does the day go?)*:** Natychmiastowy, lekki onboarding bez formularzowej nudy + zaskakujące, ludzkie porównania skali („tyle litrów kawy wystarczyłoby na...”) wyświetlane na tabliczkach przy instalacjach, z wyraźnym oznaczeniem szacunków (§9).
- **Z *Museum of Memories (itch.io)*:** Ciepły, emocjonalny ton podpisów i tabliczek przy eksponatach — liczby nie powinny być zimnym raportem z Excela, lecz pretekstem do opowieści o życiu.
- **Z *MyGallery3D / Galerra / Menel*:** Proste udostępnianie jednym linkiem i niski próg wejścia w sterowanie 3D na desktopie i mobile bez konieczności instalowania czegokolwiek.
- **Z *Dear Data* (Data Physicalization):** Różnorodność form fizycznych instalacji — nie tylko powielanie jednego obiektu (stos filiżanek), ale też „ściany czasu”, „korytarze dystansu” czy zmiana światła i architektury sali zależnie od proporcji nawyków.
