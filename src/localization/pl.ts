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
  'landing.preview.caption': 'Podgląd na żywo · Modern Gallery (profil demo)',
  'landing.preview.slotTitle': 'Miejsce na podgląd muzeum 3D',
  'landing.preview.slotDesc':
    'Zarezerwowane na płynny przelot po Atrium i Sali Nawyków w etapie MVP.',
  'landing.exhibits.heading': 'Od liczb do fizycznej przestrzeni',
  'landing.exhibits.badge': 'Profil przykładowy',
  'landing.exhibits.estimateBadge': 'Szacunek',
  'landing.exhibit.1.title': '5 114 filiżanek kawy',
  'landing.exhibit.1.desc':
    '2 filiżanki dziennie od 18. do 25. roku życia — ustawione na 12-metrowej ścianie galerii.',
  'landing.exhibit.2.title': 'Tydzień 168 godzin',
  'landing.exhibit.2.desc':
    'Sen, praca, ekrany i nakładanie się zajęć jako przestrzenne bloki do przejścia.',
  'landing.exhibit.3.title': 'Korytarz ekranów',
  'landing.exhibit.3.desc':
    'Dzienne godziny przed ekranem zamienione w podświetlone ramy wzdłuż sali.',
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
}
