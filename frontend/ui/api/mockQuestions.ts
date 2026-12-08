import { QuestionType } from "./types";
import type {
  CheckQuestionAnswer,
  LeaderboardEntry,
  LngLat,
  Question,
  QuestionAnswerFeedback,
} from "./types";
import {
  isInsideCountry,
  nearestCountryBoundaryDistance,
} from "./countryShapes";
import { GameContinents } from "@/app/useGame";

type MockQuestion = Question & {
  type: QuestionType;
  correctAnswer: LngLat;
  country?: string;
};

const MOCK_EUROPE_QUESTIONS: readonly MockQuestion[] = [
  {
    id: 101,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Francije?",
    hint: "Išči na severu Francije, v bližini reke Sene.",
    fact: "V Parizu se nahajata Eifflov stolp in muzej Louvre.",
    locationName: "Pariz",
    country: "France",
    correctAnswer: { lng: 2.3522, lat: 48.8566 },
  },
  {
    id: 102,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Madžarske?",
    hint: "Išči ob reki Donavi v osrednji Evropi.",
    fact: "Budim in Pešta sta se leta 1873 združila v eno mesto.",
    locationName: "Budimpešta",
    country: "Hungary",
    correctAnswer: { lng: 19.0402, lat: 47.4979 },
  },
  {
    id: 103,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Slovenije?",
    hint: "Išči med Alpami in Jadranskim morjem.",
    fact: "Ljubljanski zmaj je eden najbolj prepoznavnih simbolov mesta.",
    locationName: "Ljubljana",
    country: "Slovenia",
    correctAnswer: { lng: 14.5058, lat: 46.0569 },
  },
  {
    id: 201,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Portugalske.",
    hint: "Poišči državo na zahodnem robu Iberskega polotoka.",
    fact: "Portugalska je najzahodnejša država celinske Evrope.",
    locationName: "Portugalska",
    country: "Portugal",
    correctAnswer: { lng: -8.2245, lat: 39.3999 },
  },
  {
    id: 202,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Francije.",
    hint: "Poišči državo zahodno od Nemčije in severno od Španije.",
    fact: "Celinsko Francijo zaradi njene oblike pogosto imenujejo šesterokotnik.",
    locationName: "Francija",
    country: "France",
    correctAnswer: { lng: 2.2137, lat: 46.2276 },
  },
  {
    id: 203,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Hrvaške.",
    hint: "Poišči državo ob Jadranskem morju, vzhodno od Italije.",
    fact: "Hrvaška ima ob jadranski obali več kot tisoč otokov.",
    locationName: "Hrvaška",
    country: "Croatia",
    correctAnswer: { lng: 16.0, lat: 45.1 },
  },
];

const MOCK_ASIA_QUESTIONS: readonly MockQuestion[] = [
  // ASIAN CITIES
  {
    id: 301,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Japonske?",
    hint: "Išči na vzhodni obali otoka Honšu.",
    fact: "Tokio je eno največjih metropolitanskih območij na svetu.",
    locationName: "Tokio",
    country: "Japan",
    correctAnswer: { lng: 139.6917, lat: 35.6895 },
  },
  {
    id: 302,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Kitajske?",
    hint: "Išči na severovzhodu Kitajske.",
    fact: "Peking je dom znamenitega Prepovedanega mesta.",
    locationName: "Peking",
    country: "China",
    correctAnswer: { lng: 116.4074, lat: 39.9042 },
  },
  {
    id: 303,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Južne Koreje?",
    hint: "Išči na severozahodu države, ob reki Han.",
    fact: "Seul je znan po sodobnih nebotičnikih in zgodovinskih palačah.",
    locationName: "Seul",
    country: "South Korea",
    correctAnswer: { lng: 126.9780, lat: 37.5665 },
  },
  {
    id: 304,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Tajske?",
    hint: "Išči v osrednjem delu države, ob reki Čao Praja.",
    fact: "Uradno ime Bangkoka je eno najdaljših imen mest na svetu.",
    locationName: "Bangkok",
    country: "Thailand",
    correctAnswer: { lng: 100.5018, lat: 13.7563 },
  },
  {
    id: 305,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Indije?",
    hint: "Išči na severu Indije, blizu reke Jamune.",
    fact: "New Delhi je del širšega urbanega območja Delhija.",
    locationName: "New Delhi",
    country: "India",
    correctAnswer: { lng: 77.2090, lat: 28.6139 },
  },
  {
    id: 306,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Vietnama?",
    hint: "Išči na severu države, ob Rdeči reki.",
    fact: "Hanoj je znan po stari četrti in številnih jezerih.",
    locationName: "Hanoj",
    country: "Vietnam",
    correctAnswer: { lng: 105.8342, lat: 21.0278 },
  },
  {
    id: 307,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Indonezije?",
    hint: "Išči na severozahodni obali otoka Java.",
    fact: "Džakarta je pomembno gospodarsko in kulturno središče Indonezije.",
    locationName: "Džakarta",
    country: "Indonesia",
    correctAnswer: { lng: 106.8456, lat: -6.2088 },
  },
  {
    id: 308,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Nepala?",
    hint: "Išči v dolini med Himalajo.",
    fact: "Katmandu je znan po številnih templjih in zgodovinskih trgih.",
    locationName: "Katmandu",
    country: "Nepal",
    correctAnswer: { lng: 85.3240, lat: 27.7172 },
  },
  {
    id: 309,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Filipinov?",
    hint: "Išči na otoku Luzon, ob Manilskem zalivu.",
    fact: "Manila je eno najgosteje poseljenih mest na svetu.",
    locationName: "Manila",
    country: "Philippines",
    correctAnswer: { lng: 120.9842, lat: 14.5995 },
  },
  {
    id: 310,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Savdske Arabije?",
    hint: "Išči v osrednjem delu Arabskega polotoka.",
    fact: "Rijad je pomembno politično in gospodarsko središče države.",
    locationName: "Rijad",
    country: "Saudi Arabia",
    correctAnswer: { lng: 46.6753, lat: 24.7136 },
  },

  // ASIAN COUNTRIES
  {
    id: 401,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Japonske.",
    hint: "Poišči otoško državo vzhodno od Korejskega polotoka.",
    fact: "Japonsko sestavlja več kot 14.000 otokov.",
    locationName: "Japonska",
    country: "Japan",
    correctAnswer: { lng: 138.2529, lat: 36.2048 },
  },
  {
    id: 402,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Kitajske.",
    hint: "Poišči veliko državo v vzhodni Aziji.",
    fact: "Kitajsko prečka več časovnih pasov, vendar uradno uporablja enega.",
    locationName: "Kitajska",
    country: "China",
    correctAnswer: { lng: 104.1954, lat: 35.8617 },
  },
  {
    id: 403,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Indije.",
    hint: "Poišči veliko državo južno od Himalaje.",
    fact: "Indija je dom enega od sedmih čudes sveta, Tadž Mahala.",
    locationName: "Indija",
    country: "India",
    correctAnswer: { lng: 78.9629, lat: 20.5937 },
  },
  {
    id: 404,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Tajske.",
    hint: "Poišči državo v jugovzhodni Aziji, med Mjanmarom in Kambodžo.",
    fact: "Tajska je edina država jugovzhodne Azije, ki ni bila kolonizirana s strani evropske sile.",
    locationName: "Tajska",
    country: "Thailand",
    correctAnswer: { lng: 101.0, lat: 15.0 },
  },
  {
    id: 405,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Vietnama.",
    hint: "Poišči dolgo in ozko državo ob Južnokitajskem morju.",
    fact: "Vietnam ima značilno obliko črke S.",
    locationName: "Vietnam",
    country: "Vietnam",
    correctAnswer: { lng: 108.2772, lat: 14.0583 },
  },
  {
    id: 406,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Mongolije.",
    hint: "Poišči državo med Rusijo in Kitajsko.",
    fact: "Mongolija je ena najredkeje poseljenih držav na svetu.",
    locationName: "Mongolija",
    country: "Mongolia",
    correctAnswer: { lng: 103.8467, lat: 46.8625 },
  },
  {
    id: 407,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Nepala.",
    hint: "Poišči majhno gorato državo med Indijo in Kitajsko.",
    fact: "V Nepalu se nahaja Mount Everest, najvišja gora na svetu.",
    locationName: "Nepal",
    country: "Nepal",
    correctAnswer: { lng: 84.1240, lat: 28.3949 },
  },
  {
    id: 408,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Južne Koreje.",
    hint: "Poišči državo na južnem delu Korejskega polotoka.",
    fact: "Južna Koreja je znana po K-popu in tehnološki industriji.",
    locationName: "Južna Koreja",
    country: "South Korea",
    correctAnswer: { lng: 127.7669, lat: 35.9078 },
  },
  {
    id: 409,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Saudove Arabije.",
    hint: "Poišči veliko državo na Arabskem polotoku.",
    fact: "Večino ozemlja Saudove Arabije pokriva puščava.",
    locationName: "Saudova Arabija",
    country: "Saudi Arabia",
    correctAnswer: { lng: 45.0792, lat: 23.8859 },
  },
  {
    id: 410,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Šrilanke.",
    hint: "Poišči otoško državo južno od Indije.",
    fact: "Šrilanka je znana po pridelavi čaja in bogati biotski raznovrstnosti.",
    locationName: "Šrilanka",
    country: "Sri Lanka",
    correctAnswer: { lng: 80.7718, lat: 7.8731 },
  },
];

const MOCK_AFRICA_QUESTIONS: readonly MockQuestion[] = [
  // AFRICAN CITIES
  {
    id: 501,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Egipta?",
    hint: "Išči ob reki Nil na severovzhodu Afrike.",
    fact: "Kairo leži blizu znamenitih piramid v Gizi.",
    locationName: "Kairo",
    country: "Egypt",
    correctAnswer: { lng: 31.2357, lat: 30.0444 },
  },
  {
    id: 502,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Kenije?",
    hint: "Išči v vzhodni Afriki, nedaleč od ekvatorja.",
    fact: "Nairobi je znan po narodnem parku, ki se nahaja tik ob mestu.",
    locationName: "Nairobi",
    country: "Kenya",
    correctAnswer: { lng: 36.8219, lat: -1.2921 },
  },
  {
    id: 503,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Nigerije?",
    hint: "Išči v osrednjem delu Nigerije, v zahodni Afriki.",
    fact: "Abudža je postala glavno mesto Nigerije leta 1991.",
    locationName: "Abudža",
    country: "Nigeria",
    correctAnswer: { lng: 7.4951, lat: 9.0579 },
  },
  {
    id: 504,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Etiopije?",
    hint: "Išči v visokogorju vzhodne Afrike.",
    fact: "Adis Abeba je pomembno diplomatsko središče Afrike in sedež Afriške unije.",
    locationName: "Adis Abeba",
    country: "Ethiopia",
    correctAnswer: { lng: 38.7578, lat: 8.9806 },
  },
  {
    id: 505,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Maroka?",
    hint: "Išči na severozahodu Afrike, ob atlantski obali.",
    fact: "Rabat je znan po zgodovinski Kasbi Udayas in kraljevi palači.",
    locationName: "Rabat",
    country: "Morocco",
    correctAnswer: { lng: -6.8498, lat: 34.0209 },
  },

  // AFRICAN COUNTRIES
  {
    id: 601,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Južnoafriške republike.",
    hint: "Poišči državo na skrajnem jugu afriške celine.",
    fact: "Južnoafriška republika ima tri glavna mesta z različnimi državnimi funkcijami.",
    locationName: "Južnoafriška republika",
    country: "South Africa",
    correctAnswer: { lng: 24.0, lat: -29.0 },
  },
  {
    id: 602,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Madagaskarja.",
    hint: "Poišči veliko otoško državo vzhodno od Mozambika.",
    fact: "Madagaskar je znan po lemurjih, ki v naravi živijo samo na tem otoku.",
    locationName: "Madagaskar",
    country: "Madagascar",
    correctAnswer: { lng: 46.8691, lat: -19.0 },
  },
  {
    id: 603,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Alžirije.",
    hint: "Poišči največjo državo Afrike, južno od Sredozemskega morja.",
    fact: "Velik del Alžirije pokriva puščava Sahara.",
    locationName: "Alžirija",
    country: "Algeria",
    correctAnswer: { lng: 2.5, lat: 28.0 },
  },
  {
    id: 604,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Tanzanije.",
    hint: "Poišči državo v vzhodni Afriki, južno od Kenije.",
    fact: "V Tanzaniji se nahaja Kilimandžaro, najvišja gora Afrike.",
    locationName: "Tanzanija",
    country: "Tanzania",
    correctAnswer: { lng: 35.0, lat: -6.0 },
  },
  {
    id: 605,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Gane.",
    hint: "Poišči državo ob Gvinejskem zalivu v zahodni Afriki.",
    fact: "Gana je bila leta 1957 prva podsaharska afriška država, ki je dosegla neodvisnost od kolonialne oblasti.",
    locationName: "Gana",
    country: "Ghana",
    correctAnswer: { lng: -1.0, lat: 7.5 },
  },
];

const MOCK_NORTH_AMERICA_QUESTIONS: readonly MockQuestion[] = [
  // NORTH AMERICAN CITIES
  {
    id: 701,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Združenih držav Amerike?",
    hint: "Išči na vzhodni obali ZDA, ob reki Potomac.",
    fact: "Washington, D. C. ni del nobene zvezne države.",
    locationName: "Washington, D. C.",
    country: "United States of America",
    correctAnswer: { lng: -77.0369, lat: 38.9072 },
  },
  {
    id: 702,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Kanade?",
    hint: "Išči na jugovzhodu Kanade, ob reki Ottawa.",
    fact: "Ottawa leži v provinci Ontario, blizu meje s Quebecom.",
    locationName: "Ottawa",
    country: "Canada",
    correctAnswer: { lng: -75.6972, lat: 45.4215 },
  },
  {
    id: 703,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Mehike?",
    hint: "Išči v osrednjem delu države, v visoki dolini.",
    fact: "Ciudad de México leži na območju nekdanjega azteškega mesta Tenochtitlán.",
    locationName: "Ciudad de México",
    country: "Mexico",
    correctAnswer: { lng: -99.1332, lat: 19.4326 },
  },
  {
    id: 704,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Kube?",
    hint: "Išči na severozahodni obali otoka v Karibskem morju.",
    fact: "Stara Havana je zaradi svoje zgodovinske arhitekture na Unescovem seznamu svetovne dediščine.",
    locationName: "Havana",
    country: "Cuba",
    correctAnswer: { lng: -82.3666, lat: 23.1136 },
  },
  {
    id: 705,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Kostarike?",
    hint: "Išči v osrednjem delu države, med Nikaragvo in Panamo.",
    fact: "San José leži v osrednji dolini Kostarike.",
    locationName: "San José",
    country: "Costa Rica",
    correctAnswer: { lng: -84.0907, lat: 9.9281 },
  },

  // NORTH AMERICAN COUNTRIES
  {
    id: 801,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Združenih držav Amerike.",
    hint: "Poišči veliko državo med Kanado in Mehiko.",
    fact: "ZDA sestavlja 50 zveznih držav.",
    locationName: "Združene države Amerike",
    country: "United States of America",
    correctAnswer: { lng: -98.5795, lat: 39.8283 },
  },
  {
    id: 802,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Kanade.",
    hint: "Poišči veliko državo severno od Združenih držav Amerike.",
    fact: "Kanada ima najdaljšo obalo med vsemi državami na svetu.",
    locationName: "Kanada",
    country: "Canada",
    correctAnswer: { lng: -106.3468, lat: 56.1304 },
  },
  {
    id: 803,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Mehike.",
    hint: "Poišči državo južno od ZDA, med Tihim oceanom in Mehiškim zalivom.",
    fact: "Mehika je dom starodavnih civilizacij Majev in Aztekov.",
    locationName: "Mehika",
    country: "Mexico",
    correctAnswer: { lng: -102.5528, lat: 23.6345 },
  },
  {
    id: 804,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Kube.",
    hint: "Poišči dolg otok južno od Floride v Karibskem morju.",
    fact: "Kuba je največji otok v Karibskem otočju.",
    locationName: "Kuba",
    country: "Cuba",
    correctAnswer: { lng: -79.5, lat: 21.5 },
  },
  {
    id: 805,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Paname.",
    hint: "Poišči ozko državo, ki povezuje Srednjo in Južno Ameriko.",
    fact: "Panamski prekop povezuje Atlantski in Tihi ocean.",
    locationName: "Panama",
    country: "Panama",
    correctAnswer: { lng: -80.0, lat: 8.5 },
  },
];

const MOCK_SOUTH_AMERICA_QUESTIONS: readonly MockQuestion[] = [
  // SOUTH AMERICAN CITIES
  {
    id: 901,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Brazilije?",
    hint: "Išči v notranjosti Brazilije, na osrednji planoti.",
    fact: "Brasília je bila zgrajena kot načrtovano glavno mesto in slovesno odprta leta 1960.",
    locationName: "Brasília",
    country: "Brazil",
    correctAnswer: { lng: -47.8825, lat: -15.7942 },
  },
  {
    id: 902,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Argentine?",
    hint: "Išči na vzhodni obali države, ob ustju reke Río de la Plata.",
    fact: "Buenos Aires je znan kot eno najpomembnejših svetovnih središč tanga.",
    locationName: "Buenos Aires",
    country: "Argentina",
    correctAnswer: { lng: -58.3816, lat: -34.6037 },
  },
  {
    id: 903,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Peruja?",
    hint: "Išči na zahodni obali Južne Amerike, ob Tihem oceanu.",
    fact: "Lima je bila ustanovljena leta 1535 in je znana po bogati kolonialni arhitekturi.",
    locationName: "Lima",
    country: "Peru",
    correctAnswer: { lng: -77.0428, lat: -12.0464 },
  },
  {
    id: 904,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Čila?",
    hint: "Išči v osrednji dolini, vzhodno od obale Tihega oceana.",
    fact: "Santiago leži ob vznožju Andov.",
    locationName: "Santiago",
    country: "Chile",
    correctAnswer: { lng: -70.6693, lat: -33.4489 },
  },
  {
    id: 905,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Kolumbije?",
    hint: "Išči visoko v Andih na severozahodu Južne Amerike.",
    fact: "Bogota leži na nadmorski višini približno 2.640 metrov.",
    locationName: "Bogota",
    country: "Colombia",
    correctAnswer: { lng: -74.0721, lat: 4.7110 },
  },

  // SOUTH AMERICAN COUNTRIES
  {
    id: 1001,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Brazilije.",
    hint: "Poišči največjo državo Južne Amerike, ki meji na Atlantski ocean.",
    fact: "Skozi Brazilijo teče večji del reke Amazonke.",
    locationName: "Brazilija",
    country: "Brazil",
    correctAnswer: { lng: -52.0, lat: -10.0 },
  },
  {
    id: 1002,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Argentine.",
    hint: "Poišči državo vzhodno od Čila in južno od Bolivije.",
    fact: "Argentina je znana po prostranih ravnicah, imenovanih Pampas.",
    locationName: "Argentina",
    country: "Argentina",
    correctAnswer: { lng: -64.0, lat: -38.0 },
  },
  {
    id: 1003,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Peruja.",
    hint: "Poišči državo ob Tihem oceanu, severno od Čila.",
    fact: "V Peruju se nahaja starodavno inkovsko mesto Machu Picchu.",
    locationName: "Peru",
    country: "Peru",
    correctAnswer: { lng: -75.0, lat: -9.0 },
  },
  {
    id: 1004,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Kolumbije.",
    hint: "Poišči državo na severozahodu Južne Amerike, ob Karibskem morju.",
    fact: "Kolumbija je ena vodilnih svetovnih proizvajalk kave.",
    locationName: "Kolumbija",
    country: "Colombia",
    correctAnswer: { lng: -73.0, lat: 4.0 },
  },
  {
    id: 1005,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Bolivije.",
    hint: "Poišči celinsko državo v osrednjem delu Južne Amerike.",
    fact: "Bolivija ima dve glavni mesti: Sucre je ustavno, La Paz pa sedež vlade.",
    locationName: "Bolivija",
    country: "Bolivia",
    correctAnswer: { lng: -64.0, lat: -17.0 },
  },
];

const MOCK_OCEANIA_QUESTIONS: readonly MockQuestion[] = [
  // OCEANIA CITIES
  {
    id: 1101,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Avstralije?",
    hint: "Išči na jugovzhodu Avstralije, med Sydneyjem in Melbournom.",
    fact: "Canberra je bila izbrana za glavno mesto kot kompromis med Sydneyjem in Melbournom.",
    locationName: "Canberra",
    country: "Australia",
    correctAnswer: { lng: 149.1300, lat: -35.2809 },
  },
  {
    id: 1102,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Nove Zelandije?",
    hint: "Išči na južnem delu Severnega otoka, ob Cookovem prelivu.",
    fact: "Wellington je eno najjužnejših glavnih mest na svetu.",
    locationName: "Wellington",
    country: "New Zealand",
    correctAnswer: { lng: 174.7762, lat: -41.2865 },
  },
  {
    id: 1103,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Papue Nove Gvineje?",
    hint: "Išči na jugovzhodni obali otoka Nova Gvineja.",
    fact: "Port Moresby leži ob Papuanskem zalivu.",
    locationName: "Port Moresby",
    country: "Papua New Guinea",
    correctAnswer: { lng: 147.1803, lat: -9.4438 },
  },
  {
    id: 1104,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Fidžija?",
    hint: "Išči na jugovzhodni obali največjega otoka Fidžija.",
    fact: "Suva je pomembno pristanišče in gospodarsko središče južnega Pacifika.",
    locationName: "Suva",
    country: "Fiji",
    correctAnswer: { lng: 178.4501, lat: -18.1248 },
  },
  {
    id: 1105,
    type: QuestionType.CITIES,
    prompt: "Katero mesto je glavno mesto Samoe?",
    hint: "Išči na severni obali otoka Upolu v južnem Pacifiku.",
    fact: "Apia je glavno pristanišče in največje mesto Samoe.",
    locationName: "Apia",
    country: "Samoa",
    correctAnswer: { lng: -171.7514, lat: -13.8333 },
  },

  // OCEANIA COUNTRIES
  {
    id: 1201,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Avstralije.",
    hint: "Poišči največjo državo Oceanije, ki zavzema celotno celino.",
    fact: "Avstralija je najmanjša celina in hkrati šesta največja država na svetu.",
    locationName: "Avstralija",
    country: "Australia",
    correctAnswer: { lng: 134.0, lat: -25.0 },
  },
  {
    id: 1202,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Nove Zelandije.",
    hint: "Poišči otoško državo jugovzhodno od Avstralije.",
    fact: "Novo Zelandijo sestavljata predvsem Severni in Južni otok.",
    locationName: "Nova Zelandija",
    country: "New Zealand",
    correctAnswer: { lng: 172.0, lat: -43.5 },
  },
  {
    id: 1203,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Papue Nove Gvineje.",
    hint: "Poišči državo severno od Avstralije, na vzhodnem delu otoka Nova Gvineja.",
    fact: "Papua Nova Gvineja je ena jezikovno najbolj raznolikih držav na svetu.",
    locationName: "Papua Nova Gvineja",
    country: "Papua New Guinea",
    correctAnswer: { lng: 145.0, lat: -6.0 },
  },
  {
    id: 1204,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Fidžija.",
    hint: "Poišči otoško državo v južnem Pacifiku, vzhodno od Vanuatuja.",
    fact: "Fidži sestavlja več kot 300 otokov.",
    locationName: "Fidži",
    country: "Fiji",
    correctAnswer: { lng: 178.0, lat: -17.8 },
  },
  {
    id: 1205,
    type: QuestionType.COUNTRIES,
    prompt: "Izberi točko znotraj Samoe.",
    hint: "Poišči otoško državo v južnem Pacifiku, severovzhodno od Fidžija.",
    fact: "Samoa leži blizu mednarodne datumske meje.",
    locationName: "Samoa",
    country: "Samoa",
    correctAnswer: { lng: -172.0, lat: -13.8 },
  },
];

const MOCK_ALL_QUESTIONS: readonly MockQuestion[] = [
  ...MOCK_AFRICA_QUESTIONS,
  ...MOCK_ASIA_QUESTIONS,
  ...MOCK_EUROPE_QUESTIONS,
  ...MOCK_NORTH_AMERICA_QUESTIONS,
  ...MOCK_SOUTH_AMERICA_QUESTIONS,
  ...MOCK_OCEANIA_QUESTIONS
];

const MOCK_LEADERBOARDS: Record<number, LeaderboardEntry[]> = {
  1: [
    { name: "Atlas", score: 80, rank: 1 },
    { name: "Compass", score: 60, rank: 2 },
    { name: "Globetrotter", score: 40, rank: 3 },
  ],
  2: [
    { name: "Compass", score: 90, rank: 1 },
    { name: "Atlas", score: 70, rank: 2 },
    { name: "Wayfinder", score: 50, rank: 3 },
  ],
};

const distanceInKilometers = (first: LngLat, second: LngLat) => {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const latitudeDifference = radians(second.lat - first.lat);
  const longitudeDifference = radians(second.lng - first.lng);
  const haversine =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(radians(first.lat)) *
    Math.cos(radians(second.lat)) *
    Math.sin(longitudeDifference / 2) ** 2;

  return 6371 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
};

//TODO: Razširi da še je v backendu
export const getMockQuestionsForType = async (
  type: QuestionType,
  continent: GameContinents
): Promise<Question[]> => {
  let questions: readonly MockQuestion[] = [];

  switch (continent) {
    case "Africa":
      questions = MOCK_AFRICA_QUESTIONS;
      break;
    case "Asia":
      questions = MOCK_ASIA_QUESTIONS;
      break;
    case "Europe":
      questions = MOCK_EUROPE_QUESTIONS;
      break;
    case "North America":
      questions = MOCK_NORTH_AMERICA_QUESTIONS;
      break;
    case "South America":
      questions = MOCK_SOUTH_AMERICA_QUESTIONS;
      break;
    case "Oceania":
      questions = MOCK_OCEANIA_QUESTIONS;
      break;
  }

  return questions.filter((question) => question.type === type).map(
    ({ id, prompt, hint, fact, locationName }) => ({
      id,
      prompt,
      hint,
      fact,
      locationName,
    }),
  );

}

const MAX_POINTS = 1000;

const pointsForDistance = (distanceKm: number): number =>
  distanceKm <= 25
    ? MAX_POINTS
    : Math.round(MAX_POINTS * Math.exp(-(distanceKm - 25) / 600));

const correctnessForDistance = (
  distanceKm: number,
): "yes" | "partially" | "no" =>
  distanceKm <= 50
    ? "yes"
    : distanceKm <= 250
      ? "partially"
      : "no";

export const checkMockQuestionAnswer = async ({
  questionId,
  answer,
  continent
}: CheckQuestionAnswer): Promise<QuestionAnswerFeedback> => {
  const question = MOCK_ALL_QUESTIONS.find(({ id }) => id === questionId);

  if (!question) {
    throw new RangeError(`Testno vprašanje ${questionId} ne obstaja.`);
  }

  if (question.type === QuestionType.COUNTRIES && question.country) {
    if (isInsideCountry(answer, question.country, continent)) {
      return {
        correctAnswer: question.correctAnswer,
        distanceKm: 0,
        correctness: "yes",
        points: MAX_POINTS,
      };
    }

    const distanceKm = nearestCountryBoundaryDistance(
      answer,
      question.country,
      continent
    );

    return {
      correctAnswer: question.correctAnswer,
      distanceKm,
      correctness: correctnessForDistance(distanceKm),
      points: pointsForDistance(distanceKm),
    };
  }

  const distanceKm = distanceInKilometers(
    answer,
    question.correctAnswer,
  );

  return {
    correctAnswer: question.correctAnswer,
    distanceKm,
    correctness: correctnessForDistance(distanceKm),
    points: pointsForDistance(distanceKm),
  };
};

export const getMockLeaderboard = async (
  gameModeId: number,
): Promise<LeaderboardEntry[]> => {
  const leaderboard = MOCK_LEADERBOARDS[gameModeId];

  if (!leaderboard) {
    throw new RangeError(
      `Testna lestvica za način igre ${gameModeId} ne obstaja.`,
    );
  }

  return leaderboard.map((entry) => ({ ...entry }));
};