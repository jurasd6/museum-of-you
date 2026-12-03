export const en = {
  // App & navigation
  'app.brand': 'Museum of You',
  'app.lang.label': 'Language',
  'app.lang.en': 'EN',
  'app.lang.pl': 'PL',
  'app.back': 'Back',
  'app.resume': 'Resume my museum',
  'app.editAnswers': 'Edit answers',
  'app.exitHome': 'Exit to Home',
  'app.untitledMuseum': 'My Museum',
  'app.museum.titlePrefix': 'Museum',
  'app.museum.placeholderTitle': '3D Museum View',
  'app.museum.placeholderDesc':
    'Control 3D scene active. Full procedural rooms and exhibits will connect in E1-06.',
  'app.museum.summaryAnswers': 'Captured answers',
  'app.museum.skippedAll': 'All steps were skipped — empty museum baseline ready.',

  // Landing (docs/design/landing.md)
  'landing.hero.title': 'What if your entire life was a museum?',
  'landing.hero.subtitle':
    'Turn your habits, memories and everyday moments into a unique 3D museum you can actually explore.',
  'landing.cta.primary': 'Build My Museum',
  'landing.cta.secondary': 'Explore a Demo Museum',
  'landing.cta.demoDisabledHint': 'Demo museum will be enabled once the 3D generator is connected.',
  'landing.hero.trust': 'Runs locally in your browser. No account, no sign-up, zero runtime AI.',
  'landing.preview.caption': 'Modern Gallery · Atrium architectural elevation',
  'landing.preview.ariaLabel': 'Architectural diagram of the Museum of You Atrium',
  'landing.preview.diagramTitle': 'Atrium · Gallery Axis',
  'landing.exhibits.heading': 'From numbers to physical space',
  'landing.exhibits.badge': 'Example profile',
  'landing.exhibits.estimateBadge': 'Estimate',
  'landing.exhibit.1.title': '{count} Coffee Cups',
  'landing.exhibit.1.desc':
    '2 cups a day from age 18 to 25 — shown as ~{models} grouped models ({scale}).',
  'landing.exhibit.2.title': '{count} Hours of Sleep',
  'landing.exhibit.2.desc':
    '7.5 hours a night from birth to age 25 — an estimate with the assumption shown alongside.',
  'landing.exhibit.3.title': '{count} Screen Hours / Year',
  'landing.exhibit.3.desc':
    '4.5 hours a day × 365.25 days — calculated annually when no starting age is known.',
  'landing.privacy.1.title': 'Local-first by design',
  'landing.privacy.1.body':
    'Your answers stay in your browser (IndexedDB). Export or delete anytime.',
  'landing.privacy.2.title': 'No registration',
  'landing.privacy.2.body':
    'Start in 60 seconds without an email, password, or external account.',
  'landing.privacy.3.title': 'Transparent math',
  'landing.privacy.3.body':
    'Every exhibit shows whether a number is a fact, calculation, or estimate.',
  'landing.footer.brand': 'Museum of You · Local-first 3D',
  'landing.footer.a11y': 'Open accessible text catalog (Demo)',

  // Quick Onboarding (docs/design/onboarding-quick.md)
  'onboarding.header.title': 'Quick Setup (60–120s)',
  'onboarding.stepCounter': 'Step {current} of {total}',
  'onboarding.nav.back': 'Back',
  'onboarding.nav.skip': 'Skip',
  'onboarding.nav.next': 'Next',
  'onboarding.nav.generate': 'Generate My Museum',
  'onboarding.validation.range': 'Enter a value between {min} and {max}.',
  'onboarding.validation.integer': 'Enter a whole number.',

  // Step 1
  'onboarding.step1.title': 'Give your museum a title',
  'onboarding.step1.subtitle': 'Optional — you can use a nickname or leave it blank.',
  'onboarding.step1.label': 'Museum title',
  'onboarding.step1.placeholder': 'Museum of Alex',
  'onboarding.step1.hint': 'Max 48 characters. If skipped, defaults to "My Museum".',

  // Step 2
  'onboarding.step2.title': 'How old are you?',
  'onboarding.step2.subtitle': 'Choose an age range or birth year — never an exact birthday.',
  'onboarding.step2.modeRange': 'Age range',
  'onboarding.step2.modeYear': 'Birth year',
  'onboarding.step2.yearLabel': 'Birth year (1920–2020)',
  'onboarding.step2.yearPlaceholder': '1996',
  'onboarding.step2.rangeHint': 'Age ranges use the range midpoint as an estimate.',
  'quick.age.under18': 'Under 18',
  'quick.age.18to24': '18–24',
  'quick.age.25to34': '25–34',
  'quick.age.35to44': '35–44',
  'quick.age.45to54': '45–54',
  'quick.age.55to64': '55–64',
  'quick.age.65plus': '65+',

  // Step 3
  'onboarding.step3.title': 'How many hours do you sleep on a typical night?',
  'onboarding.step3.subtitle': 'Used for the 168-Hour Week and Sleep Clock in the Hall of Time.',
  'onboarding.step3.unit': 'h / day',

  // Step 4
  'onboarding.step4.title': 'How much time goes to work or study?',
  'onboarding.step4.subtitle': 'Typical hours per day and active days per week.',
  'onboarding.step4.hoursLabel': 'Hours per day',
  'onboarding.step4.hoursUnit': 'h / day',
  'onboarding.step4.daysLabel': 'Days per week',
  'onboarding.step4.daysUnit': 'days / week',

  // Step 5
  'onboarding.step5.title': 'Daily screen time',
  'onboarding.step5.subtitle': 'Check if some of this overlaps with work or study.',
  'onboarding.step5.unit': 'h / day',
  'onboarding.step5.overlapLabel': 'Partially overlaps with work or study',

  // Step 6
  'onboarding.step6.title': 'Small daily habits',
  'onboarding.step6.subtitle':
    'Add only what applies. Set the age you started so we never assume from birth.',
  'onboarding.step6.sinceAge': 'Since age',
  'onboarding.step6.notApplicable': 'Skip',
  'onboarding.step6.coffee.label': 'Coffee',
  'onboarding.step6.coffee.unit': 'cups/day',
  'onboarding.step6.tea.label': 'Tea',
  'onboarding.step6.tea.unit': 'cups/day',
  'onboarding.step6.water.label': 'Water',
  'onboarding.step6.water.unit': 'glasses/day',
  'onboarding.step6.reading.label': 'Reading',
  'onboarding.step6.reading.unit': 'pages/day',
  'onboarding.step6.steps.label': 'Steps',
  'onboarding.step6.steps.unit': 'steps/day',

  // Step 7
  'onboarding.step7.title': 'Music & physical movement',
  'onboarding.step7.subtitle': 'Shapes your Hall of Time clocks and Atrium sculpture proportions.',
  'onboarding.step7.musicLabel': 'Listening to music',
  'onboarding.step7.musicUnit': 'h / day',
  'onboarding.step7.musicOverlap': 'In the background while doing other activities',
  'onboarding.step7.movementLabel': 'Physical movement / sport',
  'onboarding.step7.movementUnit': 'h / week',

  // Step 8
  'onboarding.step8.title': 'Travel rhythm & main interests',
  'onboarding.step8.subtitle': 'Guides the central Atrium sculpture and room priority.',
  'onboarding.step8.travelLabel': 'How often do you travel?',
  'onboarding.step8.travel.rarely': 'Rarely',
  'onboarding.step8.travel.few_times': 'A few times a year',
  'onboarding.step8.travel.often': 'Often',
  'onboarding.step8.travel.very_often': 'Very often',
  'onboarding.step8.interestsLabel': 'Main interests (up to 5)',
  'onboarding.step8.interest.books': 'Books',
  'onboarding.step8.interest.film': 'Film',
  'onboarding.step8.interest.music': 'Music',
  'onboarding.step8.interest.gaming': 'Gaming',
  'onboarding.step8.interest.sport': 'Sport',
  'onboarding.step8.interest.science': 'Science',
  'onboarding.step8.interest.design': 'Design',
  'onboarding.step8.interest.travel': 'Travel',
  'onboarding.step8.interest.cooking': 'Cooking',
  'onboarding.step8.interest.nature': 'Nature',

  // Step 9
  'onboarding.step9.title': 'Architectural style',
  'onboarding.step9.subtitle': 'Modern Gallery is ready; more styles coming soon.',
  'onboarding.step9.style.modern_gallery.title': 'Modern Gallery',
  'onboarding.step9.style.modern_gallery.desc':
    'Warm alabaster plaster, architectural brass accents, natural daylight.',
  'onboarding.step9.style.midnight_museum.title': 'Midnight Museum',
  'onboarding.step9.style.future_archive.title': 'Future Archive',
  'onboarding.step9.style.classical.title': 'Classical',
  'onboarding.step9.comingSoon': 'Coming after MVP',

  // Building screen (docs/design/onboarding-quick.md §4)
  'building.title': 'Building your museum',
  'building.stage.1': 'Calculating life statistics…',
  'building.stage.2': 'Designing rooms and connections…',
  'building.stage.3': 'Placing exhibits and lighting…',
  'building.stage.4': 'Ready.',
  'building.enter': 'Enter Museum',
  'building.catalog': 'View Text Catalog',
  'building.editAnswers': 'Edit answers',

  // Quick contract keys (src/core/quick.ts)
  'quick.name.label': 'Museum title',
  'quick.name.placeholder': 'Museum of Alex',
  'quick.age.label': 'How old are you?',
  'quick.sleep.label': 'Average sleep',
  'quick.sleep.unit': 'h / day',
  'quick.work-study.label': 'Work or study',
  'quick.work-study.unit': 'h / day',
  'quick.screen.label': 'Daily screen time',
  'quick.screen.unit': 'h / day',
  'quick.screen.overlap': 'Partially overlaps with work or study',
  'quick.coffee.label': 'Coffee',
  'quick.coffee.unit': 'cups/day',
  'quick.tea.label': 'Tea',
  'quick.tea.unit': 'cups/day',
  'quick.water.label': 'Water',
  'quick.water.unit': 'glasses/day',
  'quick.reading-pages.label': 'Reading',
  'quick.reading-pages.unit': 'pages/day',
  'quick.steps.label': 'Steps',
  'quick.steps.unit': 'steps/day',
  'quick.music.label': 'Listening to music',
  'quick.music.unit': 'h / day',
  'quick.music.background': 'In the background while doing other activities',
  'quick.movement.label': 'Physical movement / sport',
  'quick.movement.unit': 'h / week',
  'quick.travel.label': 'How often do you travel?',
  'quick.travel.rarely': 'Rarely',
  'quick.travel.few-per-year': 'A few times a year',
  'quick.travel.often': 'Often',
  'quick.travel.very-often': 'Very often',
  'quick.interests.label': 'Main interests (up to 5)',
  'quick.interests.books': 'Books',
  'quick.interests.film': 'Film',
  'quick.interests.music': 'Music',
  'quick.interests.gaming': 'Gaming',
  'quick.interests.sport': 'Sport',
  'quick.interests.science': 'Science',
  'quick.interests.design': 'Design',
  'quick.interests.travel': 'Travel',
  'quick.interests.cooking': 'Cooking',
  'quick.interests.nature': 'Nature',
  'quick.style.label': 'Architectural style',
  'quick.style.modern-gallery': 'Modern Gallery',

  // Statistics certainty kinds
  'stat.kind.fact': 'Fact',
  'stat.kind.calculated': 'Calculated',
  'stat.kind.estimate': 'Estimate',

  // Statistics methods (src/statistics/method-keys.md)
  'stat.method.rate-declared': 'Daily rate = declared amount per day (minutes converted to hours)',
  'stat.method.rate-days-per-week': 'Daily rate = amount per active day × days per week ÷ 7',
  'stat.method.rate-per-week': 'Daily rate = weekly amount ÷ 7',
  'stat.method.rate-per-month': 'Daily rate = monthly amount × 12 ÷ 365.25',
  'stat.method.rate-per-year': 'Daily rate = yearly amount ÷ 365.25',
  'stat.method.rate-sum': 'Daily rate = sum of current rates of several activity periods',
  'stat.method.workday-declared': 'Hours per work/study day, as declared',
  'stat.method.habit-total':
    'Total ≈ daily rate × active years (from the given age, minus breaks, with intensity multipliers) × 365.25',
  'stat.method.hours-total': 'Hours ≈ hours per day × active years × 365.25',
  'stat.method.habit-total-dates':
    'Total = daily rate × active days between dates (minus breaks, with multipliers)',
  'stat.method.hours-total-dates': 'Hours = hours per day × active days between dates',
  'stat.method.sleep-from-birth':
    'Estimate: current sleep length assumed since birth × age × 365.25 (infants actually sleep longer)',
  'stat.method.sum-records': 'Sum of several periods of the same activity',
  'stat.method.year-total': 'Per year = daily rate × 365.25 (start unknown, no lifetime total)',
  'stat.method.year-hours': 'Hours per year = hours per day × 365.25',
  'stat.method.life-days': 'Days lived ≈ age × 365.25 (exact birth date unknown)',
  'stat.method.future-scenario':
    'Scenario: daily rate × horizon years × 365.25 at a constant pace — not a forecast',
  'stat.method.future-scenario-adjusted':
    'Scenario with an adjusted rate (slider) × years × 365.25 — not a forecast',
  'stat.method.comparison-ratio':
    'Comparison = value ÷ reference value (source shown with the reference)',

  // Statistics input keys (src/statistics/method-keys.md)
  'stat.input.declared': 'Declared value',
  'stat.input.days-per-week': 'Days per week',
  'stat.input.months-per-year': 'Months per year',
  'stat.input.days-per-year': 'Days per year',
  'stat.input.current-multiplier': 'Current multiplier',
  'stat.input.rate': 'Daily rate',
  'stat.input.age': 'Declared age',
  'stat.input.age.min': 'Age range min',
  'stat.input.age.max': 'Age range max',
  'stat.input.age.assumed': 'Assumed age',
  'stat.input.birth-year': 'Birth year',
  'stat.input.start.age': 'Start age',
  'stat.input.end.age': 'End age',
  'stat.input.start.age.assumed': 'Assumed start age',
  'stat.input.start.date': 'Start date',
  'stat.input.end.date': 'End date',
  'stat.input.as-of': 'Reference date',
  'stat.input.span.years': 'Period span (years)',
  'stat.input.span.days': 'Period span (days)',
  'stat.input.breaks.years': 'Breaks (years)',
  'stat.input.breaks.days': 'Breaks (days)',
  'stat.input.active.years': 'Active years',
  'stat.input.active.days': 'Active days',
  'stat.input.horizon.years': 'Horizon (years)',
  'stat.input.rate.current': 'Current daily rate',
  'stat.input.value': 'Compared value',
  'stat.input.inputs.omitted': 'Omitted inputs',
  'stat.input.ratePrefix': 'Rate: {label}',

  // Reference names (src/statistics/method-keys.md)
  'ref.earth-equator': "Earth's equatorial circumference",
  'ref.earth-moon': 'Mean Earth–Moon distance',
  'ref.marathon': 'Marathon distance',
  'ref.football-pitch-min': 'Minimum international football pitch length',
  'ref.olympic-pool-min': 'Minimum Olympic swimming pool volume',
  'ref.day': 'Day (24 h)',
  'ref.year': 'Year (365.25 days)',
  'ref.year-hours': 'Year in hours (8,766 h)',

  // Units (plural rules)
  'stat.unit.count.one': 'item',
  'stat.unit.count.few': 'items',
  'stat.unit.count.many': 'items',
  'stat.unit.count.other': 'items',
  'stat.unit.hour.one': 'hour',
  'stat.unit.hour.few': 'hours',
  'stat.unit.hour.many': 'hours',
  'stat.unit.hour.other': 'hours',
  'stat.unit.day.one': 'day',
  'stat.unit.day.few': 'days',
  'stat.unit.day.many': 'days',
  'stat.unit.day.other': 'days',
  'stat.unit.year.one': 'year',
  'stat.unit.year.few': 'years',
  'stat.unit.year.many': 'years',
  'stat.unit.year.other': 'years',
  'stat.unit.minute.one': 'minute',
  'stat.unit.minute.few': 'minutes',
  'stat.unit.minute.many': 'minutes',
  'stat.unit.minute.other': 'minutes',
  'stat.unit.km.one': 'km',
  'stat.unit.km.few': 'km',
  'stat.unit.km.many': 'km',
  'stat.unit.km.other': 'km',
  'stat.unit.page.one': 'page',
  'stat.unit.page.few': 'pages',
  'stat.unit.page.many': 'pages',
  'stat.unit.page.other': 'pages',
  'stat.unit.step.one': 'step',
  'stat.unit.step.few': 'steps',
  'stat.unit.step.many': 'steps',
  'stat.unit.step.other': 'steps',
  'stat.unit.litre.one': 'litre',
  'stat.unit.litre.few': 'litres',
  'stat.unit.litre.many': 'litres',
  'stat.unit.litre.other': 'litres',

  // Data sources
  'stat.source.declared': 'Declared: {target}',
  'stat.source.declaredAge': 'Quick Onboarding · Age',
  'stat.source.reference': 'Reference: {target}',

  // Rooms
  'room.kind.atrium': 'Atrium',
  'room.kind.time': 'Hall of Time',
  'room.kind.habits': 'Hall of Habits',
  'room.kind.digital': 'Digital Hall',
  'room.kind.future': 'Hall of Future',
  'room.kind.scale': 'The Scale Room',

  // Exhibit titles & descriptions
  'exhibit.object-wall.coffee.title': 'Coffee Cups Wall',
  'exhibit.object-wall.coffee.desc':
    'Your coffee habit turned into physical models scaled to fit the gallery wall.',
  'exhibit.object-wall.tea.title': 'Tea Cups Wall',
  'exhibit.object-wall.tea.desc':
    'Every cup of tea represented on a dedicated gallery wall.',
  'exhibit.object-wall.water.title': 'Water Glasses Wall',
  'exhibit.object-wall.water.desc':
    'Daily glasses of water arranged as physical architectural instances.',
  'exhibit.object-wall.reading-pages.title': 'Pages Read Wall',
  'exhibit.object-wall.reading-pages.desc':
    'Accumulated pages read translated into physical gallery volumes.',
  'exhibit.object-wall.steps.title': 'Steps Taken Wall',
  'exhibit.object-wall.steps.desc':
    'Everyday steps grouped into a legible spatial scale.',
  'exhibit.life-timeline.life.title': 'Life Timeline',
  'exhibit.life-timeline.life.desc':
    'A walkable floor axis proportional to the days lived so far.',
  'exhibit.monumental-counter.sleep.title': 'Sleep Monument',
  'exhibit.monumental-counter.sleep.desc':
    'Cumulative sleep hours displayed as a monumental gallery counter.',
  'exhibit.monumental-counter.work-study.title': 'Work & Study Monument',
  'exhibit.monumental-counter.work-study.desc':
    'Hours dedicated to work or study rendered at architectural scale.',
  'exhibit.monumental-counter.screen.title': 'Screen Time Monument',
  'exhibit.monumental-counter.screen.desc':
    'Hours spent looking at screens brought into physical space.',
  'exhibit.monumental-counter.music.title': 'Music Listening Monument',
  'exhibit.monumental-counter.music.desc':
    'Hours spent listening to music measured as an architectural monolith.',
  'exhibit.monumental-counter.movement.title': 'Physical Movement Monument',
  'exhibit.monumental-counter.movement.desc':
    'Time spent in sport and movement set upright in the gallery.',

  // Exhibit Panel (docs/design/hud.md §3)
  'panel.close': 'Close exhibit panel',
  'panel.scaleTitle': 'Physical scale',
  'panel.scaleRule': '1 model = {units}',
  'panel.scaleBreakdown': '{models} models + {remainder} remainder',
  'panel.scaleExact': '{models} models (1:1 scale)',
  'panel.methodTitle': 'Calculation method',
  'panel.inputsTitle': 'Inputs',
  'panel.sourceTitle': 'Data source',
  'panel.editData': 'Edit this data',

  // Text Catalog (docs/design/hud.md §7)
  'catalog.title': 'Text Catalog of Exhibits',
  'catalog.subtitle':
    'Accessible full listing of every room and exhibit with exact calculations and sources.',
  'catalog.open3d': 'Open in 3D',
  'catalog.back': 'Back',
  'catalog.emptyRoom': 'No exhibits in this room for the current answers.',
  'catalog.exhibitCount': '{count} exhibits',
} as const

export type TranslationKey = keyof typeof en
export type Dictionary = Record<TranslationKey, string>
