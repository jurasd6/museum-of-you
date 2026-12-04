import type { Dictionary } from './en'

export const pl: Dictionary = {
  // App & navigation
  'app.brand': 'Museum of You',
  'app.lang.label': 'Język',
  'app.lang.en': 'EN',
  'app.lang.pl': 'PL',
  'app.back': 'Wstecz',
  'app.resume': 'Wróć do muzeum',
  'app.editAnswers': 'Edytuj odpowiedzi',
  'app.exitHome': 'Wyjdź na stronę główną',
  'app.untitledMuseum': 'Moje Muzeum',
  'app.museum.titlePrefix': 'Muzeum',
  'app.museum.placeholderTitle': 'Widok muzeum 3D',
  'app.museum.placeholderDesc':
    'Scena kontrolna 3D jest aktywna. Pełne proceduralne sale i eksponaty zostaną podpięte w E1-06.',
  'app.museum.summaryAnswers': 'Zebrane odpowiedzi',
  'app.museum.skippedAll': 'Wszystkie kroki pominięto — pusta baza muzeum gotowa.',

  // Landing (docs/design/landing.md)
  'landing.hero.title': 'A gdyby całe Twoje życie było muzeum?',
  'landing.hero.subtitle':
    'Zamień swoje nawyki, wspomnienia i codzienne chwile w unikalne muzeum 3D, po którym możesz chodzić.',
  'landing.cta.primary': 'Zbuduj moje muzeum',
  'landing.cta.secondary': 'Zwiedź muzeum demo',
  'landing.cta.demoDisabledHint': 'Muzeum demo zostanie włączone po podpięciu generatora 3D.',
  'landing.cta.demoExampleNote': 'Fikcyjny profil przykładowy — to nie są dane osobowe.',
  'landing.hero.trust': 'Działa lokalnie w przeglądarce. Bez konta, bez rejestracji, zero AI w tle.',
  'landing.preview.caption': 'Podgląd na żywo · Modern Gallery (profil demo)',
  'landing.preview.ariaLabel': 'Podgląd 3D Atrium Museum of You na żywo (profil demo)',
  'landing.preview.diagramTitle': 'Atrium · Oś galerii',
  'landing.preview.fallbackAria': 'Rysunek architektoniczny Atrium w Museum of You',
  'landing.exhibits.heading': 'Od liczb do fizycznej przestrzeni',
  'landing.exhibits.badge': 'Profil przykładowy',
  'landing.exhibits.estimateBadge': 'Szacunek',
  'landing.exhibit.1.title': '{count} filiżanek kawy',
  'landing.exhibit.1.desc':
    '2 filiżanki dziennie od 18. do 25. roku życia — ściana ~{models} modeli ({scale}).',
  'landing.exhibit.2.title': '{count} godzin snu',
  'landing.exhibit.2.desc':
    '7,5 godziny na dobę od urodzenia do 25. roku życia — szacunek z jawnym założeniem.',
  'landing.exhibit.3.title': '{count} godzin przed ekranem / rok',
  'landing.exhibit.3.desc':
    '4,5 godziny dziennie × 365,25 dnia — wynik roczny bez założonego wieku startu.',
  'landing.privacy.1.title': 'Domyślnie lokalnie',
  'landing.privacy.1.body':
    'Twoje odpowiedzi zostają w przeglądarce (IndexedDB). Eksport i usunięcie w dowolnej chwili.',
  'landing.privacy.2.title': 'Bez rejestracji',
  'landing.privacy.2.body':
    'Zacznij w 60 sekund bez e-maila, hasła i zewnętrznych kont.',
  'landing.privacy.3.title': 'Jawne obliczenia',
  'landing.privacy.3.body':
    'Każdy eksponat pokazuje, czy liczba jest faktem, obliczeniem czy szacunkiem.',
  'landing.footer.brand': 'Museum of You · Lokalne muzeum 3D',
  'landing.footer.a11y': 'Otwórz tekstowy katalog (Demo)',

  // Quick Onboarding (docs/design/onboarding-quick.md)
  'onboarding.header.title': 'Szybka konfiguracja (60–120 s)',
  'onboarding.stepCounter': 'Krok {current} z {total}',
  'onboarding.nav.back': 'Wstecz',
  'onboarding.nav.skip': 'Pomiń',
  'onboarding.nav.next': 'Dalej',
  'onboarding.nav.generate': 'Wygeneruj moje muzeum',
  'onboarding.validation.range': 'Wpisz wartość z zakresu od {min} do {max}.',
  'onboarding.validation.integer': 'Wpisz liczbę całkowitą.',

  // Step 1
  'onboarding.step1.title': 'Nadaj swojemu muzeum tytuł',
  'onboarding.step1.subtitle': 'Opcjonalnie — możesz podać pseudonim lub zostawić puste.',
  'onboarding.step1.label': 'Tytuł muzeum',
  'onboarding.step1.placeholder': 'Muzeum Aleksa',
  'onboarding.step1.hint': 'Maks. 48 znaków. Po pominięciu użyjemy „Moje Muzeum”.',

  // Step 2
  'onboarding.step2.title': 'Ile masz lat?',
  'onboarding.step2.subtitle': 'Wybierz przedział lub rok urodzenia — bez dokładnej daty.',
  'onboarding.step2.modeRange': 'Przedział wiekowy',
  'onboarding.step2.modeYear': 'Rok urodzenia',
  'onboarding.step2.yearLabel': 'Rok urodzenia (1920–2020)',
  'onboarding.step2.yearPlaceholder': '1996',
  'onboarding.step2.rangeHint': 'Dla przedziału silnik używa jego środka jako szacunku.',
  'quick.age.under18': 'Poniżej 18',
  'quick.age.18to24': '18–24',
  'quick.age.25to34': '25–34',
  'quick.age.35to44': '35–44',
  'quick.age.45to54': '45–54',
  'quick.age.55to64': '55–64',
  'quick.age.65plus': '65+',

  // Step 3
  'onboarding.step3.title': 'Ile godzin śpisz przeciętnie w ciągu doby?',
  'onboarding.step3.subtitle': 'Zasila Tydzień 168h oraz Zegar snu w Sali Czasu.',
  'onboarding.step3.unit': 'h / dzień',

  // Step 4
  'onboarding.step4.title': 'Ile czasu poświęcasz na pracę lub naukę?',
  'onboarding.step4.subtitle': 'Przeciętna liczba godzin dziennie i dni w tygodniu.',
  'onboarding.step4.hoursLabel': 'Godziny dziennie',
  'onboarding.step4.hoursUnit': 'h / dzień',
  'onboarding.step4.daysLabel': 'Dni w tygodniu',
  'onboarding.step4.daysUnit': 'dni / tydz.',

  // Step 5
  'onboarding.step5.title': 'Czas przed ekranem dziennie',
  'onboarding.step5.subtitle': 'Zaznacz, jeśli pokrywa się z pracą lub nauką.',
  'onboarding.step5.unit': 'h / dzień',
  'onboarding.step5.overlapLabel': 'Częściowo w czasie pracy lub nauki',

  // Step 6
  'onboarding.step6.title': 'Małe codzienne nawyki',
  'onboarding.step6.subtitle':
    'Wpisz tylko te, które Cię dotyczą. Podaj wiek startu, by nie liczyć od urodzenia.',
  'onboarding.step6.sinceAge': 'Od wieku',
  'onboarding.step6.notApplicable': 'Nie dotyczy',
  'onboarding.step6.coffee.label': 'Kawa',
  'onboarding.step6.coffee.unit': 'filiżanki/dzień',
  'onboarding.step6.tea.label': 'Herbata',
  'onboarding.step6.tea.unit': 'kubki/dzień',
  'onboarding.step6.water.label': 'Woda',
  'onboarding.step6.water.unit': 'szklanki/dzień',
  'onboarding.step6.pizza.label': 'Pizza',
  'onboarding.step6.pizza.unit': 'kawałki/dzień',
  'onboarding.step6.reading.label': 'Czytanie',
  'onboarding.step6.reading.unit': 'strony/dzień',
  'onboarding.step6.steps.label': 'Kroki',
  'onboarding.step6.steps.unit': 'kroki/dzień',
  'onboarding.step6.km.label': 'Dystans pieszo',
  'onboarding.step6.km.unit': 'km/dzień',

  // Step 7
  'onboarding.step7.title': 'Muzyka i aktywność fizyczna',
  'onboarding.step7.subtitle': 'Kształtuje zegary w Sali Czasu i proporcje rzeźby w Atrium.',
  'onboarding.step7.musicLabel': 'Słuchanie muzyki',
  'onboarding.step7.musicUnit': 'h / dzień',
  'onboarding.step7.musicOverlap': 'W tle podczas innych zajęć',
  'onboarding.step7.movementLabel': 'Ruch / sport',
  'onboarding.step7.movementUnit': 'h / tydz.',

  // Step 8
  'onboarding.step8.title': 'Rytm podróży i główne zainteresowania',
  'onboarding.step8.subtitle': 'Wpływa na główną rzeźbę w Atrium i kolejność sal.',
  'onboarding.step8.travelLabel': 'Jak często podróżujesz?',
  'onboarding.step8.travel.rarely': 'Rzadko',
  'onboarding.step8.travel.few_times': 'Kilka razy w roku',
  'onboarding.step8.travel.often': 'Często',
  'onboarding.step8.travel.very_often': 'Bardzo często',
  'onboarding.step8.interestsLabel': 'Główne zainteresowania (maks. 5)',
  'onboarding.step8.interest.books': 'Książki',
  'onboarding.step8.interest.film': 'Film',
  'onboarding.step8.interest.music': 'Muzyka',
  'onboarding.step8.interest.gaming': 'Gry',
  'onboarding.step8.interest.sport': 'Sport',
  'onboarding.step8.interest.science': 'Nauka',
  'onboarding.step8.interest.design': 'Design',
  'onboarding.step8.interest.travel': 'Podróże',
  'onboarding.step8.interest.cooking': 'Gotowanie',
  'onboarding.step8.interest.nature': 'Natura',

  // Step 9
  'onboarding.step9.title': 'Styl architektoniczny',
  'onboarding.step9.subtitle': 'Modern Gallery jest gotowy; kolejne wkrótce.',
  'onboarding.step9.style.modern_gallery.title': 'Modern Gallery',
  'onboarding.step9.style.modern_gallery.desc':
    'Ciepły alabaster, akcenty architektonicznego mosiądzu, naturalne światło dzienne.',
  'onboarding.step9.style.midnight_museum.title': 'Midnight Museum',
  'onboarding.step9.style.future_archive.title': 'Future Archive',
  'onboarding.step9.style.classical.title': 'Klasyczny',
  'onboarding.step9.comingSoon': 'Wkrótce po MVP',

  // Building screen (docs/design/onboarding-quick.md §4)
  'building.title': 'Budowanie Twojego muzeum',
  'building.stage.1': 'Obliczanie statystyk życiowych…',
  'building.stage.2': 'Projektowanie sal i połączeń…',
  'building.stage.3': 'Rozmieszczanie eksponatów i oświetlenia…',
  'building.stage.4': 'Gotowe.',
  'building.enter': 'Wejdź do muzeum',
  'building.catalog': 'Otwórz katalog tekstowy',
  'building.editAnswers': 'Edytuj odpowiedzi',
  'build.error.title': 'Nie udało się zbudować Twojego muzeum',
  'build.error.generation':
    'Generator muzeum nie zdołał rozmieścić wszystkich sal dla tych odpowiedzi. Twoje odpowiedzi są bezpieczne na tym urządzeniu — spróbuj je lekko zmienić albo zbudować muzeum ponownie.',
  'build.error.validation':
    'Wygenerowane muzeum nie przeszło naszych kontroli spójności, więc go nie otworzyliśmy. Twoje odpowiedzi są bezpieczne na tym urządzeniu — spróbuj zbudować je ponownie albo edytuj odpowiedzi.',
  'build.error.unexpected':
    'Podczas budowania muzeum wydarzyło się coś nieoczekiwanego. Twoje odpowiedzi są bezpieczne na tym urządzeniu — spróbuj zbudować muzeum ponownie.',
  'build.error.retry': 'Zbuduj ponownie',
  'build.error.editAnswers': 'Edytuj odpowiedzi',
  'museum.noWebGl.title': 'Widok 3D jest tu niedostępny',
  'museum.noWebGl.body':
    'Ta przeglądarka lub to urządzenie nie potrafi pokazać muzeum 3D (brak WebGL). Wszystko jest nadal dostępne jako tekst — otwórz katalog tekstowy, aby przeczytać każdą salę i eksponat.',
  'museum.noWebGl.openCatalog': 'Otwórz katalog tekstowy',

  // Quick contract keys (src/core/quick.ts)
  'quick.name.label': 'Tytuł muzeum',
  'quick.name.placeholder': 'Muzeum Aleksa',
  'quick.age.label': 'Ile masz lat?',
  'quick.sleep.label': 'Przeciętny sen',
  'quick.sleep.unit': 'h / dzień',
  'quick.work-study.label': 'Praca lub nauka',
  'quick.work-study.unit': 'h / dzień',
  'quick.screen.label': 'Czas przed ekranem dziennie',
  'quick.screen.unit': 'h / dzień',
  'quick.screen.overlap': 'Częściowo w czasie pracy lub nauki',
  'quick.coffee.label': 'Kawa',
  'quick.coffee.unit': 'filiżanki/dzień',
  'quick.tea.label': 'Herbata',
  'quick.tea.unit': 'kubki/dzień',
  'quick.water.label': 'Woda',
  'quick.water.unit': 'szklanki/dzień',
  'quick.pizza.label': 'Pizza',
  'quick.pizza.unit': 'kawałki/dzień',
  'quick.reading-pages.label': 'Czytanie',
  'quick.reading-pages.unit': 'strony/dzień',
  'quick.steps.label': 'Kroki',
  'quick.steps.unit': 'kroki/dzień',
  'quick.km.label': 'Dystans pieszo',
  'quick.km.unit': 'km/dzień',
  'quick.music.label': 'Słuchanie muzyki',
  'quick.music.unit': 'h / dzień',
  'quick.music.background': 'W tle podczas innych zajęć',
  'quick.movement.label': 'Ruch / sport',
  'quick.movement.unit': 'h / tydz.',
  'quick.travel.label': 'Jak często podróżujesz?',
  'quick.travel.rarely': 'Rzadko',
  'quick.travel.few-per-year': 'Kilka razy w roku',
  'quick.travel.often': 'Często',
  'quick.travel.very-often': 'Bardzo często',
  'quick.interests.label': 'Główne zainteresowania (maks. 5)',
  'quick.interests.books': 'Książki',
  'quick.interests.film': 'Film',
  'quick.interests.music': 'Muzyka',
  'quick.interests.gaming': 'Gry',
  'quick.interests.sport': 'Sport',
  'quick.interests.science': 'Nauka',
  'quick.interests.design': 'Design',
  'quick.interests.travel': 'Podróże',
  'quick.interests.cooking': 'Gotowanie',
  'quick.interests.nature': 'Natura',
  'quick.style.label': 'Styl architektoniczny',
  'quick.style.modern-gallery': 'Modern Gallery',

  // Statistics certainty kinds
  'stat.kind.fact': 'Fakt',
  'stat.kind.calculated': 'Obliczenie',
  'stat.kind.estimate': 'Szacunek',

  // Statistics methods (src/statistics/method-keys.md)
  'stat.method.rate-declared': 'Stawka dzienna = deklaracja na dzień (minuty przeliczone na godziny)',
  'stat.method.rate-days-per-week': 'Stawka dzienna = wartość dnia × liczba dni w tygodniu ÷ 7',
  'stat.method.rate-per-week': 'Stawka dzienna = deklaracja tygodniowa ÷ 7',
  'stat.method.rate-per-month': 'Stawka dzienna = deklaracja miesięczna × 12 ÷ 365,25',
  'stat.method.rate-per-year': 'Stawka dzienna = deklaracja roczna ÷ 365,25',
  'stat.method.rate-sum': 'Stawka dzienna = suma bieżących stawek kilku okresów aktywności',
  'stat.method.workday-declared': 'Godziny dnia roboczego/nauki, tak jak podano',
  'stat.method.habit-total':
    'Suma ≈ stawka dzienna × lata aktywności (od podanego wieku, bez przerw, z mnożnikami intensywności) × 365,25',
  'stat.method.hours-total': 'Godziny ≈ godziny dziennie × lata aktywności × 365,25',
  'stat.method.habit-total-dates':
    'Suma = stawka dzienna × dni aktywności między datami (bez przerw, z mnożnikami)',
  'stat.method.hours-total-dates': 'Godziny = godziny dziennie × dni aktywności między datami',
  'stat.method.sleep-from-birth':
    'Szacunek: obecna długość snu przyjęta od urodzenia × wiek × 365,25 (w rzeczywistości niemowlęta śpią dłużej)',
  'stat.method.sum-records': 'Suma wyników kilku okresów tej samej aktywności',
  'stat.method.year-total': 'Rocznie = stawka dzienna × 365,25 (początek nieznany, bez sumy za życie)',
  'stat.method.year-hours': 'Godziny w roku = godziny dziennie × 365,25',
  'stat.method.life-days': 'Dni życia ≈ wiek × 365,25 (dokładna data urodzenia nieznana)',
  'stat.method.future-scenario':
    'Scenariusz: stawka dzienna × lata horyzontu × 365,25 przy stałym tempie — nie prognoza',
  'stat.method.future-scenario-adjusted':
    'Scenariusz ze zmienioną stawką (suwak) × lata × 365,25 — nie prognoza',
  'stat.method.comparison-ratio':
    'Porównanie = wartość ÷ wartość referencyjna (źródło przy referencji)',
  'stat.method.extent-line': 'Długość rzędu bez odstępów = liczba × szerokość modelu; m ÷ 1000 → km',
  'stat.method.extent-stack':
    'Wysokość stosu bez odstępów i zagnieżdżania = liczba × wysokość modelu; m ÷ 1000 → km',
  'stat.method.extent-volume':
    'Suma objętości prostopadłościennych obwiedni = liczba × szerokość × wysokość × głębokość × 1000 l/m³; nie objętość materiału ani pojemność filiżanek',
  'stat.method.convert-time':
    'Czas w nowej jednostce = czas wejściowy × przelicznik; rok umowny = 365,25 dnia',
  'stat.method.groups-of-ten':
    'Równowartość grup po dziesięć jednostek = wartość ÷ 10 (także niepełne grupy)',
  'stat.method.wall-of-days':
    'Wiersz = rok życia. Pełne pola = różnica zaokrąglonych w dół skumulowanych granic dni (365,25 dnia/rok); partialDay to pozostały ułamek ostatniego dnia. Nie są to konkretne daty.',
  'stat.method.life-timeline':
    'Wiersze i oznaczenia obejmują przedziały [od, do). Daty rzutujemy na wiek: przyjęty wiek + (dzień zdarzenia − dzień odniesienia) ÷ 365,25. Bez początku nie rysujemy historii.',
  'stat.method.hourglass':
    'Udział = godziny aktywności w typowym tygodniu ÷ 168. Przy nakładaniu, niepewności lub przekroczeniu pokazujemy niezależne udziały, nie bilans.',

  // Statistics input keys (src/statistics/method-keys.md)
  'stat.input.declared': 'Wartość zadeklarowana',
  'stat.input.days-per-week': 'Dni w tygodniu',
  'stat.input.months-per-year': 'Miesiące w roku',
  'stat.input.days-per-year': 'Dni w roku',
  'stat.input.current-multiplier': 'Bieżący mnożnik',
  'stat.input.rate': 'Stawka dzienna',
  'stat.input.age': 'Zadeklarowany wiek',
  'stat.input.age.min': 'Dolna granica wieku',
  'stat.input.age.max': 'Górna granica wieku',
  'stat.input.age.assumed': 'Przyjęty wiek',
  'stat.input.birth-year': 'Rok urodzenia',
  'stat.input.start.age': 'Wiek początku',
  'stat.input.end.age': 'Wiek końca',
  'stat.input.start.age.assumed': 'Przyjęty wiek początku',
  'stat.input.start.date': 'Data początku',
  'stat.input.end.date': 'Data końca',
  'stat.input.as-of': 'Dzień odniesienia',
  'stat.input.span.years': 'Długość okresu (lata)',
  'stat.input.span.days': 'Długość okresu (dni)',
  'stat.input.breaks.years': 'Przerwy (lata)',
  'stat.input.breaks.days': 'Przerwy (dni)',
  'stat.input.active.years': 'Aktywne lata',
  'stat.input.active.days': 'Aktywne dni',
  'stat.input.horizon.years': 'Horyzont (lata)',
  'stat.input.rate.current': 'Obecna stawka dzienna',
  'stat.input.value': 'Porównywana wartość',
  'stat.input.inputs.omitted': 'Pominięte wejścia',
  'stat.input.ratePrefix': 'Stawka: {label}',
  'stat.input.collection.count': 'Liczba jednostek kolekcji przed zaokrągleniem',
  'stat.input.museum-model.width-metres': 'Szerokość modelu muzealnego (m)',
  'stat.input.museum-model.height-metres': 'Wysokość modelu muzealnego (m)',
  'stat.input.museum-model.depth-metres': 'Głębokość modelu muzealnego (m)',
  'stat.input.conversion.factor': 'Liczba jednostek wyjściowych na wejściową',
  'stat.input.group.size': 'Umowna grupa wyświetlania: 10 jednostek wejściowych',
  'stat.input.unknownStart': 'Identyfikatory rekordów bez znanego początku',
  'stat.input.rest': 'Czas nieprzypisany do podanych aktywności',
  'quick.collection-count.label': 'Podana liczba modeli',

  // Reference names (src/statistics/method-keys.md)
  'ref.earth-equator': 'Obwód Ziemi na równiku',
  'ref.earth-moon': 'Średnia odległość Ziemia–Księżyc',
  'ref.marathon': 'Maraton',
  'ref.football-pitch-min': 'Minimalna długość boiska międzynarodowego',
  'ref.olympic-pool-min': 'Minimalna objętość basenu olimpijskiego',
  'ref.day': 'Doba (24 h)',
  'ref.year': 'Rok (365,25 dnia)',
  'ref.year-hours': 'Rok w godzinach (8 766 h)',
  'ref.group-of-ten': 'Umowna grupa: 10 jednostek na grupę',
  'ref.input-statistic': 'Przekazana statystyka',
  'ref.liberty-torch': 'Statua Wolności od ziemi do końca pochodni',
  'ref.liberty-hand': 'Długość dłoni Statuy Wolności',
  'ref.goal-width': 'Odstęp między słupkami bramki',
  'ref.crossbar': 'Wysokość do spodu poprzeczki',
  'ref.metre-cube': 'Objętość sześcianu o boku 1 m',
  'ref.juice-box': 'Przykładowy kartonik 200 ml (NIST)',
  'ref.soda-can': 'Przykładowa puszka 355 ml (NIST)',

  // Units (Polish plural rules: one / few / many / other)
  'stat.unit.count.one': 'sztuka',
  'stat.unit.count.few': 'sztuki',
  'stat.unit.count.many': 'sztuk',
  'stat.unit.count.other': 'sztuki',
  'stat.unit.hour.one': 'godzina',
  'stat.unit.hour.few': 'godziny',
  'stat.unit.hour.many': 'godzin',
  'stat.unit.hour.other': 'godziny',
  'stat.unit.day.one': 'dzień',
  'stat.unit.day.few': 'dni',
  'stat.unit.day.many': 'dni',
  'stat.unit.day.other': 'dnia',
  'stat.unit.year.one': 'rok',
  'stat.unit.year.few': 'lata',
  'stat.unit.year.many': 'lat',
  'stat.unit.year.other': 'roku',
  'stat.unit.minute.one': 'minuta',
  'stat.unit.minute.few': 'minuty',
  'stat.unit.minute.many': 'minut',
  'stat.unit.minute.other': 'minuty',
  'stat.unit.km.one': 'km',
  'stat.unit.km.few': 'km',
  'stat.unit.km.many': 'km',
  'stat.unit.km.other': 'km',
  'stat.unit.page.one': 'strona',
  'stat.unit.page.few': 'strony',
  'stat.unit.page.many': 'stron',
  'stat.unit.page.other': 'strony',
  'stat.unit.step.one': 'krok',
  'stat.unit.step.few': 'kroki',
  'stat.unit.step.many': 'kroków',
  'stat.unit.step.other': 'kroku',
  'stat.unit.litre.one': 'litr',
  'stat.unit.litre.few': 'litry',
  'stat.unit.litre.many': 'litrów',
  'stat.unit.litre.other': 'litra',

  // Data sources
  'stat.source.declared': 'Deklaracja: {target}',
  'stat.source.declaredAge': 'Szybka konfiguracja · Wiek',
  'stat.source.reference': 'Źródło referencyjne: {target}',

  // Rooms
  'room.kind.atrium': 'Atrium',
  'room.kind.time': 'Sala Czasu',
  'room.kind.habits': 'Sala Nawyków',
  'room.kind.digital': 'Sala Cyfrowa',
  'room.kind.future': 'Sala Przyszłości',
  'room.kind.scale': 'The Scale Room',
  'room.empty':
    'Ta sala jest na razie pusta — gdy zechcesz, uzupełnij kilka odpowiedzi w konfiguracji, aby pojawiły się tu Twoje eksponaty.',

  // Generator exhibit keys: exhibit.<type>.<statId>.title / .description
  'exhibit.object-wall.coffee.total.title': 'Ściana filiżanek kawy',
  'exhibit.object-wall.coffee.total.description':
    'Twój nawyk kawy zamieniony w fizyczne modele przeskalowane na ścianę galerii.',
  'exhibit.object-wall.coffee.year-total.title': 'Ściana filiżanek kawy / rok',
  'exhibit.object-wall.coffee.year-total.description':
    'Roczna ściana galerii pokazująca liczbę filiżanek kawy wypitych w ciągu roku.',
  'exhibit.object-wall.tea.total.title': 'Ściana filiżanek herbaty',
  'exhibit.object-wall.tea.total.description':
    'Każdy wypity kubek herbaty pokazany na osobnej ścianie galerii.',
  'exhibit.object-wall.tea.year-total.title': 'Ściana filiżanek herbaty / rok',
  'exhibit.object-wall.tea.year-total.description':
    'Jeden rok picia herbaty przedstawiony jako fizyczne modele na ścianie.',
  'exhibit.object-wall.water.total.title': 'Ściana szklanek wody',
  'exhibit.object-wall.water.total.description':
    'Dzienne szklanki wody ustawione jako fizyczne obiekty w przestrzeni.',
  'exhibit.object-wall.water.year-total.title': 'Ściana szklanek wody / rok',
  'exhibit.object-wall.water.year-total.description':
    'Pełny rok nawodnienia przełożony na fizyczne modele szklanek.',
  'exhibit.object-wall.pizza.total.title': 'Ściana kawałków pizzy',
  'exhibit.object-wall.pizza.total.description':
    'Kawałki pizzy zamienione w fizyczne modele na ścianie galerii.',
  'exhibit.object-wall.pizza.year-total.title': 'Ściana kawałków pizzy / rok',
  'exhibit.object-wall.pizza.year-total.description':
    'Jeden rok pizzy ułożony jako fizyczne modele w galerii.',
  'exhibit.object-wall.reading-pages.total.title': 'Ściana przeczytanych stron',
  'exhibit.object-wall.reading-pages.total.description':
    'Zgromadzone strony książek przedstawione w skali architektonicznej.',
  'exhibit.object-wall.reading-pages.year-total.title': 'Ściana przeczytanych stron / rok',
  'exhibit.object-wall.reading-pages.year-total.description':
    'Roczny dorobek czytelniczy ułożony jako fizyczne tomy na ścianie galerii.',
  'exhibit.object-wall.steps.total.title': 'Ściana kroków',
  'exhibit.object-wall.steps.total.description':
    'Codzienne kroki pogrupowane w czytelną fizyczną skalę.',
  'exhibit.object-wall.steps.year-total.title': 'Ściana kroków / rok',
  'exhibit.object-wall.steps.year-total.description':
    'Roczna liczba codziennych kroków przedstawiona w skali architektonicznej.',
  'exhibit.object-wall.km.total.title': 'Ściana dystansu',
  'exhibit.object-wall.km.total.description':
    'Przebyte kilometry pokazane jako znaczniki na ścianie galerii.',
  'exhibit.object-wall.km.year-total.title': 'Ściana dystansu / rok',
  'exhibit.object-wall.km.year-total.description':
    'Roczny dystans pieszy przełożony na skalę architektoniczną.',
  'exhibit.life-timeline.life.days.title': 'Oś życia',
  'exhibit.life-timeline.life.days.description':
    'Piesza oś na podłodze proporcjonalna do dni przeżytych do tej pory.',
  'exhibit.monumental-counter.sleep.hours.title': 'Monolit snu',
  'exhibit.monumental-counter.sleep.hours.description':
    'Skumulowane godziny snu ustawione jako monumentalny licznik sali.',
  'exhibit.monumental-counter.sleep.year-hours.title': 'Monolit snu / rok',
  'exhibit.monumental-counter.sleep.year-hours.description':
    'Godziny spędzone na śnie w ciągu jednego roku ujęte jako spokojny monolit.',
  'exhibit.monumental-counter.work-study.hours.title': 'Monolit pracy i nauki',
  'exhibit.monumental-counter.work-study.hours.description':
    'Godziny poświęcone na pracę lub naukę w skali architektonicznej.',
  'exhibit.monumental-counter.work-study.year-hours.title': 'Monolit pracy i nauki / rok',
  'exhibit.monumental-counter.work-study.year-hours.description':
    'Jeden rok pracy lub nauki pokazany jako monumentalny licznik.',
  'exhibit.monumental-counter.work-study.workday-hours.title': 'Monolit dnia roboczego',
  'exhibit.monumental-counter.work-study.workday-hours.description':
    'Zadeklarowana długość typowego dnia pracy jako architektoniczny punkt odniesienia.',
  'exhibit.monumental-counter.screen.hours.title': 'Monolit czasu ekranowego',
  'exhibit.monumental-counter.screen.hours.description':
    'Godziny spędzone przed ekranem przeniesione do przestrzeni fizycznej.',
  'exhibit.monumental-counter.screen.year-hours.title': 'Monolit czasu ekranowego / rok',
  'exhibit.monumental-counter.screen.year-hours.description':
    'Jeden rok godzin przed ekranem przedstawiony jako pionowy monolit.',
  'exhibit.monumental-counter.music.hours.title': 'Monolit słuchania muzyki',
  'exhibit.monumental-counter.music.hours.description':
    'Godziny słuchania muzyki ujęte jako monumentalny licznik.',
  'exhibit.monumental-counter.music.year-hours.title': 'Monolit słuchania muzyki / rok',
  'exhibit.monumental-counter.music.year-hours.description':
    'Rok słuchania muzyki przełożony na monumentalną skalę galerii.',
  'exhibit.monumental-counter.movement.hours.title': 'Monolit ruchu i sportu',
  'exhibit.monumental-counter.movement.hours.description':
    'Czas poświęcony na sport i ruch ustawiony w galerii.',
  'exhibit.monumental-counter.movement.year-hours.title': 'Monolit ruchu i sportu / rok',
  'exhibit.monumental-counter.movement.year-hours.description':
    'Roczne godziny poświęcone na ruch i sport ujęte w formie monolitu.',

  // Generator MVP v2 (E2-05) — instalacje zbiorcze
  'exhibit.wall-of-days.title': 'Ściana dni',
  'exhibit.wall-of-days.description':
    'Ściana galerii, na której każda jednostka to jeden przeżyty dzień, w skali Twojego życia.',
  'exhibit.week-168.title': 'Tydzień 168 godzin',
  'exhibit.week-168.description':
    'Cały tydzień podzielony na 168 równych pól — widać naraz bloki czasu w ciągu doby.',
  'exhibit.hourglass.title': 'Klepsydra życia',
  'exhibit.hourglass.description':
    'Klepsydra na podłodze pokazująca, jak dzienne godziny przepływają przez wybrane aktywności.',
  'exhibit.activity-clocks.title': 'Zegary aktywności',
  'exhibit.activity-clocks.description':
    'Analogowe tarcze na ścianie — wskazówki wynikają z zadeklarowanych dziennych stawek.',
  'exhibit.cinema-screen.title': 'Ekran kinowy',
  'exhibit.cinema-screen.description':
    'Szeroki ekran z rozdziałami: czas ekranowy, muzyka i rytm pracy w jednej opowieści.',
  'exhibit.spatial-chart.title': 'Wykres przestrzenny',
  'exhibit.spatial-chart.description':
    'Roczne godziny zestawione obok siebie jako kolumny, między którymi można przejść.',
  'exhibit.scale-room.title': 'Sala skali',
  'exhibit.scale-room.description':
    'Obiekt na cokole z pełną instalacją za nim — wybierz nawyk, by przemienić całą salę.',

  // Instalacje MVP powiązane z aktywnością
  'exhibit.object-stack.coffee.title': 'Stos kawy',
  'exhibit.object-stack.coffee.description':
    'Filiżanki kawy ułożone warstwami, by całkowita konsumpcja stała się wieżą.',
  'exhibit.object-stack.tea.title': 'Stos herbaty',
  'exhibit.object-stack.tea.description':
    'Kubki herbaty ułożone pionowo proporcjonalnie do ilości wypitej herbaty.',
  'exhibit.object-stack.water.title': 'Stos wody',
  'exhibit.object-stack.water.description':
    'Szklanki wody ułożone w stos pokazujący nawodnienie w skali życia.',
  'exhibit.object-stack.reading-pages.title': 'Stos czytania',
  'exhibit.object-stack.reading-pages.description':
    'Przeczytane strony zebrane w warstwową kolumnę książek i tomów.',
  'exhibit.object-stack.steps.title': 'Stos kroków',
  'exhibit.object-stack.steps.description':
    'Ślady stóp lub płytki ułożone w wysokość, by uczynić kroki namacalnymi.',

  'exhibit.physical-comparison.coffee.title': 'Porównanie skali — kawa',
  'exhibit.physical-comparison.coffee.description':
    'Suma kawy zmierzona względem znanych punktów odniesienia na podłodze galerii.',
  'exhibit.physical-comparison.tea.title': 'Porównanie skali — herbata',
  'exhibit.physical-comparison.tea.description':
    'Picie herbaty zestawione z realnymi odniesieniami, obok których można przejść.',
  'exhibit.physical-comparison.water.title': 'Porównanie skali — woda',
  'exhibit.physical-comparison.water.description':
    'Szklanki wody z życia zestawione z codziennymi przedmiotami w skali 1:1.',
  'exhibit.physical-comparison.reading-pages.title': 'Porównanie skali — czytanie',
  'exhibit.physical-comparison.reading-pages.description':
    'Przeczytane strony ułożone względem odległości i obiektów z katalogu odniesień.',
  'exhibit.physical-comparison.steps.title': 'Porównanie skali — kroki',
  'exhibit.physical-comparison.steps.description':
    'Kroki zestawione z długościami i wysokościami, które można przemierzyć w sali.',

  'exhibit.screen-wall.screen.title': 'Ściana ekranów',
  'exhibit.screen-wall.screen.description':
    'Panele świecących powierzchni — każdy odpowiada blokowi godzin przed ekranem.',
  'exhibit.screen-wall.music.title': 'Ściana słuchania',
  'exhibit.screen-wall.music.description':
    'Ściana paneli w skali skumulowanych godzin słuchania muzyki.',

  'exhibit.hours-corridor.screen.title': 'Korytarz godzin ekranu',
  'exhibit.hours-corridor.screen.description':
    'Korytarz do przejścia, którego odcinki liczą kolejne godziny czasu ekranowego.',
  'exhibit.hours-corridor.music.title': 'Korytarz godzin muzyki',
  'exhibit.hours-corridor.music.description':
    'Korytarz, w którym każdy segment odpowiada czasowi słuchania.',

  'exhibit.future-scenario.coffee.title': 'Scenariusz przyszłości — kawa',
  'exhibit.future-scenario.coffee.description':
    'Wysuń kawę na kolejne lata suwakiem i zobacz, jak zmienia się suma w sali.',
  'exhibit.future-scenario.tea.title': 'Scenariusz przyszłości — herbata',
  'exhibit.future-scenario.tea.description':
    'Sprawdź, jak nawyk picia herbaty może się zsumować w ciągu dekady.',
  'exhibit.future-scenario.water.title': 'Scenariusz przyszłości — woda',
  'exhibit.future-scenario.water.description':
    'Rozszerz dzienne nawodnienie na przyszłe lata i obserwuj rosnącą sumę.',
  'exhibit.future-scenario.reading-pages.title': 'Scenariusz przyszłości — czytanie',
  'exhibit.future-scenario.reading-pages.description':
    'Przesuń horyzont lat, by zobaczyć, ile stron może przybyć przy dzisiejszym tempie.',
  'exhibit.future-scenario.steps.title': 'Scenariusz przyszłości — kroki',
  'exhibit.future-scenario.steps.description':
    'Ustaw horyzont i podejrzyj, jak codzienne kroki mogą się ułożyć w czasie.',
  'exhibit.future-scenario.screen.title': 'Scenariusz przyszłości — ekran',
  'exhibit.future-scenario.screen.description':
    'Wydłuż trend czasu ekranowego i odczytaj prognozowaną sumę w galerii.',
  'exhibit.future-scenario.music.title': 'Scenariusz przyszłości — muzyka',
  'exhibit.future-scenario.music.description':
    'Przyszłe godziny słuchania z Twojej stawki — wizualizowane w przestrzeni sali.',
  'exhibit.future-scenario.movement.title': 'Scenariusz przyszłości — ruch',
  'exhibit.future-scenario.movement.description':
    'Wybiegnij godziny sportu i ruchu na kolejne lata interaktywnym horyzontem.',
  'exhibit.future-scenario.sleep.title': 'Scenariusz przyszłości — sen',
  'exhibit.future-scenario.sleep.description':
    'Zobacz, ile godzin snu mogłoby się ułożyć, gdyby dzisiejszy rytm trwał dalej.',
  'exhibit.future-scenario.work-study.title': 'Scenariusz przyszłości — praca i nauka',
  'exhibit.future-scenario.work-study.description':
    'Przesuń oś czasu, by oszacować przyszłe godziny pracy i nauki ze stawki.',

  'exhibit.method-kiosk.future.title': 'Kiosk scenariusza przyszłości',
  'exhibit.method-kiosk.future.description':
    'Wybierz aktywność i przeczytaj, jak liczona jest projekcja, zanim wejdziesz w salę.',
  'exhibit.method-kiosk.scale.title': 'Kiosk sali skali',
  'exhibit.method-kiosk.scale.description':
    'Wybierz nawyk sterujący instalacją w sali skali i zobacz wzór obliczeń.',

  // Legacy short exhibit keys (kept for backwards compatibility)
  'exhibit.object-wall.coffee.title': 'Ściana filiżanek kawy',
  'exhibit.object-wall.coffee.desc':
    'Twój nawyk kawy zamieniony w fizyczne modele przeskalowane na ścianę galerii.',
  'exhibit.object-wall.tea.title': 'Ściana filiżanek herbaty',
  'exhibit.object-wall.tea.desc':
    'Każdy wypity kubek herbaty pokazany na osobnej ścianie galerii.',
  'exhibit.object-wall.water.title': 'Ściana szklanek wody',
  'exhibit.object-wall.water.desc':
    'Dzienne szklanki wody ustawione jako fizyczne obiekty w przestrzeni.',
  'exhibit.object-wall.reading-pages.title': 'Ściana przeczytanych stron',
  'exhibit.object-wall.reading-pages.desc':
    'Zgromadzone strony książek przedstawione w skali architektonicznej.',
  'exhibit.object-wall.steps.title': 'Ściana kroków',
  'exhibit.object-wall.steps.desc':
    'Codzienne kroki pogrupowane w czytelną fizyczną skalę.',
  'exhibit.life-timeline.life.title': 'Oś życia',
  'exhibit.life-timeline.life.desc':
    'Piesza oś na podłodze proporcjonalna do dni przeżytych do tej pory.',
  'exhibit.monumental-counter.sleep.title': 'Monolit snu',
  'exhibit.monumental-counter.sleep.desc':
    'Skumulowane godziny snu ustawione jako monumentalny licznik sali.',
  'exhibit.monumental-counter.work-study.title': 'Monolit pracy i nauki',
  'exhibit.monumental-counter.work-study.desc':
    'Godziny poświęcone na pracę lub naukę w skali architektonicznej.',
  'exhibit.monumental-counter.screen.title': 'Monolit czasu ekranowego',
  'exhibit.monumental-counter.screen.desc':
    'Godziny spędzone przed ekranem przeniesione do przestrzeni fizycznej.',
  'exhibit.monumental-counter.music.title': 'Monolit słuchania muzyki',
  'exhibit.monumental-counter.music.desc':
    'Godziny słuchania muzyki ujęte jako monumentalny licznik.',
  'exhibit.monumental-counter.movement.title': 'Monolit ruchu i sportu',
  'exhibit.monumental-counter.movement.desc':
    'Czas poświęcony na sport i ruch ustawiony w galerii.',

  // Exhibit Panel (docs/design/hud.md §3)
  'panel.close': 'Zamknij panel eksponatu',
  'panel.scaleTitle': 'Skala fizyczna',
  'panel.scaleRule': '1 model = {units}',
  'panel.scaleBreakdown': '{models} modeli + {remainder} reszty',
  'panel.scaleExact': '{models} modeli (skala 1:1)',
  // E3-18: skąd liczba — jedno zdanie zwykłymi słowami (szkic do uzgodnienia z E3-16)
  'stat.origin.rate-declared': 'Twoja odpowiedź: ile robisz dziennie.',
  'stat.origin.rate-days-per-week': 'Twoja odpowiedź dla aktywnego dnia, uśredniona na dni, w które to robisz co tydzień.',
  'stat.origin.rate-per-week': 'Twoja odpowiedź tygodniowa, rozłożona na przeciętny dzień.',
  'stat.origin.rate-per-month': 'Twoja odpowiedź miesięczna, rozłożona na przeciętny dzień.',
  'stat.origin.rate-per-year': 'Twoja odpowiedź roczna, rozłożona na przeciętny dzień.',
  'stat.origin.rate-sum': 'Zsumowane z opisanych przez Ciebie okresów tej aktywności.',
  'stat.origin.workday-declared': 'Twoja odpowiedź: godziny w typowy dzień pracy lub nauki.',
  'stat.origin.habit-total': 'Szacunek: Twoja dzienna ilość, powtarzana przez lata, w których masz ten nawyk.',
  'stat.origin.hours-total': 'Szacunek: Twoje dzienne godziny, powtarzane przez lata, w których to robisz.',
  'stat.origin.habit-total-dates': 'Twoja dzienna ilość, policzona za każdy dzień między podanymi datami.',
  'stat.origin.hours-total-dates': 'Twoje dzienne godziny, policzone za każdy dzień między podanymi datami.',
  'stat.origin.sleep-from-birth': 'Szacunek: dzisiejsza długość snu przyjęta na całe życie (niemowlęta śpią dłużej, więc prawdziwa liczba jest wyższa).',
  'stat.origin.sum-records': 'Zsumowane z kilku okresów tej samej aktywności.',
  'stat.origin.year-total': 'Twoja dzienna ilość w ciągu roku; początek nawyku nie jest znany, więc nie ma sumy z całego życia.',
  'stat.origin.year-hours': 'Twoje dzienne godziny w ciągu roku.',
  'stat.origin.life-days': 'Policzone z Twojego wieku; bez daty urodzenia to wartość przybliżona.',
  'stat.origin.future-scenario': 'Scenariusz „co by było, gdyby”: dzisiejsze tempo utrzymane bez zmian. To nie prognoza.',
  'stat.origin.future-scenario-adjusted': 'Scenariusz „co by było, gdyby” w tempie ustawionym suwakiem. To nie prognoza.',
  'stat.origin.comparison-ratio': 'Twoja liczba porównana z wartością odniesienia, pokazaną obok.',
  'stat.origin.extent-line': 'Wszystkie przedmioty ustawione obok siebie w jednej linii, bez przerw.',
  'stat.origin.extent-stack': 'Wszystkie przedmioty ułożone jeden na drugim, bez przerw.',
  'stat.origin.extent-volume': 'Miejsce, które zajęłyby te przedmioty, licząc każdy jak pudełko. To nie materiał ani pojemność kubka.',
  'stat.origin.convert-time': 'Ten sam czas wyrażony w innych jednostkach.',
  'stat.origin.groups-of-ten': 'Liczba podzielona na grupy po dziesięć.',
  'stat.origin.wall-of-days': 'Jeden rząd na każdy rok życia; komórki to dni, a nie daty kalendarzowe.',
  'stat.origin.life-timeline': 'Twoje życie rozłożone na jednej osi według wieku; przed podanym początkiem nic nie jest rysowane.',
  'stat.origin.hourglass': 'Udział tej aktywności w typowym tygodniu (168 godzin). Udziały mogą się nakładać, więc to nie jest budżet czasu.',
  'panel.showCalculation': 'Pokaż obliczenie',
  'panel.originTitle': 'Skąd ta liczba',
  'panel.methodTitle': 'Metoda obliczenia',
  'panel.inputsTitle': 'Dane wejściowe',
  'panel.sourceTitle': 'Źródło danych',
  'panel.editData': 'Edytuj te dane',

  // Sala Przyszłości (ROADMAP #9 / E2-12)
  'future.disclaimer': 'Scenariusz matematyczny — nie prognoza',
  'future.horizonTitle': 'Horyzont',
  'future.horizonYears': '{years} l.',
  'future.rateTitle': 'Stawka dzienna',

  // Text Catalog (docs/design/hud.md §7)
  'catalog.title': 'Tekstowy katalog eksponatów',
  'catalog.subtitle':
    'Dostępne zestawienie wszystkich sal i eksponatów wraz z obliczeniami i źródłami.',
  'catalog.open3d': 'Otwórz w 3D',
  'catalog.back': 'Wstecz',
  'catalog.emptyRoom': 'Brak eksponatów w tej sali dla obecnych odpowiedzi.',
  'catalog.exhibitCount': 'Liczba eksponatów: {count}',
  'catalog.atrium.created': 'Muzeum założone',
  'catalog.atrium.symbol': 'Osobisty symbol muzeum (z seeda i zainteresowań)',
  'catalog.atrium.topStats': 'Najważniejsze statystyki',
  'catalog.atrium.signposts': 'Sale wychodzące z atrium',
  'catalog.atrium.map': 'Mapa ścienna budynku',

  // Orientacja atrium (§15 / E3-02)
  'atrium.createdLabel': 'Założono',
  'atrium.mapTitle': 'Plan muzeum',
  'atrium.hereLabel': 'Jesteś tutaj · Atrium',
  'atrium.topStatsTitle': 'Wyróżnione',
  'atrium.arrow.N': '↑',
  'atrium.arrow.E': '→',
  'atrium.arrow.S': '↓',
  'atrium.arrow.W': '←',

  // HUD (docs/design/hud.md §1)
  'hud.inspectPrompt': '[E] Zbadaj · {title}',
  'hud.inspectDefault': '[E] Zbadaj',
  'hud.controlsHelp': 'WASD Ruch · Shift Szybciej · E Zbadaj · M Mapa · F Foto · Esc Menu',
  'hud.mapButton': 'Mapa',
  'hud.menuButton': 'Menu',

  // Tryb Foto (docs/design/hud.md §6 / E2-13)
  'photo.title': 'Tryb Foto',
  'photo.aspectLabel': 'Proporcje',
  'photo.fovLabel': 'FOV',
  'photo.formatLabel': 'Format pliku',
  'photo.formatPng': 'PNG',
  'photo.formatJpeg': 'JPEG',
  'photo.capture': 'Zrób zdjęcie',
  'photo.capturing': 'Zapisywanie…',
  'photo.exit': 'Wyjdź (F)',

  // Esc Menu & Settings (docs/design/hud.md §4)
  'menu.title': 'Menu muzeum',
  'menu.close': 'Zamknij menu',
  'menu.resume': 'Wznów zwiedzanie',
  'menu.returnAtrium': 'Wróć do Atrium',
  'menu.openMap': 'Mapa 2D',
  'menu.openCatalog': 'Katalog tekstowy (Dostępność)',
  'menu.openPhoto': 'Tryb Foto (F)',
  'menu.editAnswers': 'Edytuj dane muzeum',
  'menu.exitHome': 'Wyjdź na stronę główną',
  'menu.settingsTitle': 'Ustawienia',
  'settings.sensitivity': 'Czułość myszy / dotyku',
  'settings.quality': 'Jakość grafiki',
  'settings.quality.low': 'Niska',
  'settings.quality.medium': 'Średnia',
  'settings.quality.high': 'Wysoka',
  'settings.quality.auto': 'Auto',
  'settings.reducedMotion': 'Ograniczony ruch',
  'settings.reducedMotionDesc': 'Ogranicz przejścia i animacje eksponatów',
  'settings.language': 'Język',

  // 2D Map (docs/design/hud.md §5)
  'map.title': 'Mapa muzeum',
  'map.hint': 'Kliknij dowolną salę na planie lub liście, aby się tam przenieść.',
  'map.close': 'Zamknij mapę',
  'map.roomsListTitle': 'Sale',
  'map.travelAction': 'Przejdź do: {room}',
  'map.playerMarker': 'Twoja pozycja',
  'map.empty': 'Układ sal nie jest jeszcze dostępny.',

  // Persistence, Export/Import & Error Messages (E2-03 / E2-08)
  'data.error.quota':
    'Pamięć przeglądarki jest pełna. Bieżące muzeum pozostaje otwarte w pamięci — wyeksportuj prywatną kopię (.museum), aby nie stracić danych.',
  'data.error.storage':
    'Nie udało się zapisać ani odczytać danych w przeglądarce. Bieżąca sesja pozostaje aktywna w pamięci.',
  'data.error.unavailable':
    'Lokalna pamięć przeglądarki lub kodowanie nie są dostępne w tym środowisku.',
  'data.error.invalidSelection':
    'Wybrane sale lub statystyki nie pasują do migawki muzeum.',
  'data.error.invalidSchema':
    'Plik lub link nie pasuje do poprawnego formatu Museum of You.',
  'data.error.unsupportedVersion':
    'Ten plik lub link udostępniania pochodzi z nieobsługiwanej wersji aplikacji.',
  'data.error.invalidJson': 'Nie udało się odczytać pliku jako poprawnego dokumentu JSON.',
  'data.error.invalidFragment':
    'Ten link udostępniania jest niepełny lub uszkodzony. Nic nie zostało zapisane.',
  'data.error.urlTooLong':
    'Wybrany zestaw danych przekracza limit długości linku. Zapisz publiczny plik udostępniania — zawiera dokładnie ten sam podgląd bez limitu URL.',
  'data.error.tooLarge':
    'Plik lub pakiet przekracza dopuszczalny limit rozmiaru (5 MiB dla plików, 64 KiB dla linków).',

  // Your Museums & File Import on Landing (PRODUCT §32, §39, §40)
  'saved.heading': 'Twoje muzea',
  'saved.subtitle':
    'Zapisane wyłącznie lokalnie w tej przeglądarce. Otwórz dowolne muzeum ponownie lub wczytaj plik.',
  'saved.empty': 'Brak zapisanych muzeów w tej przeglądarce.',
  'saved.updatedAt': 'Zapisano {date}',
  'saved.open': 'Otwórz',
  'saved.delete': 'Usuń',
  'saved.deleteConfirm': 'Potwierdź usunięcie',
  'saved.cancel': 'Anuluj',
  'saved.importFile': 'Wczytaj plik muzeum lub udostępnienia',
  'saved.importHint': 'Obsługuje prywatne kopie .museum oraz publiczne pliki share (maks. 5 MiB).',
  'saved.deleteAll': 'Usuń wszystkie dane',
  'saved.deleteAllConfirm': 'Potwierdź usunięcie wszystkich danych',

  // Menu Save / Export / Share & Guest Mode
  'menu.share': 'Udostępnij wybrane dane',
  'menu.exportPrivate': 'Eksportuj prywatną kopię (.museum)',
  'menu.exportPrivateHint':
    'Plik prywatny: zawiera wszystkie Twoje odpowiedzi, profil i ustawienia.',
  'menu.saveLocal': 'Zapisz w tej przeglądarce',
  'menu.savedLocally': 'Zapisano w tej przeglądarce',
  'menu.guestNotice':
    'Zwiedzasz muzeum udostępnione przez kogoś. Dane nie są zapisywane na Twoim urządzeniu.',
  'menu.buildOwn': 'Zbuduj własne muzeum',

  // Guest Mode & Broken Share Links
  'guest.badge': 'Muzeum udostępnione przez kogoś',
  'guest.buildOwn': 'Zbuduj własne',
  'guest.refreshNotice':
    'Odświeżenie strony wraca do tego linku — fragment #m=… zostaje w pasku adresu.',
  'guest.brokenLinkTitle': 'Nie udało się otworzyć udostępnionego linku',
  'guest.dismiss': 'Zamknij',
  'guest.shareConfirmTitle': 'Otworzyć udostępnione muzeum jako gość?',
  'guest.shareConfirmBody':
    'W tej karcie masz otwarte prywatne muzeum. Wejście w udostępniony link zastąpi ten widok (zapisane kopie zostają na tym urządzeniu).',
  'guest.shareConfirmEnter': 'Wejdź jako gość',
  'guest.shareConfirmCancel': 'Zostań w swoim muzeum',

  // Share Dialog (PRODUCT §59, D-014, E2-03)
  'share.title': 'Udostępnij wybrane dane muzeum',
  'share.subtitle':
    'Domyślnie nic prywatnego nie jest zaznaczone. Wybierz świadomie tylko te sale i statystyki, które mają trafić do publicznego linku.',
  'share.close': 'Zamknij okno udostępniania',
  'share.roomsTitle': '1. Wybierz sale',
  'share.roomRequired': 'Wymagane wejście',
  'share.statsTitle': '2. Wybierz statystyki do udostępnienia',
  'share.noStatsAvailable':
    'W tym muzeum nie ma jeszcze statystyk z katalogu do udostępnienia.',
  'share.statAsOf': 'Stan na {date}',
  'share.statInputsTitle': 'Uwzględnione dane wejściowe (odznaczenie wyklucza statystykę):',
  'share.seedLabel': 'Publiczne ziarno układu (seed)',
  'share.seedRegenerate': 'Wylosuj nowy seed',
  'share.seedHint':
    'Niezależne losowe ziarno (crypto.getRandomValues) oddzielone od prywatnego muzeum.',
  'share.previewTitle': '3. Pełny podgląd dokładnie tego, co trafi do linku',
  'share.previewSummary': 'Sale: {rooms} · Statystyki: {stats} · publiczny seed {seed}',
  'share.previewJsonToggle': 'Pokaż dokładny JSON pakietu',
  'share.d014Warning':
    'Każdy, kto ma link, może odczytać zawarte w nim dane. Link nie jest szyfrowany.',
  'share.copyLink': 'Kopiuj link udostępniania',
  'share.copied': 'Skopiowano link udostępniania',
  'share.exportPublicFile': 'Zapisz publiczny plik',
  'share.urlReadyLabel': 'Wygenerowany link udostępniania (tylko do odczytu)',
  'share.quotaFallbackExport': 'Eksportuj prywatną kopię .museum teraz',
}
