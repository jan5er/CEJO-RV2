import type { LngLat } from '@/api/types';

// Slovenščina ima ednino, dvojino, množino (3 in 4) in drugo množino: 1 naloga, 2 nalogi, 3 naloge, 5 nalog
const slovenianPlural = (n: number, one: string, two: string, few: string, many: string) => {
  const last = n % 100;
  if (last === 1) return one;
  if (last === 2) return two;
  if (last === 3 || last === 4) return few;
  return many;
};

export const gameText = {
  metadata: {
    title: 'Meridiani | Razišči Evropo',
    description: 'Razišči Evropo z interaktivnimi kvizi na zemljevidu.',
  },
  modes: {
    capitalCities: {
      name: 'Glavna mesta',
      description: 'Razišči glavna mesta Evrope.',
      icon: '🏙️',
    },
    countriesAndRegions: {
      name: 'Države in regije',
      description: 'Odkrij države in njihove regije.',
      icon: '🗺️',
    },
    guessCountry: {
      name: 'Ugotovi državo',
      description: 'Na zemljevidu je označena država. Čim hitreje vpiši njeno ime.',
      icon: '⏱️',
    },
    continents: {
      name: 'Kontinent',
      description: 'Izberi kontinent za igro',
      icon: '🗺️',
      label: 'Kontinent',
      list: [
        { game: "Africa", slo: "Afrika" },
        { game: "Asia", slo: "Azija" },
        { game: "Europe", slo: "Evropa" },
        { game: "North America", slo: "Severna Amerika" },
        { game: "South America", slo: "Južna Amerika" },
        { game: "Oceania", slo: "Oceanija" }
      ]
    },
    matura: {
      name: 'Matura',
      description: 'Vadi uradne naloge iz geografije s splošne mature. Izberi teme in regije.',
      icon: '🎓',
    },
    sandbox: {
      name: 'Prosti način',
      description: 'Brez vprašanj in točk. Prosto raziskuj zemljevid Sveta.',
      icon: '🧭',
    },
    startAction: 'Začni igrati',
    loadingAction: 'Nalaganje vprašanj…',
    actionArrow: '→',
  },
  leaderboard: {
    tabsLabel: 'Lestvice po načinu igre',
    loadingState: 'Nalaganje lestvice…',
    eyebrow: 'RAZREDNI IZZIV',
    title: 'Najboljši raziskovalci',
    subtitle: 'Vsak kviz te približa vrhu.',
    periodLabel: 'TEDENSKO',
    scoreNote: 'Z raziskovanjem zemljevida zbiraš točke',
    youLabel: 'TI',
    pointsLabel: 'točk',
    emptyState: 'Na lestvici še ni rezultatov. Bodi prvi, ki bo igral!',
    currentPlayerSummary: (rank: number) => `Trenutno si na ${rank}. mestu.`,
  },
  map: {
    loadingState: 'Nalaganje zemljevida…',
  },
  results: {
    heading: 'Konec igre',
    pointsLabel: (maximumPoints: number) => `od ${maximumPoints} točk`,
    resultMessage: (correctAnswers: number, totalQuestions: number, percentage: number) =>
      percentage === 100
        ? 'Odlično — pravilno si odgovoril na vsa vprašanja.'
        : `Pravilno si odgovoril na ${correctAnswers} od ${totalQuestions} vprašanj.`,
    correctLabel: 'Pravilno',
    partiallyCorrectLabel: 'Deloma',
    incorrectLabel: 'Napačno',
    reviewLabel: 'Pregled',
    answersHeading: 'Tvoji odgovori',
    questionLabel: (questionNumber: number) => `Vprašanje ${questionNumber}`,
    correctAnswerLabel: (answer: string) => `Odgovor: ${answer}`,
    pointsUnit: 'točk',
    replayLabel: 'Igraj znova',
  },
  playerName: 'Raziskovalec',
  playerPointsLabel: 'Točke',
  question: {
    label: (questionNumber: number, totalQuestions: number) => `Vprašanje ${questionNumber} od ${totalQuestions}`,
    selectedAnswerLabel: 'Izbrano:',
    checkingAnswerLabel: 'Preverjanje odgovora…',
    submitLabel: 'Oddaj odgovor',
    nextLabel: 'Naslednje vprašanje',
  },
  matura: {
    eyebrow: 'SPLOŠNA MATURA · GEOGRAFIJA',
    setupTitle: 'Vadi maturitetne naloge',
    setupDescription: (sessions: number) =>
      `Uradne naloge iz izpitnih pol ${sessions} izpitnih rokov. Izberi teme in regije ali pusti vse izbrano.`,
    topicsLabel: 'Teme',
    regionsLabel: 'Regije',
    countLabel: 'Število nalog',
    availableLabel: (available: number) =>
      available === 0 ? 'Za ta izbor ni nalog.' : `Na voljo: ${available} nalog`,
    start: 'Začni vadbo',
    loading: 'Nalaganje nalog…',
    exit: 'X',
    exitConfirmTitle: 'Zapustim maturo?',
    exitConfirmDescription: 'Trenutna vadba in zbrane točke bodo izgubljene.',
    exitConfirm: 'Da, zapusti',
    exitCancel: 'Ne, nadaljuj',
    save: {
      saving: 'Shranjujem rezultat…',
      saved: 'Rezultat je shranjen v tvoj napredek.',
      error: (error: string) => `Rezultata ni bilo mogoče shraniti. ${error}`,
      retry: 'Poskusi znova',
      guestHint: 'Prijavi se, da se rezultati shranjujejo in vidiš svoj napredek.',
      guestAction: 'Prijavi se in shrani ta rezultat',
    },
    map: {
      open: 'Zemljevid',
      close: 'Nazaj na nalogo',
      barLabel: 'Zemljevid je odprt. Povleci ga in približaj, nalogo imaš shranjeno.',
    },
    learn: {
      yourAnswer: 'Tvoj odgovor (neobvezno)',
      yourAnswerPlaceholder: 'Najprej poskusi odgovoriti sam, nato primerjaj z uradno rešitvijo.',
      yourAnswerShown: 'Tvoj odgovor',
      timer: (elapsed: string) => `Čas: ${elapsed}`,
      summaryTime: (total: string, average: string) => `Skupni čas ${total} · povprečno ${average} na nalogo`,
      taskTime: (time: string) => `Čas ${time}`,
      retryWrong: (n: number) => `Ponovi napačne naloge (${n})`,
      allCorrect: 'Vse naloge so pravilne. Odlično!',
      reviewHint: 'Odpri nalogo za ponovitev vprašanja, svojega odgovora in uradne rešitve.',
    },
    tally: (earned: number, max: number) => `Točke: ${earned} / ${max}`,
    selectAll: 'Izberi vse',
    clearAll: 'Počisti izbor',
    questionLabel: (current: number, total: number) => `Naloga ${current} od ${total}`,
    source: (season: string, year: number, pola: number, number: number) =>
      `${season} rok ${year} · pola ${pola} · naloga ${number}`,
    points: (points: number) => (points === 1 ? '1 točka' : points === 2 ? '2 točki' : `${points} točke`),
    showAnswer: 'Pokaži rešitev',
    officialAnswer: 'Uradna rešitev',
    gradeQuestion: 'Koliko točk bi dobil po navodilih za ocenjevanje?',
    gradePoints: (points: number, max: number) => `${points} od ${max}`,
    next: 'Naprej',
    finish: 'Zaključi vadbo',
    sourceCredit: 'Vir: Državni izpitni center (RIC), splošna matura, geografija.',
    summaryTitle: 'Vadba zaključena',
    summaryScore: (points: number, max: number) => `${points} od ${max} točk`,
    summaryPercent: (percent: number) => `To je ${percent} %.`,
    again: 'Nova serija',
    reviewHeading: 'Pregled nalog',
    errors: {
      categories: (error: string) => `Kategorij ni bilo mogoče naložiti. ${error}`,
      questions: (error: string) => `Nalog ni bilo mogoče naložiti. ${error}`,
    },
  },
  countryGuess: {
    label: (questionNumber: number, totalQuestions: number) => `Država ${questionNumber} od ${totalQuestions}`,
    prompt: 'Katera država je označena?',
    inputLabel: 'Ime označene države',
    placeholder: 'Vpiši ime države',
    skipLabel: 'Naprej',
    wrongAnswer: 'To ni prava država. Poskusi znova ali pojdi naprej.',
    previousCorrect: (country: string) => `Pravilno: ${country}`,
    previousSkipped: (country: string) => `Prejšnji odgovor: ${country}`,
    skippedAnswer: 'Brez odgovora',
    submittedAnswer: (answer: string) => `Tvoj odgovor: ${answer}`,
    hitsLabel: 'Zadetki',
    timeLabel: 'Čas',
    results: {
      pointsLabel: (totalQuestions: number) => `od ${totalQuestions} zadetkov`,
      resultMessage: (correctAnswers: number, totalQuestions: number, percentage: number) =>
        percentage === 100
          ? 'Odlično — prepoznal si vse države.'
          : `Prepoznal si ${correctAnswers} od ${totalQuestions} držav.`,
      pointsUnit: 'od 1',
    },
  },
  explore: {
    countryEyebrow: 'Država',
    cityEyebrow: (country: string, capital: boolean) => (capital ? `Glavno mesto · ${country}` : country),
    closeLabel: 'Zapri podatke',
    loadingState: 'Nalaganje podatkov…',
    stationsLabel: 'Mesta s klimatogramom',
    noData: 'Za to območje še ni podatkov.',
    showCountry: 'Pokaži podatke o državi',
    indicators: {
      population: 'Prebivalci',
      gdp_per_capita: 'BDP na prebivalca',
      area: 'Površina',
      population_density: 'Gostota poselitve',
    },
    yearNote: (year: number) => `leto ${year}`,
    elevationLabel: 'Nadmorska višina',
    coordinatesLabel: 'Koordinate',
    climate: {
      months: ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'avg', 'sep', 'okt', 'nov', 'dec'],
      temperature: 'Temperatura',
      precipitation: 'Padavine',
      annualSummary: (meanTemperature: string, totalPrecipitation: string) =>
        `${meanTemperature} · ${totalPrecipitation} letno`,
    },
    climateTitle: (city: string) => `Klimatogram · ${city}`,
    countrySource: 'Vir: Svetovna banka (CC BY 4.0)',
    thematicTitle: 'Tematska karta',
    thematicNone: 'Brez',
    thematicNoData: 'Ni podatkov',
    thematicNote: 'Vir: Svetovna banka (CC BY 4.0), zadnje leto s podatki za vsako državo',
    climateSource: (start: number, end: number) => `Povprečja ${start}–${end}, vir: ERA5 prek Open-Meteo (CC BY 4.0)`,
  },
  errors: {
    unknown: 'Prišlo je do napake. Poskusi znova.',
    mapApiFallback: (error: string) =>
      `Podatkov zemljevida ni bilo mogoče naložiti iz API-ja. Uporabljen bo priloženi zemljevid. ${error}`,
    leaderboardUnavailable: (error: string) => `Lestvica trenutno ni na voljo. ${error}`,
    noQuestions: 'Za ta način igre še ni na voljo vprašanj.',
    loadQuestions: (error: string) => `Vprašanj ni bilo mogoče naložiti. ${error}`,
    checkAnswer: (error: string) => `Odgovora ni bilo mogoče preveriti. ${error}`,
    updateGame: (error: string) => `Igre ni bilo mogoče posodobiti. ${error}`,
    loadStations: (error: string) => `Mest s klimatogrami ni bilo mogoče naložiti. ${error}`,
    loadIndicator: (error: string) => `Podatkov za tematsko karto ni bilo mogoče naložiti. ${error}`,
    loadPlace: (error: string) => `Podatkov ni bilo mogoče naložiti. ${error}`,
  },
  feedback: {
    correct: 'Pravilno!',
    partiallyCorrect: 'Skoraj — odgovor je delno pravilen.',
    correctLocation: (coordinates: string) => `Pravilna lokacija je ${coordinates}.`,
  },
  instructions: {
    backLabel: 'Nazaj',
    eyebrow: 'KAKO IGRATI',
    title: 'Razišči Evropo, vprašanje za vprašanjem.',
    description: 'Izberi izziv, poišči odgovor na zemljevidu in ga oddaj za točke.',
    steps: [
      {
        title: 'Izberi izziv.',
        description: 'Za začetek izberi način igre.',
      },
      {
        title: 'Poišči odgovor.',
        description: 'Preberi vprašanje in namig, nato na zemljevidu izberi kraj.',
      },
      {
        title: 'Oddaj odgovor in zbiraj točke.',
        description: 'Za pravilne odgovore na vprašanja v izbranem načinu igre osvoji točke.',
      },
    ],
  },
  controls: {
    pause: 'Začasno ustavi igro',
    stop: 'Končaj igro',
    exitSandbox: 'Zapusti prosti način',
    back: 'Nazaj',
    pausedEyebrow: 'IGRA JE ZAČASNO USTAVLJENA',
    readyEyebrow: 'SI PRIPRAVLJEN NA RAZISKOVANJE?',
    pausedTitle: 'Igra je začasno ustavljena',
    chooseModeTitle: 'Izberi način igre',
    pausedDescription: 'Nadaljuj trenutno igro ali začni novo.',
    chooseModeDescription: 'Izberi izziv in začni raziskovati Evropo.',
    resume: 'Nadaljuj igro',
    newGame: 'Začni novo igro',
  },
  profile: {
    eyebrow: 'MOJ PROFIL',
    ariaLabel: (name: string) => `Odpri profil: ${name}`,
    maturaHeading: 'Matura · geografija',
    loading: 'Nalaganje napredka…',
    empty: 'Še nimaš shranjenih vadb. Reši eno serijo mature do konca in prikazal se bo tvoj napredek.',
    totals: (sessions: number, earned: number, possible: number, percent: number) =>
      `${sessions} ${slovenianPlural(sessions, 'vadba', 'vadbi', 'vadbe', 'vadb')} · ${earned} od ${possible} točk (${percent} %)`,
    time: (total: string, average: string) => `Skupni čas ${total} · povprečno ${average} na nalogo`,
    weakest: 'Uspešnost po temah',
    regions: 'Uspešnost po regijah',
    recent: 'Zadnje vadbe',
    tasks: (n: number) => `${n} ${slovenianPlural(n, 'naloga', 'nalogi', 'naloge', 'nalog')}`,
    avgPerTask: (time: string) => `${time} na nalogo`,
    error: (error: string) => `Napredka ni bilo mogoče naložiti. ${error}`,
  },
  auth: {
    eyebrow: 'MERIDIANI',
    openLabel: 'Prijava',
    logoutLabel: 'Odjava',
    closeLabel: 'Zapri',
    emailLabel: 'E-pošta',
    usernameLabel: 'Uporabniško ime',
    passwordLabel: 'Geslo',
    passwordHint: 'Vsaj 8 znakov',
    showPassword: 'Pokaži geslo',
    hidePassword: 'Skrij geslo',
    login: {
      title: 'Prijava',
      description: 'Vpiši e-pošto in geslo.',
      submit: 'Prijavi se',
      switchQuestion: 'Še nimaš računa?',
      switchAction: 'Ustvari ga',
    },
    register: {
      title: 'Nov račun',
      description: 'Igraj pod svojim uporabniškim imenom.',
      submit: 'Ustvari račun',
      switchQuestion: 'Že imaš račun?',
      switchAction: 'Prijavi se',
    },
    errors: {
      email: 'Vpiši veljaven e-poštni naslov.',
      username: 'Uporabniško ime ima od 3 do 50 znakov: črke, številke, pike, vezaje in podčrtaje.',
      passwordRequired: 'Vpiši geslo.',
      passwordLength: 'Geslo mora imeti od 8 do 128 znakov.',
      unavailable: 'Strežnik trenutno ni dosegljiv. Poskusi znova.',
    },
  },
  footer: {
    name: 'Meridiani',
    description: 'Šolski projekt',
  },
} as const;

export const formatTime = (milliseconds: number) => {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${Math.floor(totalSeconds / 60)}:${seconds}`;
};

// Trajanje v sekundah: m:ss, od ene ure naprej h:mm:ss
export const formatDuration = (totalSeconds: number) => {
  const s = Math.max(0, Math.round(totalSeconds));
  const hours = Math.floor(s / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  const seconds = String(s % 60).padStart(2, '0');
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, '0')}:${seconds}` : `${minutes}:${seconds}`;
};

export const formatCoordinates = ({ lng, lat }: LngLat) => `${lat.toFixed(2)}, ${lng.toFixed(2)}`;

export const formatPlaceName = (city: string | undefined, country: string | undefined, coordinates: LngLat) =>
  city && country ? `${city}, ${country}` : (country ?? formatCoordinates(coordinates));
