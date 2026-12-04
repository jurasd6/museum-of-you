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
  'landing.cta.demoExampleNote': 'Fictional example profile — not personal data.',
  'landing.hero.trust': 'Runs locally in your browser. No account, no sign-up, zero runtime AI.',
  'landing.preview.caption': 'Live preview · Modern Gallery (Demo Profile)',
  'landing.preview.ariaLabel': 'Live 3D preview of the Museum of You Atrium (demo profile)',
  'landing.preview.diagramTitle': 'Atrium · Gallery Axis',
  'landing.preview.fallbackAria': 'Architectural diagram of the Museum of You Atrium',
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
  'onboarding.step6.pizza.label': 'Pizza',
  'onboarding.step6.pizza.unit': 'slices/day',
  'onboarding.step6.reading.label': 'Reading',
  'onboarding.step6.reading.unit': 'pages/day',
  'onboarding.step6.steps.label': 'Steps',
  'onboarding.step6.steps.unit': 'steps/day',
  'onboarding.step6.km.label': 'Distance walked',
  'onboarding.step6.km.unit': 'km/day',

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
  'build.error.title': 'We could not build your museum',
  'build.error.generation':
    'The museum generator could not place all rooms for these answers. Your answers are safe on this device — try editing them slightly or building again.',
  'build.error.validation':
    'The museum we generated did not pass our consistency checks, so we did not open it. Your answers are safe on this device — try building again or edit them.',
  'build.error.unexpected':
    'Something unexpected happened while building your museum. Your answers are safe on this device — try building again.',
  'build.error.retry': 'Build again',
  'build.error.editAnswers': 'Edit answers',
  'museum.noWebGl.title': 'The 3D view is not available here',
  'museum.noWebGl.body':
    'This browser or device cannot show the 3D museum (WebGL is unavailable). Everything is still here as text — open the text catalog to read every room and exhibit.',
  'museum.noWebGl.openCatalog': 'Open text catalog',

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
  'quick.pizza.label': 'Pizza',
  'quick.pizza.unit': 'slices/day',
  'quick.reading-pages.label': 'Reading',
  'quick.reading-pages.unit': 'pages/day',
  'quick.steps.label': 'Steps',
  'quick.steps.unit': 'steps/day',
  'quick.km.label': 'Distance walked',
  'quick.km.unit': 'km/day',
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
  'stat.method.extent-line': 'Gapless line length = count × model width; m ÷ 1000 → km',
  'stat.method.extent-stack': 'Stack height without gaps or nesting = count × model height; m ÷ 1000 → km',
  'stat.method.extent-volume':
    'Sum of model bounding boxes = count × width × height × depth × 1000 L/m³; not material volume or cup capacity',
  'stat.method.convert-time': 'Converted time = input duration × conversion factor; conventional year = 365.25 days',
  'stat.method.groups-of-ten': 'Equivalent groups of ten units = value ÷ 10 (including fractional groups)',
  'stat.method.wall-of-days':
    'One row per year of age. Whole cells = difference of floored cumulative day boundaries (365.25 days/year); partialDay is the remaining fraction. These are not calendar dates.',
  'stat.method.life-timeline':
    'Rows and markers use half-open age intervals. A dated event maps to assumed age + (event day − reference day) ÷ 365.25. No history is drawn for an unknown start.',
  'stat.method.hourglass':
    'Share = activity hours in a typical week ÷ 168. Overlap, uncertainty or excess yields independent shares, not a budget.',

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
  'stat.input.collection.count': 'Collection units before display rounding',
  'stat.input.museum-model.width-metres': 'Museum model width (m)',
  'stat.input.museum-model.height-metres': 'Museum model height (m)',
  'stat.input.museum-model.depth-metres': 'Museum model depth (m)',
  'stat.input.conversion.factor': 'Output units per input unit',
  'stat.input.group.size': 'Display convention: 10 input units per group',
  'stat.input.unknownStart': 'Record IDs without a known start',
  'stat.input.rest': 'Time not allocated to supplied activities',
  'quick.collection-count.label': 'Supplied model count',

  // Reference names (src/statistics/method-keys.md)
  'ref.earth-equator': "Earth's equatorial circumference",
  'ref.earth-moon': 'Mean Earth–Moon distance',
  'ref.marathon': 'Marathon distance',
  'ref.football-pitch-min': 'Minimum international football pitch length',
  'ref.olympic-pool-min': 'Minimum Olympic swimming pool volume',
  'ref.day': 'Day (24 h)',
  'ref.year': 'Year (365.25 days)',
  'ref.year-hours': 'Year in hours (8,766 h)',
  'ref.group-of-ten': 'Display convention: 10 units per group',
  'ref.input-statistic': 'Input statistic',
  'ref.liberty-torch': 'Statue of Liberty from ground to torch tip',
  'ref.liberty-hand': "Length of the Statue of Liberty's hand",
  'ref.goal-width': 'Inside goal width',
  'ref.crossbar': 'Height to underside of crossbar',
  'ref.metre-cube': 'Volume of a cube with 1 m sides',
  'ref.juice-box': 'Example 200 mL juice box (NIST)',
  'ref.soda-can': 'Example 355 mL soda can (NIST)',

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
  'room.empty':
    'This room is quiet for now — add a few answers in onboarding when you feel ready to bring your exhibits here.',

  // Generator exhibit keys: exhibit.<type>.<statId>.title / .description
  'exhibit.object-wall.coffee.total.title': 'Coffee Cups Wall',
  'exhibit.object-wall.coffee.total.description':
    'Your coffee habit turned into physical models scaled to fit the gallery wall.',
  'exhibit.object-wall.coffee.year-total.title': 'Coffee Cups / Year Wall',
  'exhibit.object-wall.coffee.year-total.description':
    'An annual gallery wall showing how many cups of coffee accumulate in a single year.',
  'exhibit.object-wall.tea.total.title': 'Tea Cups Wall',
  'exhibit.object-wall.tea.total.description':
    'Every cup of tea represented on a dedicated gallery wall.',
  'exhibit.object-wall.tea.year-total.title': 'Tea Cups / Year Wall',
  'exhibit.object-wall.tea.year-total.description':
    'One year of tea drinking arranged as physical ceramic instances.',
  'exhibit.object-wall.water.total.title': 'Water Glasses Wall',
  'exhibit.object-wall.water.total.description':
    'Daily glasses of water arranged as physical architectural instances.',
  'exhibit.object-wall.water.year-total.title': 'Water Glasses / Year Wall',
  'exhibit.object-wall.water.year-total.description':
    'A full year of hydration translated into physical glass models.',
  'exhibit.object-wall.pizza.total.title': 'Pizza Slices Wall',
  'exhibit.object-wall.pizza.total.description':
    'Pizza slices turned into physical models scaled across the gallery wall.',
  'exhibit.object-wall.pizza.year-total.title': 'Pizza Slices / Year Wall',
  'exhibit.object-wall.pizza.year-total.description':
    'One year of pizza slices arranged as physical gallery instances.',
  'exhibit.object-wall.reading-pages.total.title': 'Pages Read Wall',
  'exhibit.object-wall.reading-pages.total.description':
    'Accumulated pages read translated into physical gallery volumes.',
  'exhibit.object-wall.reading-pages.year-total.title': 'Pages Read / Year Wall',
  'exhibit.object-wall.reading-pages.year-total.description':
    'One year of reading arranged as physical books along the gallery wall.',
  'exhibit.object-wall.steps.total.title': 'Steps Taken Wall',
  'exhibit.object-wall.steps.total.description':
    'Everyday steps grouped into a legible spatial scale.',
  'exhibit.object-wall.steps.year-total.title': 'Steps Taken / Year Wall',
  'exhibit.object-wall.steps.year-total.description':
    'An annual count of daily steps represented at architectural scale.',
  'exhibit.object-wall.km.total.title': 'Distance Walked Wall',
  'exhibit.object-wall.km.total.description':
    'Kilometers walked represented as physical markers along the gallery wall.',
  'exhibit.object-wall.km.year-total.title': 'Distance Walked / Year Wall',
  'exhibit.object-wall.km.year-total.description':
    'One year of walking distance translated into architectural scale.',
  'exhibit.life-timeline.life.days.title': 'Life Timeline',
  'exhibit.life-timeline.life.days.description':
    'A walkable floor axis proportional to the days lived so far.',
  'exhibit.monumental-counter.sleep.hours.title': 'Sleep Monument',
  'exhibit.monumental-counter.sleep.hours.description':
    'Cumulative sleep hours displayed as a monumental gallery counter.',
  'exhibit.monumental-counter.sleep.year-hours.title': 'Sleep / Year Monument',
  'exhibit.monumental-counter.sleep.year-hours.description':
    'Hours spent sleeping over a single year rendered as a quiet monolith.',
  'exhibit.monumental-counter.work-study.hours.title': 'Work & Study Monument',
  'exhibit.monumental-counter.work-study.hours.description':
    'Hours dedicated to work or study rendered at architectural scale.',
  'exhibit.monumental-counter.work-study.year-hours.title': 'Work & Study / Year Monument',
  'exhibit.monumental-counter.work-study.year-hours.description':
    'One year of work or study hours displayed as a monumental counter.',
  'exhibit.monumental-counter.work-study.workday-hours.title': 'Workday Monument',
  'exhibit.monumental-counter.work-study.workday-hours.description':
    'Declared hours of a typical workday displayed as an architectural reference.',
  'exhibit.monumental-counter.screen.hours.title': 'Screen Time Monument',
  'exhibit.monumental-counter.screen.hours.description':
    'Hours spent looking at screens brought into physical space.',
  'exhibit.monumental-counter.screen.year-hours.title': 'Screen Time / Year Monument',
  'exhibit.monumental-counter.screen.year-hours.description':
    'One year of screen hours represented as a vertical monolith.',
  'exhibit.monumental-counter.music.hours.title': 'Music Listening Monument',
  'exhibit.monumental-counter.music.hours.description':
    'Hours spent listening to music measured as an architectural monolith.',
  'exhibit.monumental-counter.music.year-hours.title': 'Music Listening / Year Monument',
  'exhibit.monumental-counter.music.year-hours.description':
    'A year of listening to music translated into monumental gallery scale.',
  'exhibit.monumental-counter.movement.hours.title': 'Physical Movement Monument',
  'exhibit.monumental-counter.movement.hours.description':
    'Time spent in sport and movement set upright in the gallery.',
  'exhibit.monumental-counter.movement.year-hours.title': 'Physical Movement / Year Monument',
  'exhibit.monumental-counter.movement.year-hours.description':
    'Annual hours dedicated to movement and sport rendered as a monument.',

  // Generator MVP v2 exhibit types (E2-05) — collection installations
  'exhibit.wall-of-days.title': 'Wall of Days',
  'exhibit.wall-of-days.description':
    'A gallery wall where each unit represents one day lived, sized to your life so far.',
  'exhibit.week-168.title': 'Week in 168 Hours',
  'exhibit.week-168.description':
    'A full week divided into 168 equal units so daily time blocks become visible at once.',
  'exhibit.hourglass.title': 'Life Hourglass',
  'exhibit.hourglass.description':
    'A floor-standing hourglass projection comparing how daily hours flow through chosen activities.',
  'exhibit.activity-clocks.title': 'Activity Clocks',
  'exhibit.activity-clocks.description':
    'Analog clock faces on the wall — each hand driven by a declared daily rate from your profile.',
  'exhibit.cinema-screen.title': 'Cinema Screen',
  'exhibit.cinema-screen.description':
    'A wide screen chaptering screen time, music, and work rhythms as a single narrative reel.',
  'exhibit.spatial-chart.title': 'Spatial Chart',
  'exhibit.spatial-chart.description':
    'Annual hours compared side by side as columns you can walk between in the gallery.',
  'exhibit.scale-room.title': 'Scale Room',
  'exhibit.scale-room.description':
    'Hero object on a pedestal with the full-scale installation behind it — switch habits to transform the hall.',

  // Per-activity MVP installations
  'exhibit.object-stack.coffee.title': 'Coffee Stack',
  'exhibit.object-stack.coffee.description':
    'Cups of coffee stacked in layers so total consumption becomes a physical tower.',
  'exhibit.object-stack.tea.title': 'Tea Stack',
  'exhibit.object-stack.tea.description':
    'Tea cups arranged in a vertical stack proportional to how much you drink.',
  'exhibit.object-stack.water.title': 'Water Stack',
  'exhibit.object-stack.water.description':
    'Glasses of water piled into a walkable stack showing lifetime hydration.',
  'exhibit.object-stack.reading-pages.title': 'Reading Stack',
  'exhibit.object-stack.reading-pages.description':
    'Pages read gathered into a layered column of books and paper volumes.',
  'exhibit.object-stack.steps.title': 'Steps Stack',
  'exhibit.object-stack.steps.description':
    'Footprints or tiles stacked to make everyday steps tangible in height.',

  'exhibit.physical-comparison.coffee.title': 'Coffee Scale Comparison',
  'exhibit.physical-comparison.coffee.description':
    'Your coffee total measured against familiar landmarks on the gallery floor.',
  'exhibit.physical-comparison.tea.title': 'Tea Scale Comparison',
  'exhibit.physical-comparison.tea.description':
    'Tea drinking compared to real-world references you can walk alongside.',
  'exhibit.physical-comparison.water.title': 'Water Scale Comparison',
  'exhibit.physical-comparison.water.description':
    'Lifetime glasses of water set against everyday objects at true scale.',
  'exhibit.physical-comparison.reading-pages.title': 'Reading Scale Comparison',
  'exhibit.physical-comparison.reading-pages.description':
    'Pages read lined up against distances and objects from the reference catalog.',
  'exhibit.physical-comparison.steps.title': 'Steps Scale Comparison',
  'exhibit.physical-comparison.steps.description':
    'Steps taken compared to lengths and heights you can pace out in the room.',

  'exhibit.screen-wall.screen.title': 'Screen Wall',
  'exhibit.screen-wall.screen.description':
    'Panels of glowing surfaces — one for each block of hours spent looking at screens.',
  'exhibit.screen-wall.music.title': 'Listening Wall',
  'exhibit.screen-wall.music.description':
    'A wall of panels sized to cumulative hours spent listening to music.',

  'exhibit.hours-corridor.screen.title': 'Screen Hours Corridor',
  'exhibit.hours-corridor.screen.description':
    'A walkable corridor whose sections count hours of screen use in sequence.',
  'exhibit.hours-corridor.music.title': 'Music Hours Corridor',
  'exhibit.hours-corridor.music.description':
    'A corridor you can enter where each segment represents listening time.',

  'exhibit.future-scenario.coffee.title': 'Coffee Future Scenario',
  'exhibit.future-scenario.coffee.description':
    'Project coffee forward across years with a slider — see totals change in the room.',
  'exhibit.future-scenario.tea.title': 'Tea Future Scenario',
  'exhibit.future-scenario.tea.description':
    'Explore how tea habits might add up over the next decade.',
  'exhibit.future-scenario.water.title': 'Water Future Scenario',
  'exhibit.future-scenario.water.description':
    'Project daily hydration into future years and watch the estimate grow.',
  'exhibit.future-scenario.reading-pages.title': 'Reading Future Scenario',
  'exhibit.future-scenario.reading-pages.description':
    'Slide years ahead to see how pages read could accumulate from today’s pace.',
  'exhibit.future-scenario.steps.title': 'Steps Future Scenario',
  'exhibit.future-scenario.steps.description':
    'Adjust the horizon to preview how daily steps might stack over time.',
  'exhibit.future-scenario.screen.title': 'Screen Future Scenario',
  'exhibit.future-scenario.screen.description':
    'Extend screen-time trends forward and read the projected total in the gallery.',
  'exhibit.future-scenario.music.title': 'Music Future Scenario',
  'exhibit.future-scenario.music.description':
    'Hear the numbers as space — future listening hours visualized from your rate.',
  'exhibit.future-scenario.movement.title': 'Movement Future Scenario',
  'exhibit.future-scenario.movement.description':
    'Project sport and movement hours into coming years with an interactive horizon.',
  'exhibit.future-scenario.sleep.title': 'Sleep Future Scenario',
  'exhibit.future-scenario.sleep.description':
    'See how sleep hours could accumulate if tonight’s rhythm continues.',
  'exhibit.future-scenario.work-study.title': 'Work & Study Future Scenario',
  'exhibit.future-scenario.work-study.description':
    'Slide the timeline to estimate future work and study hours from declared rates.',

  'exhibit.method-kiosk.future.title': 'Future Scenario Kiosk',
  'exhibit.method-kiosk.future.description':
    'Pick an activity and read how the future projection is calculated before you explore the hall.',
  'exhibit.method-kiosk.scale.title': 'Scale Room Kiosk',
  'exhibit.method-kiosk.scale.description':
    'Choose which habit drives the Scale Room installation and see its formula here.',

  // Legacy short exhibit keys (kept for backwards compatibility)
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
  // E3-18: skąd liczba — jedno zdanie zwykłymi słowami (szkic do uzgodnienia z E3-16)
  'stat.origin.rate-declared': 'Your own answer: how much you do per day.',
  'stat.origin.rate-days-per-week': 'Your answer for an active day, averaged over the days you do it each week.',
  'stat.origin.rate-per-week': 'Your weekly answer, split into an average day.',
  'stat.origin.rate-per-month': 'Your monthly answer, split into an average day.',
  'stat.origin.rate-per-year': 'Your yearly answer, split into an average day.',
  'stat.origin.rate-sum': 'Added up from the periods of this activity you described.',
  'stat.origin.workday-declared': 'Your own answer: hours on a typical work or study day.',
  'stat.origin.habit-total': 'An estimate: your daily amount, repeated over the years you have had this habit.',
  'stat.origin.hours-total': 'An estimate: your daily hours, repeated over the years you have done this.',
  'stat.origin.habit-total-dates': 'Your daily amount, counted for every day between the dates you gave.',
  'stat.origin.hours-total-dates': 'Your daily hours, counted for every day between the dates you gave.',
  'stat.origin.sleep-from-birth': 'An estimate: today\'s sleep length assumed for your whole life (babies sleep more, so the real figure is higher).',
  'stat.origin.sum-records': 'Added up from several periods of the same activity.',
  'stat.origin.year-total': 'Your daily amount over one year; the start of the habit is unknown, so there is no lifetime total.',
  'stat.origin.year-hours': 'Your daily hours over one year.',
  'stat.origin.life-days': 'Calculated from your age; without a birth date it is approximate.',
  'stat.origin.future-scenario': 'A what-if scenario: today\'s pace continued steadily. Not a forecast.',
  'stat.origin.future-scenario-adjusted': 'A what-if scenario at the pace you set with the slider. Not a forecast.',
  'stat.origin.comparison-ratio': 'Your number compared with a reference value, shown next to it.',
  'stat.origin.extent-line': 'All the objects placed side by side in one line, with no gaps.',
  'stat.origin.extent-stack': 'All the objects stacked on top of each other, with no gaps.',
  'stat.origin.extent-volume': 'The space those objects would take up, counting each as a box. Not the material, and not what a cup holds.',
  'stat.origin.convert-time': 'The same time expressed in other units.',
  'stat.origin.groups-of-ten': 'The number split into groups of ten.',
  'stat.origin.wall-of-days': 'One row for each year of your life; the cells are days, not calendar dates.',
  'stat.origin.life-timeline': 'Your life laid out along one line by age; nothing is drawn before the start you gave.',
  'stat.origin.hourglass': 'The share of a typical week (168 hours) this activity takes. Shares can overlap, so they are not a budget.',
  'panel.showCalculation': 'Show the calculation',
  'panel.originTitle': 'Where this number comes from',
  'panel.methodTitle': 'Calculation method',
  'panel.inputsTitle': 'Inputs',
  'panel.sourceTitle': 'Data source',
  'panel.editData': 'Edit this data',

  // Hall of Future (ROADMAP #9 / E2-12)
  'future.disclaimer': 'Mathematical scenario — not a forecast',
  'future.horizonTitle': 'Horizon',
  'future.horizonYears': '{years}y',
  'future.rateTitle': 'Daily rate',

  // Text Catalog (docs/design/hud.md §7)
  'catalog.title': 'Text Catalog of Exhibits',
  'catalog.subtitle':
    'Accessible full listing of every room and exhibit with exact calculations and sources.',
  'catalog.open3d': 'Open in 3D',
  'catalog.back': 'Back',
  'catalog.emptyRoom': 'No exhibits in this room for the current answers.',
  'catalog.exhibitCount': '{count} exhibits',
  'catalog.atrium.created': 'Museum founded',
  'catalog.atrium.symbol': 'Personal museum symbol (from seed and interests)',
  'catalog.atrium.topStats': 'Highlight statistics',
  'catalog.atrium.signposts': 'Galleries from this atrium',
  'catalog.atrium.map': 'Wall map of the building',

  // Atrium orientation (§15 / E3-02)
  'atrium.createdLabel': 'Founded',
  'atrium.mapTitle': 'Museum plan',
  'atrium.hereLabel': 'You are here · Atrium',
  'atrium.topStatsTitle': 'Highlights',
  'atrium.arrow.N': '↑',
  'atrium.arrow.E': '→',
  'atrium.arrow.S': '↓',
  'atrium.arrow.W': '←',

  // HUD (docs/design/hud.md §1)
  'hud.inspectPrompt': '[E] Inspect · {title}',
  'hud.inspectDefault': '[E] Inspect',
  'hud.controlsHelp': 'WASD Move · Shift Run · E Inspect · M Map · F Photo · Esc Menu',
  'hud.mapButton': 'Map',
  'hud.menuButton': 'Menu',

  // Photo mode (docs/design/hud.md §6 / E2-13)
  'photo.title': 'Photo mode',
  'photo.aspectLabel': 'Aspect ratio',
  'photo.fovLabel': 'FOV',
  'photo.formatLabel': 'File format',
  'photo.formatPng': 'PNG',
  'photo.formatJpeg': 'JPEG',
  'photo.capture': 'Capture',
  'photo.capturing': 'Saving…',
  'photo.exit': 'Exit (F)',

  // Esc Menu & Settings (docs/design/hud.md §4)
  'menu.title': 'Museum Menu',
  'menu.close': 'Close menu',
  'menu.resume': 'Resume exploring',
  'menu.returnAtrium': 'Return to Atrium',
  'menu.openMap': '2D Map',
  'menu.openCatalog': 'Text Catalog (Accessibility)',
  'menu.openPhoto': 'Photo mode (F)',
  'menu.editAnswers': 'Edit Museum Data',
  'menu.exitHome': 'Exit to Home',
  'menu.settingsTitle': 'Settings',
  'settings.sensitivity': 'Mouse / touch sensitivity',
  'settings.quality': 'Graphics quality',
  'settings.quality.low': 'Low',
  'settings.quality.medium': 'Medium',
  'settings.quality.high': 'High',
  'settings.quality.auto': 'Auto',
  'settings.reducedMotion': 'Reduced motion',
  'settings.reducedMotionDesc': 'Minimize transitions and exhibit motion',
  'settings.language': 'Language',

  // 2D Map (docs/design/hud.md §5)
  'map.title': 'Museum Map',
  'map.hint': 'Click any room on the floorplan or list to teleport there.',
  'map.close': 'Close map',
  'map.roomsListTitle': 'Rooms',
  'map.travelAction': 'Teleport to {room}',
  'map.playerMarker': 'You are here',
  'map.empty': 'Room layout is not available yet.',

  // Persistence, Export/Import & Error Messages (E2-03 / E2-08)
  'data.error.quota':
    'Browser storage is full. Your current museum remains open in memory — export a private .museum backup file so nothing is lost.',
  'data.error.storage':
    'Could not save or read local browser data. Your current session stays active in memory.',
  'data.error.unavailable':
    'Local browser storage or encoding is unavailable in this environment.',
  'data.error.invalidSelection':
    'Selected rooms or statistics do not match the museum snapshot.',
  'data.error.invalidSchema':
    'The file or link does not match a valid Museum of You format.',
  'data.error.unsupportedVersion':
    'This file or share link was created with an unsupported version.',
  'data.error.invalidJson': 'This file could not be parsed as valid JSON.',
  'data.error.invalidFragment':
    'This share link is incomplete or corrupted. No changes were saved.',
  'data.error.urlTooLong':
    'This museum selection is too large for a URL link. Export a public share file instead — it uses the exact same public preview without a URL limit.',
  'data.error.tooLarge':
    'The file or share payload exceeds the allowed size limit (5 MiB for files, 64 KiB for share links).',

  // Your Museums & File Import on Landing (PRODUCT §32, §39, §40)
  'saved.heading': 'Your Museums',
  'saved.subtitle':
    'Stored only in this browser on your device. Reopen any museum or import a saved file.',
  'saved.empty': 'No museums saved in this browser yet.',
  'saved.updatedAt': 'Saved {date}',
  'saved.open': 'Open',
  'saved.delete': 'Delete',
  'saved.deleteConfirm': 'Confirm delete',
  'saved.cancel': 'Cancel',
  'saved.importFile': 'Import museum or share file',
  'saved.importHint': 'Supports private .museum backups and public share files (max 5 MiB).',
  'saved.deleteAll': 'Delete all local data',
  'saved.deleteAllConfirm': 'Confirm delete all data',

  // Menu Save / Export / Share & Guest Mode
  'menu.share': 'Share selected data',
  'menu.exportPrivate': 'Export private backup (.museum)',
  'menu.exportPrivateHint':
    'Private file: contains all your personal answers, profile, and settings.',
  'menu.saveLocal': 'Save to this browser',
  'menu.savedLocally': 'Saved in this browser',
  'menu.guestNotice':
    'You are exploring a museum shared by someone else. Nothing is saved to your device.',
  'menu.buildOwn': 'Build your own museum',

  // Guest Mode & Broken Share Links
  'guest.badge': 'Shared museum (guest view)',
  'guest.buildOwn': 'Build your own',
  'guest.refreshNotice':
    'Refreshing the page returns to this shared link — the #m=… fragment stays in the address bar.',
  'guest.brokenLinkTitle': 'Could not open shared museum link',
  'guest.dismiss': 'Dismiss',
  'guest.shareConfirmTitle': 'Open shared museum as guest?',
  'guest.shareConfirmBody':
    'You have a private museum open in this tab. Entering the shared link replaces that view (your saved copies stay on this device).',
  'guest.shareConfirmEnter': 'Enter as guest',
  'guest.shareConfirmCancel': 'Stay in my museum',

  // Share Dialog (PRODUCT §59, D-014, E2-03)
  'share.title': 'Share selected museum data',
  'share.subtitle':
    'Nothing private is selected by default. Choose only the rooms and statistics you want to include in the public link.',
  'share.close': 'Close share dialog',
  'share.roomsTitle': '1. Choose rooms',
  'share.roomRequired': 'Required entrance',
  'share.statsTitle': '2. Choose statistics to share',
  'share.noStatsAvailable':
    'No shareable catalog statistics are available in this museum yet.',
  'share.statAsOf': 'As of {date}',
  'share.statInputsTitle': 'Included formula inputs (unchecking excludes this statistic):',
  'share.seedLabel': 'Public layout seed',
  'share.seedRegenerate': 'New random seed',
  'share.seedHint':
    'Independent random seed (crypto.getRandomValues) separate from your private museum.',
  'share.previewTitle': '3. Exact link content preview',
  'share.previewSummary': '{rooms} rooms · {stats} statistics · public seed {seed}',
  'share.previewJsonToggle': 'View exact JSON payload',
  'share.d014Warning':
    'Anyone with the link can read the data inside it. The link is not encrypted.',
  'share.copyLink': 'Copy share link',
  'share.copied': 'Share link copied',
  'share.exportPublicFile': 'Download public share file',
  'share.urlReadyLabel': 'Generated share link (read-only)',
  'share.quotaFallbackExport': 'Export private .museum backup now',
} as const

export type TranslationKey = keyof typeof en
export type Dictionary = Record<TranslationKey, string>
