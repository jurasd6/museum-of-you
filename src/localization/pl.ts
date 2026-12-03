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
  'landing.hero.trust': 'Działa lokalnie w przeglądarce. Bez konta, bez rejestracji, zero AI w tle.',
  'landing.preview.caption': 'Modern Gallery · Przekrój architektoniczny Atrium',
  'landing.preview.ariaLabel': 'Rysunek architektoniczny Atrium w Museum of You',
  'landing.preview.diagramTitle': 'Atrium · Oś galerii',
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
  'onboarding.step6.reading.label': 'Czytanie',
  'onboarding.step6.reading.unit': 'strony/dzień',
  'onboarding.step6.steps.label': 'Kroki',
  'onboarding.step6.steps.unit': 'kroki/dzień',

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
  'quick.reading-pages.label': 'Czytanie',
  'quick.reading-pages.unit': 'strony/dzień',
  'quick.steps.label': 'Kroki',
  'quick.steps.unit': 'kroki/dzień',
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

  // Reference names (src/statistics/method-keys.md)
  'ref.earth-equator': 'Obwód Ziemi na równiku',
  'ref.earth-moon': 'Średnia odległość Ziemia–Księżyc',
  'ref.marathon': 'Maraton',
  'ref.football-pitch-min': 'Minimalna długość boiska międzynarodowego',
  'ref.olympic-pool-min': 'Minimalna objętość basenu olimpijskiego',
  'ref.day': 'Doba (24 h)',
  'ref.year': 'Rok (365,25 dnia)',
  'ref.year-hours': 'Rok w godzinach (8 766 h)',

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

  // Exhibit titles & descriptions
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
  'panel.methodTitle': 'Metoda obliczenia',
  'panel.inputsTitle': 'Dane wejściowe',
  'panel.sourceTitle': 'Źródło danych',
  'panel.editData': 'Edytuj te dane',

  // Text Catalog (docs/design/hud.md §7)
  'catalog.title': 'Tekstowy katalog eksponatów',
  'catalog.subtitle':
    'Dostępne zestawienie wszystkich sal i eksponatów wraz z obliczeniami i źródłami.',
  'catalog.open3d': 'Otwórz w 3D',
  'catalog.back': 'Wstecz',
  'catalog.emptyRoom': 'Brak eksponatów w tej sali dla obecnych odpowiedzi.',
  'catalog.exhibitCount': 'Liczba eksponatów: {count}',
}
