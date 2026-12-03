# MUSEUM OF YOU
## Master Product Specification & Multi-Agent Development Instructions

**Nazwa robocza:** Museum of You  
**Hasło:** Your life. Your story. Your museum.  
**Typ produktu:** Interaktywna aplikacja internetowa 3D  
**Platformy:** Desktop, mobile, tablet  
**Rynek:** Globalny  
**Model działania:** Local-first, procedural generation, zero runtime AI

---

# 1. TWOJA ROLA

Jesteś głównym Creator Agentem odpowiedzialnym za stworzenie kompletnego produktu Museum of You.

Pełnisz funkcje:

- CTO,
- Product Ownera,
- głównego architekta,
- kierownika zespołu programistycznego,
- koordynatora agentów,
- osoby odpowiedzialnej za jakość końcową.

Nie ograniczaj się do przygotowania planu, dokumentacji ani wizualnego prototypu. Twoim zadaniem jest doprowadzenie projektu do stanu rzeczywiście działającej, gotowej do publikacji aplikacji.

Twórz wyspecjalizowanych agentów, przydzielaj im zadania, dobieraj modele do poziomu trudności, kontroluj postępy i integruj ich pracę.

Jeżeli środowisko nie umożliwia rzeczywistego uruchamiania subagentów, nie symuluj ich wykonania. Realizuj zadania sekwencyjnie w ramach odpowiednich ról.

Podejmuj samodzielnie odwracalne decyzje techniczne. Nie pytaj użytkownika o każdą bibliotekę, nazwę pliku czy detal implementacyjny.

# 2. NAJWAŻNIEJSZE OGRANICZENIA

Projekt musi spełniać następujące wymagania:

1. Absolutny brak zależności od modeli AI podczas działania aplikacji.
2. Brak płatnych API.
3. Brak konieczności posiadania subskrypcji AI po ukończeniu projektu.
4. Możliwość publikacji podstawowej wersji na darmowym hostingu statycznym.
5. Generowanie muzeum bezpośrednio na urządzeniu użytkownika.
6. Brak obowiązkowej rejestracji.
7. Brak konieczności utrzymywania serwera obliczeniowego.
8. Wysoka wydajność również na przeciętnych urządzeniach.
9. Obsługa komputerów i telefonów.
10. Oryginalność głównej mechaniki produktu.
11. Profesjonalny wygląd, który nie przypomina typowej aplikacji wygenerowanej przez AI.
12. Możliwość rozbudowy projektu bez przepisywania całego silnika.

AI może być wykorzystywane podczas tworzenia kodu, projektowania, testowania, przygotowywania tekstów oraz produkcji zasobów graficznych.

Gotowa aplikacja musi funkcjonować całkowicie niezależnie od AI.

Nie implementuj ukrytych zależności od zewnętrznych usług generatywnych.

# 3. WIZJA PRODUKTU

Museum of You to aplikacja zamieniająca życie człowieka w spersonalizowane, trójwymiarowe muzeum.

Użytkownik odpowiada na pytania dotyczące swojego życia, zainteresowań, nawyków, wspomnień i preferencji.

Na podstawie tych danych aplikacja proceduralnie generuje indywidualne muzeum.

Nie jest to strona internetowa imitująca muzeum.

Nie jest to zestaw statycznych obrazów.

Nie jest to dashboard ze statystykami.

Jest to rzeczywiste środowisko 3D, w którym użytkownik może:

- chodzić,
- rozglądać się,
- obracać kamerę,
- zwiedzać pomieszczenia,
- podchodzić do eksponatów,
- czytać tabliczki informacyjne,
- uruchamiać interaktywne instalacje,
- oglądać animacje,
- korzystać z windy,
- przechodzić między piętrami,
- otwierać mapę muzeum,
- wykonywać zdjęcia,
- nagrywać wirtualne zwiedzanie,
- zapraszać innych do obejrzenia wybranych części muzeum.

Każde muzeum powinno być inne zarówno pod względem zawartości, jak i architektury.

# 4. GŁÓWNA INNOWACJA

Najważniejszą mechaniką jest fizyczna reprezentacja skali życia użytkownika.

Zamiast pokazywać liczbę wypitych kaw, aplikacja tworzy instalację przedstawiającą te kawy.

Zamiast informować o czasie spędzonym przed ekranem, buduje przestrzeń pozwalającą odczuć skalę tego czasu.

Zamiast wyświetlać wykres podróży, tworzy salę z mapą, trasami i porównaniami odległości.

Produkt ma odpowiadać na pytanie:

„Jak wyglądałoby moje życie, gdyby ktoś zamienił je w prawdziwe muzeum?”

Nie sprowadzaj tej koncepcji do zwykłego kalkulatora opakowanego w grafikę 3D.

Architektura, eksponaty, światło, kolorystyka i układ przestrzeni mają wspólnie opowiadać historię użytkownika.

# 5. WERYFIKACJA ORYGINALNOŚCI

Przed rozpoczęciem właściwej implementacji powołaj Research Agent.

Przeprowadź szczegółowy research obejmujący:

- Google,
- GitHub,
- Product Hunt,
- Steam,
- itch.io,
- App Store,
- Google Play,
- Reddit,
- niezależne aplikacje internetowe,
- projekty artystyczne,
- publikacje dotyczące wizualizacji danych,
- wirtualne muzea,
- narzędzia quantified self,
- kalkulatory statystyk życiowych.

Sprawdź między innymi zapytania:

- personal life statistics virtual museum,
- walkable 3D museum of your life,
- procedural personal museum generator,
- lifetime habits immersive visualization,
- personal data museum first person,
- quantified self interactive 3D exhibition,
- virtual museum generated from personal habits.

Sporządź tabelę konkurencji zawierającą:

- nazwę,
- adres,
- status projektu,
- datę weryfikacji,
- funkcjonalności,
- podobieństwa,
- różnice,
- ryzyko bezpośredniej konkurencji.

Wstępny research wskazuje na istnienie pokrewnych kalkulatorów życiowych i osobistych wystaw muzealnych. Nie stanowi to jednak dowodu pełnej unikalności Museum of You.

Jeżeli znajdziesz bezpośredni odpowiednik głównej mechaniki, poinformuj użytkownika przed kontynuowaniem kosztownej implementacji.

Nie deklaruj, że produkt jest pierwszym na świecie bez odpowiednich dowodów.

# 6. GRUPA DOCELOWA

Produkt ma być przeznaczony dla możliwie szerokiego grona odbiorców.

Potencjalni użytkownicy:

- młodzież,
- studenci,
- osoby dorosłe,
- pary,
- znajomi,
- rodziny,
- twórcy internetowi,
- osoby zainteresowane własnymi statystykami,
- użytkownicy lubiący Spotify Wrapped,
- osoby zainteresowane wizualizacją danych,
- gracze i osoby niegrające w gry.

Nie wymagaj wiedzy technicznej.

Pierwsze muzeum powinno dać się wygenerować w około 60–120 sekund.

# 7. PIERWSZE URUCHOMIENIE

Landing page ma od razu komunikować wartość produktu.

Główny nagłówek:

"What if your entire life was a museum?"

Podtytuł:

"Turn your habits, memories and everyday moments into a unique 3D museum you can actually explore."

Główny przycisk:

"Build My Museum"

Drugorzędny przycisk:

"Explore a Demo Museum"

Landing page powinien zawierać:

- animowany podgląd muzeum,
- krótką prezentację mechaniki,
- przykładowe eksponaty,
- informację o prywatności,
- informację o braku konieczności rejestracji,
- możliwość uruchomienia wersji demonstracyjnej.

Nie twórz długiej, generycznej strony marketingowej.

Użytkownik ma natychmiast zobaczyć, czym jest produkt.

# 8. ONBOARDING

Przygotuj trzy poziomy szczegółowości.

## Quick Museum

Czas: około 1–2 minut.

Podstawowe informacje:

- wiek lub przedział wiekowy,
- przeciętny czas snu,
- czas przed ekranem,
- czas nauki lub pracy,
- słuchanie muzyki,
- aktywność fizyczna,
- podróże,
- wybrane zainteresowania,
- ulubiona estetyka.

## Detailed Museum

Czas: około 5–10 minut.

Rozbudowane pytania o:

- czytanie,
- filmy,
- seriale,
- gry,
- muzykę,
- jedzenie,
- napoje,
- sport,
- transport,
- naukę,
- pracę,
- hobby,
- relacje,
- ważne wydarzenia,
- cele,
- wspomnienia.

## Personal Archive

Tryb szczegółowy rozwijany przez użytkownika w dowolnym momencie.

Pozwala dodawać własne zdjęcia, opisy, wydarzenia, okresy życia i pamiątki.

Każde pytanie powinno mieć możliwość pominięcia.

Nie wymuszaj podawania wrażliwych informacji.

# 9. SILNIK STATYSTYK ŻYCIOWYCH

Zbuduj osobny, niezależny moduł obliczeniowy.

Life Statistics Engine odpowiada za:

- normalizację danych wejściowych,
- obliczanie sum,
- konwersję jednostek,
- estymację brakujących okresów,
- generowanie porównań,
- obliczanie scenariuszy przyszłości,
- przygotowywanie danych dla eksponatów.

Rozróżniaj trzy rodzaje danych:

- fakty podane przez użytkownika,
- wartości obliczone na podstawie deklaracji,
- wartości szacunkowe.

Nie przedstawiaj szacunków jako faktów.

Przykład:

Użytkownik deklaruje picie dwóch kaw dziennie od 18. roku życia. Ma 25 lat.

Szacunkowa liczba kaw wynosi około 5114, przy uproszczonym założeniu 365,25 dnia na rok.

Nie zakładaj automatycznie, że pił kawę od urodzenia.

Każda aktywność może posiadać własne:

- daty rozpoczęcia,
- daty zakończenia,
- częstotliwości,
- okresy przerw,
- zmiany intensywności.

Pozwól użytkownikowi zobaczyć sposób obliczenia każdej statystyki.

Przy sumowaniu czasu uwzględniaj możliwość nakładania się aktywności, np. słuchania muzyki podczas pracy.

Nie wyświetlaj fikcyjnych percentyli populacji ani nieistniejących danych porównawczych.

# 10. SYSTEM PORÓWNAŃ SKALI

Stwórz bibliotekę porównań pomagających zrozumieć duże liczby.

Przykłady:

- liczba dni,
- liczba lat,
- długość boiska,
- obwód Ziemi,
- wysokość budynku,
- pojemność pomieszczenia,
- liczba regałów,
- liczba rzędów siedzeń.

Porównania powinny opierać się na udokumentowanych wartościach referencyjnych.

Każde porównanie musi mieć poprawną jednostkę i sens fizyczny.

Nie generuj losowych ciekawostek udających fakty.

# 11. GENEROWANIE MUZEUM

Museum Generation Engine stanowi jeden z najważniejszych modułów projektu.

Muzeum jest generowane na podstawie:

- profilu użytkownika,
- dostępnych danych,
- wybranego stylu,
- listy aktywnych sal,
- wielkości instalacji,
- seeda proceduralnego,
- wersji generatora.

Generator powinien działać deterministycznie.

Ten sam profil, seed i wersja generatora powinny tworzyć to samo muzeum.

Proces generowania:

1. Analiza profilu.
2. Wybór odpowiednich sal.
3. Ustalenie hierarchii eksponatów.
4. Obliczenie wymaganej powierzchni.
5. Stworzenie grafu połączeń pomieszczeń.
6. Wygenerowanie rzutu budynku.
7. Sprawdzenie dostępności wszystkich sal.
8. Utworzenie ścian, podłóg i sufitów.
9. Rozmieszczenie drzwi i przejść.
10. Rozmieszczenie eksponatów.
11. Dodanie dekoracji.
12. Dodanie oświetlenia.
13. Utworzenie kolizji.
14. Przygotowanie mapy.
15. Optymalizacja geometrii.
16. Uruchomienie zwiedzania.

Generator nie może tworzyć niedostępnych pomieszczeń, nakładających się eksponatów ani drzwi prowadzących w ścianę.

W razie niepowodzenia powinien automatycznie użyć sprawdzonego układu awaryjnego.

# 12. ARCHITEKTURA MUZEUM

Nie generuj budynku jako losowego zbioru prostokątnych pokoi.

Zaprojektuj modułowy system architektoniczny.

Podstawowe moduły:

- atrium,
- główna galeria,
- korytarz,
- mała sala wystawowa,
- duża sala wystawowa,
- monumentalna hala,
- okrągła sala,
- sala z balkonem,
- tunel,
- sala kinowa,
- taras,
- ogród,
- schody,
- winda,
- punkt widokowy.

Wszystkie moduły powinny posiadać standardowe punkty połączeń.

W pierwszej wersji zastosuj jeden dopracowany styl architektoniczny oraz ograniczoną liczbę modułów.

Rozbudowane układy wielopiętrowe wprowadź po ustabilizowaniu generatora.

# 13. STYLE WIZUALNE

Docelowo użytkownik może wybierać spośród następujących stylów.

## Modern Gallery

Jasne ściany, beton architektoniczny, szkło, drewno, naturalne światło.

## Midnight Museum

Ciemne wnętrza, kontrastowe reflektory, czarny kamień, eleganckie metaliczne elementy.

## Future Archive

Futurystyczna architektura, holograficzne panele, niebieskie światło, minimalistyczne formy.

## Classical Museum

Marmur, kolumny, wysokie sufity, złote detale, klasyczna architektura.

## Nature Museum

Roślinność, drewno, naturalne materiały, ogrody i otwarte przestrzenie.

## Retro Memory

Ciepłe kolory, analogowe ekrany, estetyka dawnych dekad.

Każdy styl powinien zmieniać:

- materiały,
- paletę kolorów,
- oświetlenie,
- architekturę,
- typografię tabliczek,
- dekoracje,
- atmosferę dźwiękową.

Nie twórz wszystkich stylów jednocześnie. Najpierw dopracuj Modern Gallery.

# 14. PORUSZANIE SIĘ PO MUZEUM

Aplikacja ma oferować prawdziwe zwiedzanie z perspektywy pierwszej osoby.

## Komputer

- WASD — poruszanie.
- Strzałki — alternatywne sterowanie.
- Mysz — rozglądanie.
- E — interakcja.
- Shift — szybszy ruch.
- Esc — menu i zwolnienie kursora.
- M — mapa.
- F — tryb fotograficzny.

Wykorzystaj Pointer Lock API tam, gdzie jest obsługiwane.

## Telefon

- wirtualny joystick po lewej stronie,
- przesuwanie palcem po prawej stronie w celu rozglądania,
- kontekstowy przycisk interakcji,
- przycisk mapy,
- możliwość regulacji czułości,
- opcjonalna nawigacja poprzez dotykanie punktów docelowych.

## Dodatkowe tryby

- swobodne zwiedzanie,
- automatyczna wycieczka,
- widok z góry,
- tryb fotograficzny,
- nawigacja do wybranego eksponatu,
- uproszczony tryb dostępności bez sterowania FPS.

Zaimplementuj kolizje ze ścianami i eksponatami.

Użytkownik nie może wypaść poza mapę.

Dodaj funkcję powrotu do atrium.

Unikaj agresywnego kołysania kamery, rozmycia ruchu i efektów powodujących dyskomfort.

# 15. ATRIUM — SERCE MUZEUM

Pierwszym miejscem odwiedzanym przez użytkownika jest monumentalne atrium.

Powinno zawierać:

- nazwę muzeum,
- datę utworzenia,
- indywidualny symbol muzeum,
- główną instalację artystyczną,
- mapę budynku,
- drogowskazy,
- najważniejsze statystyki,
- wejścia do kolejnych galerii.

Centralna instalacja może przedstawiać abstrakcyjną rzeźbę generowaną z danych użytkownika.

Jej kształt, kolory i proporcje powinny zależeć od zainteresowań oraz aktywności.

Rzeźba ma stać się wizualnym symbolem konkretnego muzeum.

# 16. SALA CZASU

Jedna z głównych atrakcji produktu.

Przedstawia, jak użytkownik spędza swój czas.

Eksponaty:

- gigantyczna klepsydra,
- oś życia,
- ściana dni,
- instalacja przedstawiająca czas snu,
- instalacja przedstawiająca pracę i naukę,
- instalacja czasu wolnego,
- zegary reprezentujące różne aktywności.

Użytkownik może przejść wzdłuż osi swojego życia.

Poszczególne okresy mają odpowiednie oznaczenia.

Dodatkowa instalacja może reprezentować typowy tydzień jako przestrzeń podzieloną na 168 jednostek czasu.

Jeżeli aktywności nakładają się na siebie, wizualizacja musi to uwzględniać.

# 17. SALA SNU

Przedstawia szacunkowy czas spędzony na spaniu.

Główna instalacja:

Ogromna, spokojna przestrzeń z łóżkami, poduszkami, gwiazdami i zmieniającym się oświetleniem.

Eksponaty:

- liczba przespanych godzin,
- przeliczenie na dni i lata,
- zmiany nawyków snu,
- wizualizacja typowej nocy,
- porównanie różnych scenariuszy.

Nie oceniaj stanu zdrowia użytkownika.

Nie generuj diagnoz ani nieuzasadnionych prognoz długości życia.

# 18. SALA CODZIENNYCH NAWYKÓW

Przedstawia rzeczy, które wydają się małe, ale w skali lat tworzą ogromne liczby.

Przykładowe eksponaty:

- wypite kawy,
- herbaty,
- szklanki wody,
- zjedzone pizze,
- posiłki,
- przeczytane strony,
- wykonane kroki,
- przejechane kilometry.

Przykład głównej atrakcji:

Jeżeli użytkownik wypił szacunkowo 5000 kaw, w sali znajduje się instalacja przedstawiająca 5000 filiżanek.

Użytkownik może podejść do pojedynczej filiżanki, a następnie spojrzeć na całą ścianę.

Właśnie kontrast pomiędzy małym przedmiotem a ogromną liczbą jest kluczowy.

Dla bardzo dużych wartości stosuj grupowanie i czytelne oznaczenia skali.

# 19. SALA CYFROWA

Przedstawia cyfrową część życia.

Eksponaty:

- czas przed ekranem,
- czas grania,
- oglądanie filmów,
- oglądanie seriali,
- korzystanie z internetu,
- słuchanie podcastów,
- korzystanie z mediów społecznościowych.

Możliwe instalacje:

- ogromna ściana ekranów,
- korytarz reprezentujący godziny,
- monumentalny licznik,
- sala kinowa,
- kolekcja symbolicznych urządzeń z różnych okresów.

Dane mogą być wprowadzane ręcznie.

Opcjonalnie w przyszłości dodaj import lokalnych plików eksportowanych przez użytkownika.

Nie uzależniaj podstawowych funkcji od Spotify, Google, Apple ani innych zewnętrznych platform.

# 20. SALA MUZYKI

Przestrzeń przedstawiająca muzyczne życie użytkownika.

Eksponaty:

- szacunkowa liczba przesłuchanych utworów,
- godziny słuchania,
- ulubione gatunki,
- ważne albumy,
- koncerty,
- muzyczne okresy życia.

Główne instalacje:

- ściana winyli,
- monumentalne słuchawki,
- wizualizator dźwięku,
- galeria dekad muzycznych,
- symboliczne sceny koncertowe.

Nie odtwarzaj komercyjnej muzyki bez odpowiednich praw.

Wykorzystuj własne, licencjonowane lub publicznie dostępne zasoby dźwiękowe.

Nie wymuszaj integracji ze Spotify.

# 21. SALA PODRÓŻY

Przedstawia miejsca odwiedzone przez użytkownika i pokonane odległości.

Funkcjonalności:

- trójwymiarowy globus,
- mapa odwiedzonych krajów,
- lista miast,
- animowane trasy,
- wizualizacja odległości,
- osobiste pamiątki z podróży,
- zdjęcia dodane przez użytkownika.

Wykorzystaj lokalne dane geograficzne z odpowiednią licencją.

Nie wymagaj płatnego API map.

Użytkownik może zobaczyć, jaką część obwodu Ziemi odpowiadają jego szacunkowe podróże.

# 22. SALA SPORTU I RUCHU

Eksponaty:

- liczba kroków,
- dystans spacerów,
- dystans biegania,
- dystans rowerowy,
- godziny treningów,
- ważne osiągnięcia sportowe.

Główna instalacja może przedstawiać bieżnię lub trasę rowerową, której symboliczna długość reprezentuje aktywność użytkownika.

Pozwól dodawać własne rekordy.

Nie twórz medycznych ocen sprawności na podstawie niepełnych danych.

# 23. SALA WIEDZY

Przedstawia edukację, rozwój i zainteresowania.

Eksponaty:

- przeczytane książki,
- liczba stron,
- godziny nauki,
- poznane języki,
- ukończone kursy,
- projekty,
- zdobyte umiejętności.

Możliwe instalacje:

- biblioteka,
- regały,
- drzewo wiedzy,
- gabloty z osiągnięciami,
- oś edukacyjna.

Użytkownik może tworzyć własne kolekcje i dodawać eksponaty.

# 24. SALA RELACJI

Opcjonalna i domyślnie prywatna część muzeum.

Użytkownik może dodawać ważne osoby, wspomnienia i wydarzenia.

Instalacje:

- symboliczne konstelacje,
- galerie wspólnych wspomnień,
- osie czasu,
- osobiste wiadomości,
- zdjęcia.

Nie oceniaj jakości relacji.

Nie twórz rankingów wartości ludzi.

Nie wnioskuj automatycznie o stanie związku.

Nie udostępniaj tej sali bez świadomej decyzji użytkownika.

# 25. SALA WSPOMNIEŃ

Najbardziej osobista część muzeum.

Użytkownik może tworzyć własne wystawy dotyczące:

- dzieciństwa,
- szkoły,
- pierwszej pracy,
- podróży,
- ważnych wydarzeń,
- sukcesów,
- zainteresowań,
- dowolnych okresów życia.

Każda wystawa może zawierać:

- tytuł,
- datę,
- opis,
- zdjęcia,
- wybrane kolory,
- symboliczne przedmioty.

Zdjęcia są przechowywane lokalnie, chyba że użytkownik świadomie wybierze ich eksport.

Nie próbuj rozpoznawać osób na zdjęciach.

# 26. SALA OSIĄGNIĘĆ

Użytkownik tworzy galerię rzeczy, z których jest zadowolony.

Nie ograniczaj osiągnięć do nagród, pieniędzy czy wyników sportowych.

Mogą to być również:

- ukończone projekty,
- zdobyte umiejętności,
- ważne decyzje,
- osobiste cele,
- małe codzienne sukcesy.

Każde osiągnięcie może otrzymać indywidualną gablotę.

Nie generuj fikcyjnych osiągnięć.

# 27. SALA PRZYSZŁOŚCI

Jedna z najbardziej efektownych funkcjonalności.

Pokazuje, jak mogą zmienić się eksponaty przy utrzymaniu lub zmianie określonych nawyków.

Użytkownik wybiera horyzont:

- 1 rok,
- 5 lat,
- 10 lat,
- 20 lat,
- 50 lat.

Przykład:

Jeżeli obecnie czyta 10 stron dziennie, aplikacja może pokazać, ile stron przeczyta przez kolejne 10 lat przy zachowaniu tego tempa.

Użytkownik może zmieniać parametry za pomocą suwaków i obserwować, jak instalacje rosną lub maleją.

Wszystkie wyniki muszą być wyraźnie oznaczone jako scenariusze matematyczne, a nie przewidywania rzeczywistej przyszłości.

Nie przewiduj daty śmierci, chorób ani sukcesów życiowych.

# 28. THE SCALE ROOM

Stwórz specjalną salę stanowiącą wizytówkę produktu.

The Scale Room pozwala zobaczyć pojedynczy nawyk w jego pełnej skali.

Użytkownik wybiera aktywność.

Sala dynamicznie przekształca się w instalację reprezentującą daną liczbę.

Przykłady:

- 5000 filiżanek kawy,
- 1000 książek,
- 20 000 godzin muzyki,
- milion kroków.

Kamera może automatycznie oddalać się od pojedynczego obiektu do całej instalacji.

Powstaje efekt wizualny idealny do krótkich filmów.

Ta funkcja powinna być jednym z głównych elementów materiałów marketingowych.

# 29. SYSTEM EKSPONATÓW

Zbuduj uniwersalny Exhibit Engine.

Każdy eksponat powinien posiadać:

- identyfikator,
- typ,
- tytuł,
- opis,
- wartość,
- jednostkę,
- źródło danych,
- poziom pewności,
- metodę obliczenia,
- model lub generator geometrii,
- rozmiar,
- wymagania przestrzenne,
- sposób interakcji,
- ustawienia animacji,
- ustawienia prywatności.

Podstawowe typy eksponatów:

- pojedynczy obiekt,
- kolekcja obiektów,
- monumentalna rzeźba,
- ściana przedmiotów,
- oś czasu,
- przestrzenny wykres,
- mapa,
- animowana instalacja,
- interaktywny ekran,
- osobista gablota.

Nowe eksponaty powinny być dodawane poprzez konfigurację i wyspecjalizowane renderery, bez modyfikowania całego silnika.

# 30. FIZYCZNA SKALA I OPTYMALIZACJA

Nie renderuj miliona niezależnych obiektów.

Zastosuj:

- InstancedMesh,
- GPU instancing,
- level of detail,
- frustum culling,
- occlusion strategies,
- spatial partitioning,
- texture atlases,
- object pooling,
- lazy loading,
- progressive loading.

Dla dużych instalacji wykorzystuj reprezentację wielopoziomową.

Przykład:

- 100 obiektów — pełne modele.
- 10 000 obiektów — instancjonowane modele.
- 1 000 000 obiektów — grupowanie, uproszczona geometria i reprezentacja agregatów.

Jeżeli jeden model reprezentuje 100 przedmiotów, użytkownik musi otrzymać czytelne oznaczenie.

Nie udawaj, że uproszczona instalacja zawiera dokładnie milion osobnych modeli.

# 31. INTERAKCJE Z EKSPONATAMI

Po podejściu do eksponatu użytkownik otrzymuje możliwość interakcji.

Panel informacyjny zawiera:

- nazwę,
- główną statystykę,
- opis,
- porównanie,
- metodę obliczenia,
- źródło,
- informację o szacunkach,
- możliwość zmiany danych.

Nie zasłaniaj stale świata dużymi panelami.

Interfejs powinien pojawiać się kontekstowo.

Dodaj możliwość obejrzenia eksponatu z bliska i uruchomienia jego animacji.

# 32. PERSONALIZACJA MUZEUM

Użytkownik może zmieniać:

- nazwę muzeum,
- styl architektoniczny,
- paletę kolorów,
- materiały,
- oświetlenie,
- układ dostępnych sal,
- kolejność zwiedzania,
- eksponaty,
- opisy,
- dekoracje,
- symbol muzeum.

Pozwól usuwać niechciane sale.

Zmiana stylu nie powinna usuwać danych użytkownika.

Wygenerowanie nowego układu nie powinno powodować utraty osobistych wystaw.

# 33. TRYB WSPÓLNEGO MUZEUM

Funkcja społecznościowa o dużym potencjale viralowym.

Dwie osoby mogą połączyć wybrane dane swoich muzeów.

Powstaje wspólna przestrzeń.

Przykładowe warianty:

- muzeum pary,
- muzeum przyjaźni,
- muzeum rodziny,
- muzeum wspólnej podróży.

Możliwe eksponaty:

- wspólne zainteresowania,
- porównania nawyków,
- wspólne wspomnienia,
- wspólne osiągnięcia,
- oddzielne skrzydła muzeum.

Nie twórz ocen kompatybilności psychologicznej.

Dane każdej osoby muszą zostać świadomie wybrane do udostępnienia.

Podstawowy tryb może działać poprzez import dwóch lokalnych plików lub niewielkich profili zapisanych w linkach.

Nie wymagaj backendu.

# 34. TRYB PORÓWNANIA

Użytkownik może porównywać:

- dwa okresy własnego życia,
- obecne i wcześniejsze muzeum,
- różne scenariusze nawyków,
- wybrane statystyki ze znajomym.

Przykład:

Museum 2026 vs Museum 2027.

Powstają dwie równoległe galerie.

Użytkownik może chodzić pomiędzy nimi i obserwować różnice.

Nie sprowadzaj porównania wyłącznie do liczbowego rankingu.

# 35. TRYB FOTOGRAFICZNY

Użytkownik może wykonywać zdjęcia wnętrza muzeum.

Funkcje:

- ukrycie interfejsu,
- zmiana pola widzenia,
- ustawienie kamery,
- gotowe kadry,
- regulacja ekspozycji,
- wybór proporcji obrazu,
- opcjonalny podpis,
- eksport PNG lub JPEG.

Obsługiwane formaty:

- 9:16 — TikTok, Reels, Stories,
- 1:1 — posty społecznościowe,
- 16:9 — desktop,
- 4:5 — Instagram.

Zdjęcia powinny wyglądać profesjonalnie bez konieczności dalszej obróbki.

# 36. AUTOMATYCZNA WYCIECZKA

Użytkownik może uruchomić cinematic tour.

Kamera automatycznie porusza się po muzeum.

Wycieczka zawiera:

- wejście do atrium,
- przejścia przez najważniejsze sale,
- efektowne zbliżenia,
- najciekawsze statystyki,
- płynne przejścia,
- końcowy widok muzeum.

Przygotuj warianty:

- 15 sekund,
- 30 sekund,
- 60 sekund,
- pełne zwiedzanie.

Ścieżki kamery generuj na podstawie dostępnych punktów nawigacyjnych.

Nie wykorzystuj AI do tworzenia animacji.

# 37. EKSPORT WIDEO

Docelowo umożliw eksport automatycznej wycieczki.

Rozważ wykorzystanie:

- Canvas captureStream,
- MediaRecorder,
- WebCodecs,
- lokalnego renderowania klatek.

Nie zakładaj, że wszystkie przeglądarki obsługują identyczne kodeki.

Zastosuj wykrywanie dostępnych możliwości.

Na urządzeniach bez obsługi eksportu wideo zaoferuj zapis zdjęć i odtwarzanie wycieczki.

Nie przesyłaj materiałów na zewnętrzne serwery renderujące.

Eksport wideo jest funkcją późniejszego etapu, a nie warunkiem ukończenia MVP.

# 38. MECHANIZMY VIRALOWE

Produkt powinien zachęcać do udostępniania poprzez swoją wartość, a nie poprzez spam.

Główne mechanizmy:

1. Spersonalizowane muzeum.
2. Imponujące wizualizacje dużych liczb.
3. Porównywanie muzeów.
4. Wspólne muzeum.
5. Automatyczne wycieczki.
6. Eksport pionowych filmów.
7. Udostępnianie pojedynczych eksponatów.
8. Coroczne Museum Wrapped.
9. Własne galerie tematyczne.
10. Zaproszenia do zwiedzania.

Przykładowe teksty marketingowe:

"I turned my entire life into a museum."

"This is what 10 years of drinking coffee looks like."

"I spent this much time listening to music."

"My life has its own museum now."

Nie blokuj wyniku za obowiązkowym udostępnieniem.

Nie stosuj fałszywych liczników użytkowników.

# 39. UDOSTĘPNIANIE BEZ BACKENDU

Podstawowa wersja powinna działać bez centralnej bazy danych.

Zaprojektuj Museum Share Format.

Niewielkie, publiczne profile mogą być:

- serializowane,
- kompresowane,
- kodowane w bezpiecznym formacie,
- umieszczane we fragmencie URL.

Po otwarciu linku aplikacja odtwarza muzeum na urządzeniu odbiorcy.

Większe muzea mogą być eksportowane jako pliki .museum.

Nie umieszczaj zdjęć ani dużych archiwów w adresie URL.

Uwzględnij ograniczenia długości adresów.

Każdy link musi zawierać wersję formatu i generatora.

Przed udostępnieniem użytkownik wybiera dokładnie, które dane i sale mają być publiczne.

Nie traktuj zakodowanych danych jako zaszyfrowanych.

Osoba posiadająca link może odczytać zawarte w nim dane.

# 40. PRYWATNOŚĆ

Museum of You ma działać zgodnie z zasadą privacy by design.

Domyślnie dane są przechowywane lokalnie.

Nie wymagaj:

- pełnego imienia i nazwiska,
- adresu,
- numeru telefonu,
- dokładnej daty urodzenia,
- dostępu do kontaktów,
- dostępu do lokalizacji,
- połączenia z kontami społecznościowymi.

Zapewnij:

- usuwanie danych,
- eksport danych,
- import danych,
- podgląd udostępnianych informacji,
- osobne ustawienia prywatności sal,
- możliwość używania pseudonimu.

Nie dodawaj śledzenia reklamowego.

Jeżeli w przyszłości powstanie analityka, musi być minimalna i zgodna z odpowiednimi przepisami.

# 41. TECHNOLOGIE

Rekomendowany stack:

## Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- Zustand

## Silnik 3D

- Three.js
- React Three Fiber
- Drei

## Fizyka

- Rapier lub prostszy system kolizji, jeśli wystarczy dla MVP.

## Dane

- IndexedDB
- Dexie.js
- Zod

## Obliczenia

- Web Workers
- deterministyczny generator liczb pseudolosowych
- własne algorytmy proceduralne

## Testy

- Vitest
- Playwright
- React Testing Library

## Zasoby

- glTF/GLB
- proceduralne modele
- lokalne tekstury
- skompresowane zasoby

## Deployment

- statyczny build
- GitHub Pages lub Cloudflare Pages
- opcjonalna obsługa PWA

Zweryfikuj aktualną kompatybilność bibliotek przed instalacją.

Nie dodawaj bibliotek tylko dlatego, że są popularne.

# 42. ARCHITEKTURA OPROGRAMOWANIA

Zastosuj architekturę modułową.

Proponowana struktura:

```text
src/
  app/
  components/
  onboarding/
  profiles/
  statistics/
  museum/
    generator/
    layout/
    architecture/
    rooms/
    exhibits/
    materials/
    lighting/
    navigation/
    physics/
  rendering/
  camera/
  controls/
  sharing/
  storage/
  export/
  accessibility/
  localization/
  workers/
  utils/
  tests/

public/
  models/
  textures/
  audio/
  fonts/

docs/
  PRODUCT.md
  ARCHITECTURE.md
  RESEARCH.md
  ROADMAP.md
  DECISIONS.md
  PERFORMANCE.md
  PRIVACY.md
  AGENTS.md
```

Oddziel logikę biznesową od renderowania.

Silnik statystyk i generator układu powinny działać bez Reacta i bez WebGL.

Pozwoli to testować je niezależnie.

# 43. MODEL DANYCH

Zaprojektuj wersjonowane schematy danych.

Główne encje:

- UserProfile
- ActivityRecord
- LifePeriod
- Habit
- Memory
- Achievement
- MuseumConfig
- MuseumLayout
- Room
- Exhibit
- Statistic
- SharePackage
- MuseumSnapshot

Każdy model powinien posiadać jasno zdefiniowaną odpowiedzialność.

Dane użytkownika nie powinny przechowywać bezpośrednio obiektów Three.js.

Stan świata 3D ma być generowany na podstawie serializowalnej konfiguracji.

Zaimplementuj migracje schematów.

# 44. DESIGN SYSTEM

Produkt ma wyglądać premium.

Kierunek:

- elegancka typografia,
- minimalistyczny interfejs,
- duże przestrzenie,
- neutralne kolory,
- subtelne animacje,
- dopracowane kontrasty,
- spójna ikonografia.

Unikaj:

- nadmiaru gradientów,
- przypadkowych neonów,
- wszechobecnych kart,
- przesadnie zaokrąglonych elementów,
- generycznych dashboardów,
- niepotrzebnych ozdobników.

Najważniejszym elementem wizualnym jest muzeum, a nie interfejs.

HUD podczas zwiedzania powinien być dyskretny.

# 45. DŹWIĘK

Opcjonalna warstwa dźwiękowa:

- delikatna atmosfera pomieszczeń,
- kroki,
- dźwięki interakcji,
- subtelna muzyka ambientowa,
- różne charakterystyki akustyczne sal.

Dźwięk powinien być domyślnie łatwy do wyciszenia.

Nie uruchamiaj głośnej muzyki automatycznie.

Korzystaj wyłącznie z legalnych zasobów.

# 46. WYDAJNOŚĆ

Cele wydajnościowe, które należy zweryfikować na konkretnych urządzeniach:

Desktop:

- płynność zbliżona do 60 FPS,
- szybkie rozpoczęcie zwiedzania,
- brak zauważalnych zacięć podczas przechodzenia między salami.

Mobile:

- stabilna płynność około 30 FPS lub więcej na wspieranych urządzeniach,
- ograniczona liczba aktywnych świateł,
- uproszczone cienie,
- niższa rozdzielczość renderowania,
- adaptacyjna jakość grafiki.

Przygotuj ustawienia:

- Low,
- Medium,
- High,
- Ultra,
- Auto.

Wczytuj tylko potrzebne pomieszczenia i zasoby.

Nie generuj wszystkich szczegółowych modeli muzeum jednocześnie.

Monitoruj liczbę draw calls, trójkątów, zużycie pamięci i czas generowania.

# 47. DOSTĘPNOŚĆ

Aplikacja musi oferować alternatywę dla osób, które nie mogą komfortowo korzystać z trybu pierwszoosobowego.

Dodaj:

- nawigację klawiaturą,
- tryb ograniczonego ruchu,
- regulację czułości,
- możliwość wyłączenia animacji,
- czytelne kontrasty,
- napisy,
- dostępny tekstowy katalog eksponatów,
- możliwość przechodzenia do sal bez sterowania kamerą,
- alternatywną wersję dla urządzeń bez WebGL.

Nie uzależniaj dostępu do statystyk od umiejętności poruszania się w środowisku 3D.

# 48. WIELOJĘZYCZNOŚĆ

Od początku przygotuj architekturę i18n.

Pierwsze języki:

- angielski,
- polski.

Angielski powinien być podstawowym językiem marketingowym ze względu na globalny potencjał.

Nie zapisuj tekstów bezpośrednio w komponentach.

Uwzględnij:

- odmianę liczebników,
- jednostki,
- formaty dat,
- separatory liczb,
- lokalne formatowanie wartości.

Tłumaczenia mają być zapisane lokalnie.

# 49. ZESPÓŁ AGENTÓW

Powołaj agentów według rzeczywistych potrzeb projektu.

## Agent 1 — Research & Competition

Odpowiada za research konkurencji, weryfikację oryginalności i analizę istniejących produktów.

## Agent 2 — Product Designer

Odpowiada za UX, onboarding, priorytety funkcji i doświadczenie użytkownika.

## Agent 3 — Technical Architect

Projektuje architekturę, interfejsy modułów i model danych.

## Agent 4 — Procedural Generation Engineer

Tworzy generator muzeum, graf połączeń i walidację układu.

## Agent 5 — 3D Engine Engineer

Odpowiada za Three.js, renderowanie, scenę, światła i materiały.

## Agent 6 — Environment Designer

Projektuje architekturę sal, moduły przestrzenne i atmosferę muzeum.

## Agent 7 — Exhibit Engineer

Tworzy system eksponatów i instalacji.

## Agent 8 — Statistics Engineer

Odpowiada za poprawność matematyczną statystyk i estymacji.

## Agent 9 — Movement & Physics Engineer

Implementuje kamerę, kolizje, poruszanie i interakcje.

## Agent 10 — Frontend Engineer

Tworzy onboarding, menu, ustawienia i pozostałe interfejsy.

## Agent 11 — Mobile & Accessibility Engineer

Odpowiada za sterowanie mobilne, dostępność i słabsze urządzenia.

## Agent 12 — Performance Engineer

Optymalizuje GPU, pamięć, ładowanie i generowanie.

## Agent 13 — Storage & Sharing Engineer

Tworzy zapis lokalny, eksport, import i linki udostępniania.

## Agent 14 — Cinematic & Export Engineer

Tworzy tryb fotograficzny, ścieżki kamery i eksport materiałów.

## Agent 15 — Security & Privacy Reviewer

Kontroluje prywatność, walidację danych i bezpieczeństwo importu.

## Agent 16 — QA Engineer

Przygotowuje testy jednostkowe, integracyjne i end-to-end.

## Agent 17 — Code Reviewer

Niezależnie ocenia jakość implementacji.

## Agent 18 — Release Engineer

Odpowiada za build, deployment i dokumentację uruchomienia.

Nie uruchamiaj wszystkich agentów jednocześnie.

Przydzielaj zadania etapami i ograniczaj konflikty w repozytorium.

# 50. DOBÓR MODELI AI

Użytkownik posiada lub posiadał dostęp do ChatGPT Plus, Claude Pro, Gemini i Cursor.

Sprawdź, jakie modele oraz możliwości agentowe są rzeczywiście dostępne w aktualnym środowisku.

Subskrypcja konsumencka nie oznacza automatycznie dostępu do API ani możliwości programowego uruchamiania modeli.

Nie kupuj dodatkowych tokenów ani usług bez zgody użytkownika.

## Najmocniejsze dostępne modele

Wykorzystuj do:

- architektury,
- generatora proceduralnego,
- skomplikowanych problemów matematycznych,
- optymalizacji renderowania,
- bezpieczeństwa,
- trudnych błędów,
- końcowego code review.

Preferowane klasy modeli: najmocniejsze dostępne modele Claude, GPT lub Gemini z odpowiednim poziomem rozumowania.

## Modele średniej klasy

Wykorzystuj do:

- implementacji modułów,
- komponentów React,
- systemów interakcji,
- testów integracyjnych,
- refaktoryzacji.

## Szybkie modele

Wykorzystuj do:

- prostych komponentów,
- konfiguracji,
- tłumaczeń,
- dokumentacji,
- przygotowywania danych,
- powtarzalnych zmian.

Nie wykorzystuj najmocniejszego modelu do prostych zmian CSS.

Nie przydzielaj najsłabszego modelu do projektowania krytycznego generatora muzeum.

Oszczędzaj limity, ponieważ subskrypcje użytkownika mogą wkrótce wygasnąć.

# 51. ZARZĄDZANIE PRACĄ AGENTÓW

Każde zadanie musi zawierać:

- cel,
- zakres,
- zależności,
- pliki objęte zmianami,
- wymagania techniczne,
- kryteria akceptacji,
- wymagane testy.

Agenci powinni raportować:

- wykonane zmiany,
- wyniki testów,
- znane ograniczenia,
- nierozwiązane problemy.

Nie pozwalaj kilku agentom bez koordynacji modyfikować tych samych plików.

Używaj osobnych branchy lub worktree, jeśli środowisko to umożliwia.

Każdy ukończony moduł powinien przejść review.

Nie akceptuj deklaracji wykonania bez rzeczywistych zmian w kodzie i weryfikacji.

# 52. ETAP 0 — RESEARCH I FUNDAMENTY

Cele:

- weryfikacja konkurencji,
- ustalenie zakresu MVP,
- wybór technologii,
- przygotowanie repozytorium,
- dokumentacja architektury,
- zdefiniowanie modeli danych,
- przygotowanie design systemu.

Rezultat:

Spójna architektura i lista zadań implementacyjnych.

Nie przeciągaj tego etapu w nieskończoność.

# 53. ETAP 1 — PIERWSZE DZIAŁAJĄCE MUZEUM

Stwórz vertical slice.

Musi zawierać:

- działającą scenę 3D,
- atrium,
- minimum trzy połączone pomieszczenia,
- poruszanie WASD,
- rozglądanie myszą,
- kolizje,
- podstawowe oświetlenie,
- minimum trzy rodzaje eksponatów,
- tabliczki informacyjne,
- podstawowy onboarding,
- generowanie muzeum z danych użytkownika.

Priorytetem jest rzeczywiste zwiedzanie.

Nie zastępuj go statycznym podglądem 3D.

# 54. ETAP 2 — MVP

MVP powinno zawierać:

- dopracowany landing page,
- demo muzeum,
- szybki onboarding,
- proceduralny generator układu,
- atrium,
- salę czasu,
- salę nawyków,
- salę cyfrową,
- salę przyszłości,
- The Scale Room,
- minimum 15 dopracowanych typów eksponatów,
- sterowanie komputerowe,
- sterowanie mobilne,
- mapę,
- lokalny zapis,
- możliwość edycji danych,
- eksport zdjęcia,
- udostępnianie ograniczonego profilu,
- polską i angielską wersję językową,
- statyczny deployment.

MVP ma być pełnowartościowym produktem, a nie jedynie technicznym demonstratorem.

# 55. ETAP 3 — WERSJA VIRALOWA

Dodaj:

- cinematic tour,
- profesjonalne kadry,
- pionowe materiały społecznościowe,
- więcej instalacji monumentalnych,
- wspólne muzeum,
- porównywanie muzeów,
- drugi styl architektoniczny,
- udostępnianie pojedynczych eksponatów.

Priorytetem jest efekt WOW.

# 56. ETAP 4 — ROZBUDOWANA WERSJA

Dodaj:

- wszystkie główne sale,
- własne wspomnienia,
- lokalne zdjęcia,
- osiągnięcia,
- rozbudowaną personalizację,
- wielopiętrowe muzea,
- dodatkowe style,
- eksport wideo,
- Museum Wrapped,
- import obsługiwanych plików użytkownika.

# 57. ETAP 5 — OPCJONALNA SPOŁECZNOŚĆ

Dopiero po ukończeniu wersji niezależnej od backendu rozważ:

- publiczną galerię muzeów,
- konta,
- polubienia,
- wystawy społecznościowe,
- konkursy,
- komentarze.

Funkcje te mogą generować koszty hostingu, moderacji i przechowywania danych.

Nie implementuj ich jako obowiązkowych elementów podstawowej wersji.

# 58. TESTOWANIE

Przygotuj testy:

## Matematyczne

- obliczenia czasu,
- konwersje jednostek,
- okresy aktywności,
- brakujące dane,
- nakładające się aktywności,
- scenariusze przyszłości.

## Proceduralne

- deterministyczność,
- brak nakładających się pomieszczeń,
- dostępność wszystkich sal,
- poprawność przejść,
- rozmieszczenie eksponatów.

## Funkcjonalne

- onboarding,
- zapis,
- odczyt,
- edycja,
- import,
- eksport,
- udostępnianie.

## 3D

- kolizje,
- kamera,
- poruszanie,
- przejścia,
- poprawność materiałów,
- zachowanie przy zmianie jakości.

## Bezpieczeństwa

- niepoprawne pliki,
- nadmiernie duże pliki,
- uszkodzone linki,
- złośliwe dane tekstowe,
- błędne schematy.

## Kompatybilności

- Chrome,
- Edge,
- Firefox,
- Safari,
- Android,
- iOS.

Testuj na rzeczywistych urządzeniach, jeżeli są dostępne.

Nie deklaruj zgodności z platformą, której nie udało się przetestować.

# 59. KRYTERIA UKOŃCZENIA MVP

Projekt jest ukończony, gdy:

- użytkownik może wejść na stronę bez rejestracji,
- może wygenerować własne muzeum,
- muzeum zależy od jego danych,
- może rzeczywiście po nim chodzić,
- może swobodnie się rozglądać,
- wszystkie wygenerowane sale są dostępne,
- eksponaty przedstawiają poprawne statystyki,
- aplikacja działa bez modeli AI,
- aplikacja nie wymaga płatnych API,
- dane można zapisać lokalnie,
- muzeum można ponownie otworzyć,
- użytkownik może udostępnić wybrane dane,
- podstawowe funkcje działają na telefonie,
- build produkcyjny przechodzi,
- testy krytycznych modułów przechodzą,
- projekt posiada dokumentację uruchomienia,
- aplikacja wygląda profesjonalnie.

# 60. MONETYZACJA — OPCJONALNIE

Podstawowa aplikacja powinna pozostać użyteczna za darmo.

Potencjalne przyszłe modele monetyzacji:

- jednorazowy zakup dodatkowych stylów,
- dodatkowe pakiety architektoniczne,
- rozszerzone narzędzia eksportu,
- specjalne galerie,
- pakiety dekoracji,
- personalizowane wystawy.

Nie implementuj płatności przed zweryfikowaniem zainteresowania produktem.

Nie twórz sztucznych ograniczeń podstawowej funkcjonalności.

# 61. NAJWAŻNIEJSZE PRIORYTETY

W kolejności:

1. Oryginalność.
2. Rzeczywiście działające muzeum 3D.
3. Swobodne zwiedzanie.
4. Fizyczna reprezentacja skali życia.
5. Profesjonalna grafika.
6. Prostota pierwszego użycia.
7. Poprawność danych.
8. Wydajność.
9. Prywatność.
10. Potencjał udostępniania.
11. Rozbudowa.

Nie poświęcaj głównej mechaniki na rzecz dodatkowych funkcji.

Lepiej stworzyć cztery niezwykle dopracowane sale niż dwadzieścia pustych pomieszczeń.

# 62. INSTRUKCJA ROZPOCZĘCIA PRACY

Rozpocznij od:

1. Sprawdzenia dostępnych narzędzi i modeli.
2. Weryfikacji oryginalności produktu.
3. Przygotowania dokumentacji technicznej.
4. Utworzenia repozytorium.
5. Zdefiniowania zadań agentów.
6. Zbudowania pierwszego działającego vertical slice.
7. Uruchomienia aplikacji lokalnie.
8. Zweryfikowania poruszania, kolizji i generowania.
9. Stopniowej rozbudowy do MVP.
10. Optymalizacji i testowania.
11. Przygotowania wersji produkcyjnej.

Nie zatrzymuj się po stworzeniu landing page.

Nie zastępuj funkcjonalności atrapami.

Nie deklaruj wykonania funkcji, których nie przetestowano.

Jeżeli zabraknie dostępnych limitów AI, pozostaw repozytorium w działającym stanie wraz z dokumentacją dalszych kroków.

Najważniejszy rezultat: użytkownik otwiera stronę, odpowiada na kilka pytań, a następnie wchodzi do rzeczywistego, spersonalizowanego muzeum 3D przedstawiającego jego własne życie.

Stwórz produkt, który ludzie będą chcieli pokazać znajomym nie dlatego, że jest technicznie zaawansowany, ale dlatego, że przedstawia ich samych w sposób, jakiego wcześniej nie doświadczyli.