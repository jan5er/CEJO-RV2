import type { GameContinent } from "../gameContinents.js";
import { seedQuestions } from "../db/seedQuestions.js";

type MockQuestion = {
  id: number;
  category: "capitals" | "countries";
  continent: GameContinent;
  prompt: string;
  hint: string;
  fact: string;
  answer: null;
  lng: number;
  lat: number;
  country: string | null;
  locationName: string | null;
};

type MockGuessCountry = {
  id: number;
  continent: GameContinent;
  name: string;
  mapCountries: string[];
  aliases: string[];
};

const seededEuropeanCapitals: MockQuestion[] = seedQuestions
  .filter((question) => question.category === "capitals")
  .map(({ id, prompt, hint, fact, lng, lat }) => ({
    id,
    category: "capitals",
    continent: "Europe",
    prompt,
    hint,
    fact,
    answer: null,
    lng,
    lat,
    country: null,
    locationName: null,
  }));

const seededEuropeanCountries: MockQuestion[] = seedQuestions
  .filter((question) => question.category === "countries")
  .map(({ id, prompt, hint, fact, lng, lat, country }) => ({
    id,
    category: "countries",
    continent: "Europe",
    prompt,
    hint,
    fact,
    answer: null,
    lng,
    lat,
    country: country ?? null,
    locationName: null,
  }));

export const mockQuestions: MockQuestion[] = [
  ...seededEuropeanCountries,
  ...seededEuropeanCapitals,
  {
    "id": 100001,
    "category": "capitals",
    "continent": "Europe",
    "prompt": "Katero mesto je glavno mesto Francije?",
    "hint": "Išči na severu Francije, v bližini reke Sene.",
    "fact": "V Parizu se nahajata Eifflov stolp in muzej Louvre.",
    "answer": null,
    "lng": 2.3522,
    "lat": 48.8566,
    "country": null,
    "locationName": "Pariz"
  },
  {
    "id": 100002,
    "category": "capitals",
    "continent": "Europe",
    "prompt": "Katero mesto je glavno mesto Madžarske?",
    "hint": "Išči ob reki Donavi v osrednji Evropi.",
    "fact": "Budim in Pešta sta se leta 1873 združila v eno mesto.",
    "answer": null,
    "lng": 19.0402,
    "lat": 47.4979,
    "country": null,
    "locationName": "Budimpešta"
  },
  {
    "id": 100003,
    "category": "capitals",
    "continent": "Europe",
    "prompt": "Katero mesto je glavno mesto Slovenije?",
    "hint": "Išči med Alpami in Jadranskim morjem.",
    "fact": "Ljubljanski zmaj je eden najbolj prepoznavnih simbolov mesta.",
    "answer": null,
    "lng": 14.5058,
    "lat": 46.0569,
    "country": null,
    "locationName": "Ljubljana"
  },
  {
    "id": 100004,
    "category": "countries",
    "continent": "Europe",
    "prompt": "Izberi točko znotraj Portugalske.",
    "hint": "Poišči državo na zahodnem robu Iberskega polotoka.",
    "fact": "Portugalska je najzahodnejša država celinske Evrope.",
    "answer": null,
    "lng": -8.2245,
    "lat": 39.3999,
    "country": "Portugal",
    "locationName": "Portugalska"
  },
  {
    "id": 100005,
    "category": "countries",
    "continent": "Europe",
    "prompt": "Izberi točko znotraj Francije.",
    "hint": "Poišči državo zahodno od Nemčije in severno od Španije.",
    "fact": "Celinsko Francijo zaradi njene oblike pogosto imenujejo šesterokotnik.",
    "answer": null,
    "lng": 2.2137,
    "lat": 46.2276,
    "country": "France",
    "locationName": "Francija"
  },
  {
    "id": 100006,
    "category": "countries",
    "continent": "Europe",
    "prompt": "Izberi točko znotraj Hrvaške.",
    "hint": "Poišči državo ob Jadranskem morju, vzhodno od Italije.",
    "fact": "Hrvaška ima ob jadranski obali več kot tisoč otokov.",
    "answer": null,
    "lng": 16,
    "lat": 45.1,
    "country": "Croatia",
    "locationName": "Hrvaška"
  },
  {
    "id": 100007,
    "category": "capitals",
    "continent": "Asia",
    "prompt": "Katero mesto je glavno mesto Japonske?",
    "hint": "Išči na vzhodni obali otoka Honšu.",
    "fact": "Tokio je eno največjih metropolitanskih območij na svetu.",
    "answer": null,
    "lng": 139.6917,
    "lat": 35.6895,
    "country": null,
    "locationName": "Tokio"
  },
  {
    "id": 100008,
    "category": "capitals",
    "continent": "Asia",
    "prompt": "Katero mesto je glavno mesto Kitajske?",
    "hint": "Išči na severovzhodu Kitajske.",
    "fact": "Peking je dom znamenitega Prepovedanega mesta.",
    "answer": null,
    "lng": 116.4074,
    "lat": 39.9042,
    "country": null,
    "locationName": "Peking"
  },
  {
    "id": 100009,
    "category": "capitals",
    "continent": "Asia",
    "prompt": "Katero mesto je glavno mesto Južne Koreje?",
    "hint": "Išči na severozahodu države, ob reki Han.",
    "fact": "Seul je znan po sodobnih nebotičnikih in zgodovinskih palačah.",
    "answer": null,
    "lng": 126.978,
    "lat": 37.5665,
    "country": null,
    "locationName": "Seul"
  },
  {
    "id": 100010,
    "category": "capitals",
    "continent": "Asia",
    "prompt": "Katero mesto je glavno mesto Tajske?",
    "hint": "Išči v osrednjem delu države, ob reki Čao Praja.",
    "fact": "Uradno ime Bangkoka je eno najdaljših imen mest na svetu.",
    "answer": null,
    "lng": 100.5018,
    "lat": 13.7563,
    "country": null,
    "locationName": "Bangkok"
  },
  {
    "id": 100011,
    "category": "capitals",
    "continent": "Asia",
    "prompt": "Katero mesto je glavno mesto Indije?",
    "hint": "Išči na severu Indije, blizu reke Jamune.",
    "fact": "New Delhi je del širšega urbanega območja Delhija.",
    "answer": null,
    "lng": 77.209,
    "lat": 28.6139,
    "country": null,
    "locationName": "New Delhi"
  },
  {
    "id": 100012,
    "category": "capitals",
    "continent": "Asia",
    "prompt": "Katero mesto je glavno mesto Vietnama?",
    "hint": "Išči na severu države, ob Rdeči reki.",
    "fact": "Hanoj je znan po stari četrti in številnih jezerih.",
    "answer": null,
    "lng": 105.8342,
    "lat": 21.0278,
    "country": null,
    "locationName": "Hanoj"
  },
  {
    "id": 100013,
    "category": "capitals",
    "continent": "Asia",
    "prompt": "Katero mesto je glavno mesto Indonezije?",
    "hint": "Išči na severozahodni obali otoka Java.",
    "fact": "Džakarta je pomembno gospodarsko in kulturno središče Indonezije.",
    "answer": null,
    "lng": 106.8456,
    "lat": -6.2088,
    "country": null,
    "locationName": "Džakarta"
  },
  {
    "id": 100014,
    "category": "capitals",
    "continent": "Asia",
    "prompt": "Katero mesto je glavno mesto Nepala?",
    "hint": "Išči v dolini med Himalajo.",
    "fact": "Katmandu je znan po številnih templjih in zgodovinskih trgih.",
    "answer": null,
    "lng": 85.324,
    "lat": 27.7172,
    "country": null,
    "locationName": "Katmandu"
  },
  {
    "id": 100015,
    "category": "capitals",
    "continent": "Asia",
    "prompt": "Katero mesto je glavno mesto Filipinov?",
    "hint": "Išči na otoku Luzon, ob Manilskem zalivu.",
    "fact": "Manila je eno najgosteje poseljenih mest na svetu.",
    "answer": null,
    "lng": 120.9842,
    "lat": 14.5995,
    "country": null,
    "locationName": "Manila"
  },
  {
    "id": 100016,
    "category": "capitals",
    "continent": "Asia",
    "prompt": "Katero mesto je glavno mesto Savdske Arabije?",
    "hint": "Išči v osrednjem delu Arabskega polotoka.",
    "fact": "Rijad je pomembno politično in gospodarsko središče države.",
    "answer": null,
    "lng": 46.6753,
    "lat": 24.7136,
    "country": null,
    "locationName": "Rijad"
  },
  {
    "id": 100017,
    "category": "countries",
    "continent": "Asia",
    "prompt": "Izberi točko znotraj Japonske.",
    "hint": "Poišči otoško državo vzhodno od Korejskega polotoka.",
    "fact": "Japonsko sestavlja več kot 14.000 otokov.",
    "answer": null,
    "lng": 138.2529,
    "lat": 36.2048,
    "country": "Japan",
    "locationName": "Japonska"
  },
  {
    "id": 100018,
    "category": "countries",
    "continent": "Asia",
    "prompt": "Izberi točko znotraj Kitajske.",
    "hint": "Poišči veliko državo v vzhodni Aziji.",
    "fact": "Kitajsko prečka več časovnih pasov, vendar uradno uporablja enega.",
    "answer": null,
    "lng": 104.1954,
    "lat": 35.8617,
    "country": "China",
    "locationName": "Kitajska"
  },
  {
    "id": 100019,
    "category": "countries",
    "continent": "Asia",
    "prompt": "Izberi točko znotraj Indije.",
    "hint": "Poišči veliko državo južno od Himalaje.",
    "fact": "Indija je dom enega od sedmih čudes sveta, Tadž Mahala.",
    "answer": null,
    "lng": 78.9629,
    "lat": 20.5937,
    "country": "India",
    "locationName": "Indija"
  },
  {
    "id": 100020,
    "category": "countries",
    "continent": "Asia",
    "prompt": "Izberi točko znotraj Tajske.",
    "hint": "Poišči državo v jugovzhodni Aziji, med Mjanmarom in Kambodžo.",
    "fact": "Tajska je edina država jugovzhodne Azije, ki ni bila kolonizirana s strani evropske sile.",
    "answer": null,
    "lng": 101,
    "lat": 15,
    "country": "Thailand",
    "locationName": "Tajska"
  },
  {
    "id": 100021,
    "category": "countries",
    "continent": "Asia",
    "prompt": "Izberi točko znotraj Vietnama.",
    "hint": "Poišči dolgo in ozko državo ob Južnokitajskem morju.",
    "fact": "Vietnam ima značilno obliko črke S.",
    "answer": null,
    "lng": 108.2772,
    "lat": 14.0583,
    "country": "Vietnam",
    "locationName": "Vietnam"
  },
  {
    "id": 100022,
    "category": "countries",
    "continent": "Asia",
    "prompt": "Izberi točko znotraj Mongolije.",
    "hint": "Poišči državo med Rusijo in Kitajsko.",
    "fact": "Mongolija je ena najredkeje poseljenih držav na svetu.",
    "answer": null,
    "lng": 103.8467,
    "lat": 46.8625,
    "country": "Mongolia",
    "locationName": "Mongolija"
  },
  {
    "id": 100023,
    "category": "countries",
    "continent": "Asia",
    "prompt": "Izberi točko znotraj Nepala.",
    "hint": "Poišči majhno gorato državo med Indijo in Kitajsko.",
    "fact": "V Nepalu se nahaja Mount Everest, najvišja gora na svetu.",
    "answer": null,
    "lng": 84.124,
    "lat": 28.3949,
    "country": "Nepal",
    "locationName": "Nepal"
  },
  {
    "id": 100024,
    "category": "countries",
    "continent": "Asia",
    "prompt": "Izberi točko znotraj Južne Koreje.",
    "hint": "Poišči državo na južnem delu Korejskega polotoka.",
    "fact": "Južna Koreja je znana po K-popu in tehnološki industriji.",
    "answer": null,
    "lng": 127.7669,
    "lat": 35.9078,
    "country": "South Korea",
    "locationName": "Južna Koreja"
  },
  {
    "id": 100025,
    "category": "countries",
    "continent": "Asia",
    "prompt": "Izberi točko znotraj Saudove Arabije.",
    "hint": "Poišči veliko državo na Arabskem polotoku.",
    "fact": "Večino ozemlja Saudove Arabije pokriva puščava.",
    "answer": null,
    "lng": 45.0792,
    "lat": 23.8859,
    "country": "Saudi Arabia",
    "locationName": "Saudova Arabija"
  },
  {
    "id": 100026,
    "category": "countries",
    "continent": "Asia",
    "prompt": "Izberi točko znotraj Šrilanke.",
    "hint": "Poišči otoško državo južno od Indije.",
    "fact": "Šrilanka je znana po pridelavi čaja in bogati biotski raznovrstnosti.",
    "answer": null,
    "lng": 80.7718,
    "lat": 7.8731,
    "country": "Sri Lanka",
    "locationName": "Šrilanka"
  },
  {
    "id": 100027,
    "category": "capitals",
    "continent": "Africa",
    "prompt": "Katero mesto je glavno mesto Egipta?",
    "hint": "Išči ob reki Nil na severovzhodu Afrike.",
    "fact": "Kairo leži blizu znamenitih piramid v Gizi.",
    "answer": null,
    "lng": 31.2357,
    "lat": 30.0444,
    "country": null,
    "locationName": "Kairo"
  },
  {
    "id": 100028,
    "category": "capitals",
    "continent": "Africa",
    "prompt": "Katero mesto je glavno mesto Kenije?",
    "hint": "Išči v vzhodni Afriki, nedaleč od ekvatorja.",
    "fact": "Nairobi je znan po narodnem parku, ki se nahaja tik ob mestu.",
    "answer": null,
    "lng": 36.8219,
    "lat": -1.2921,
    "country": null,
    "locationName": "Nairobi"
  },
  {
    "id": 100029,
    "category": "capitals",
    "continent": "Africa",
    "prompt": "Katero mesto je glavno mesto Nigerije?",
    "hint": "Išči v osrednjem delu Nigerije, v zahodni Afriki.",
    "fact": "Abudža je postala glavno mesto Nigerije leta 1991.",
    "answer": null,
    "lng": 7.4951,
    "lat": 9.0579,
    "country": null,
    "locationName": "Abudža"
  },
  {
    "id": 100030,
    "category": "capitals",
    "continent": "Africa",
    "prompt": "Katero mesto je glavno mesto Etiopije?",
    "hint": "Išči v visokogorju vzhodne Afrike.",
    "fact": "Adis Abeba je pomembno diplomatsko središče Afrike in sedež Afriške unije.",
    "answer": null,
    "lng": 38.7578,
    "lat": 8.9806,
    "country": null,
    "locationName": "Adis Abeba"
  },
  {
    "id": 100031,
    "category": "capitals",
    "continent": "Africa",
    "prompt": "Katero mesto je glavno mesto Maroka?",
    "hint": "Išči na severozahodu Afrike, ob atlantski obali.",
    "fact": "Rabat je znan po zgodovinski Kasbi Udayas in kraljevi palači.",
    "answer": null,
    "lng": -6.8498,
    "lat": 34.0209,
    "country": null,
    "locationName": "Rabat"
  },
  {
    "id": 100032,
    "category": "countries",
    "continent": "Africa",
    "prompt": "Izberi točko znotraj Južnoafriške republike.",
    "hint": "Poišči državo na skrajnem jugu afriške celine.",
    "fact": "Južnoafriška republika ima tri glavna mesta z različnimi državnimi funkcijami.",
    "answer": null,
    "lng": 24,
    "lat": -29,
    "country": "South Africa",
    "locationName": "Južnoafriška republika"
  },
  {
    "id": 100033,
    "category": "countries",
    "continent": "Africa",
    "prompt": "Izberi točko znotraj Madagaskarja.",
    "hint": "Poišči veliko otoško državo vzhodno od Mozambika.",
    "fact": "Madagaskar je znan po lemurjih, ki v naravi živijo samo na tem otoku.",
    "answer": null,
    "lng": 46.8691,
    "lat": -19,
    "country": "Madagascar",
    "locationName": "Madagaskar"
  },
  {
    "id": 100034,
    "category": "countries",
    "continent": "Africa",
    "prompt": "Izberi točko znotraj Alžirije.",
    "hint": "Poišči največjo državo Afrike, južno od Sredozemskega morja.",
    "fact": "Velik del Alžirije pokriva puščava Sahara.",
    "answer": null,
    "lng": 2.5,
    "lat": 28,
    "country": "Algeria",
    "locationName": "Alžirija"
  },
  {
    "id": 100035,
    "category": "countries",
    "continent": "Africa",
    "prompt": "Izberi točko znotraj Tanzanije.",
    "hint": "Poišči državo v vzhodni Afriki, južno od Kenije.",
    "fact": "V Tanzaniji se nahaja Kilimandžaro, najvišja gora Afrike.",
    "answer": null,
    "lng": 35,
    "lat": -6,
    "country": "Tanzania",
    "locationName": "Tanzanija"
  },
  {
    "id": 100036,
    "category": "countries",
    "continent": "Africa",
    "prompt": "Izberi točko znotraj Gane.",
    "hint": "Poišči državo ob Gvinejskem zalivu v zahodni Afriki.",
    "fact": "Gana je bila leta 1957 prva podsaharska afriška država, ki je dosegla neodvisnost od kolonialne oblasti.",
    "answer": null,
    "lng": -1,
    "lat": 7.5,
    "country": "Ghana",
    "locationName": "Gana"
  },
  {
    "id": 100037,
    "category": "capitals",
    "continent": "North America",
    "prompt": "Katero mesto je glavno mesto Združenih držav Amerike?",
    "hint": "Išči na vzhodni obali ZDA, ob reki Potomac.",
    "fact": "Washington, D. C. ni del nobene zvezne države.",
    "answer": null,
    "lng": -77.0369,
    "lat": 38.9072,
    "country": null,
    "locationName": "Washington, D. C."
  },
  {
    "id": 100038,
    "category": "capitals",
    "continent": "North America",
    "prompt": "Katero mesto je glavno mesto Kanade?",
    "hint": "Išči na jugovzhodu Kanade, ob reki Ottawa.",
    "fact": "Ottawa leži v provinci Ontario, blizu meje s Quebecom.",
    "answer": null,
    "lng": -75.6972,
    "lat": 45.4215,
    "country": null,
    "locationName": "Ottawa"
  },
  {
    "id": 100039,
    "category": "capitals",
    "continent": "North America",
    "prompt": "Katero mesto je glavno mesto Mehike?",
    "hint": "Išči v osrednjem delu države, v visoki dolini.",
    "fact": "Ciudad de México leži na območju nekdanjega azteškega mesta Tenochtitlán.",
    "answer": null,
    "lng": -99.1332,
    "lat": 19.4326,
    "country": null,
    "locationName": "Ciudad de México"
  },
  {
    "id": 100040,
    "category": "capitals",
    "continent": "North America",
    "prompt": "Katero mesto je glavno mesto Kube?",
    "hint": "Išči na severozahodni obali otoka v Karibskem morju.",
    "fact": "Stara Havana je zaradi svoje zgodovinske arhitekture na Unescovem seznamu svetovne dediščine.",
    "answer": null,
    "lng": -82.3666,
    "lat": 23.1136,
    "country": null,
    "locationName": "Havana"
  },
  {
    "id": 100041,
    "category": "capitals",
    "continent": "North America",
    "prompt": "Katero mesto je glavno mesto Kostarike?",
    "hint": "Išči v osrednjem delu države, med Nikaragvo in Panamo.",
    "fact": "San José leži v osrednji dolini Kostarike.",
    "answer": null,
    "lng": -84.0907,
    "lat": 9.9281,
    "country": null,
    "locationName": "San José"
  },
  {
    "id": 100042,
    "category": "countries",
    "continent": "North America",
    "prompt": "Izberi točko znotraj Združenih držav Amerike.",
    "hint": "Poišči veliko državo med Kanado in Mehiko.",
    "fact": "ZDA sestavlja 50 zveznih držav.",
    "answer": null,
    "lng": -98.5795,
    "lat": 39.8283,
    "country": "United States of America",
    "locationName": "Združene države Amerike"
  },
  {
    "id": 100043,
    "category": "countries",
    "continent": "North America",
    "prompt": "Izberi točko znotraj Kanade.",
    "hint": "Poišči veliko državo severno od Združenih držav Amerike.",
    "fact": "Kanada ima najdaljšo obalo med vsemi državami na svetu.",
    "answer": null,
    "lng": -106.3468,
    "lat": 56.1304,
    "country": "Canada",
    "locationName": "Kanada"
  },
  {
    "id": 100044,
    "category": "countries",
    "continent": "North America",
    "prompt": "Izberi točko znotraj Mehike.",
    "hint": "Poišči državo južno od ZDA, med Tihim oceanom in Mehiškim zalivom.",
    "fact": "Mehika je dom starodavnih civilizacij Majev in Aztekov.",
    "answer": null,
    "lng": -102.5528,
    "lat": 23.6345,
    "country": "Mexico",
    "locationName": "Mehika"
  },
  {
    "id": 100045,
    "category": "countries",
    "continent": "North America",
    "prompt": "Izberi točko znotraj Kube.",
    "hint": "Poišči dolg otok južno od Floride v Karibskem morju.",
    "fact": "Kuba je največji otok v Karibskem otočju.",
    "answer": null,
    "lng": -79.5,
    "lat": 21.5,
    "country": "Cuba",
    "locationName": "Kuba"
  },
  {
    "id": 100046,
    "category": "countries",
    "continent": "North America",
    "prompt": "Izberi točko znotraj Paname.",
    "hint": "Poišči ozko državo, ki povezuje Srednjo in Južno Ameriko.",
    "fact": "Panamski prekop povezuje Atlantski in Tihi ocean.",
    "answer": null,
    "lng": -80,
    "lat": 8.5,
    "country": "Panama",
    "locationName": "Panama"
  },
  {
    "id": 100047,
    "category": "capitals",
    "continent": "South America",
    "prompt": "Katero mesto je glavno mesto Brazilije?",
    "hint": "Išči v notranjosti Brazilije, na osrednji planoti.",
    "fact": "Brasília je bila zgrajena kot načrtovano glavno mesto in slovesno odprta leta 1960.",
    "answer": null,
    "lng": -47.8825,
    "lat": -15.7942,
    "country": null,
    "locationName": "Brasília"
  },
  {
    "id": 100048,
    "category": "capitals",
    "continent": "South America",
    "prompt": "Katero mesto je glavno mesto Argentine?",
    "hint": "Išči na vzhodni obali države, ob ustju reke Río de la Plata.",
    "fact": "Buenos Aires je znan kot eno najpomembnejših svetovnih središč tanga.",
    "answer": null,
    "lng": -58.3816,
    "lat": -34.6037,
    "country": null,
    "locationName": "Buenos Aires"
  },
  {
    "id": 100049,
    "category": "capitals",
    "continent": "South America",
    "prompt": "Katero mesto je glavno mesto Peruja?",
    "hint": "Išči na zahodni obali Južne Amerike, ob Tihem oceanu.",
    "fact": "Lima je bila ustanovljena leta 1535 in je znana po bogati kolonialni arhitekturi.",
    "answer": null,
    "lng": -77.0428,
    "lat": -12.0464,
    "country": null,
    "locationName": "Lima"
  },
  {
    "id": 100050,
    "category": "capitals",
    "continent": "South America",
    "prompt": "Katero mesto je glavno mesto Čila?",
    "hint": "Išči v osrednji dolini, vzhodno od obale Tihega oceana.",
    "fact": "Santiago leži ob vznožju Andov.",
    "answer": null,
    "lng": -70.6693,
    "lat": -33.4489,
    "country": null,
    "locationName": "Santiago"
  },
  {
    "id": 100051,
    "category": "capitals",
    "continent": "South America",
    "prompt": "Katero mesto je glavno mesto Kolumbije?",
    "hint": "Išči visoko v Andih na severozahodu Južne Amerike.",
    "fact": "Bogota leži na nadmorski višini približno 2.640 metrov.",
    "answer": null,
    "lng": -74.0721,
    "lat": 4.711,
    "country": null,
    "locationName": "Bogota"
  },
  {
    "id": 100052,
    "category": "countries",
    "continent": "South America",
    "prompt": "Izberi točko znotraj Brazilije.",
    "hint": "Poišči največjo državo Južne Amerike, ki meji na Atlantski ocean.",
    "fact": "Skozi Brazilijo teče večji del reke Amazonke.",
    "answer": null,
    "lng": -52,
    "lat": -10,
    "country": "Brazil",
    "locationName": "Brazilija"
  },
  {
    "id": 100053,
    "category": "countries",
    "continent": "South America",
    "prompt": "Izberi točko znotraj Argentine.",
    "hint": "Poišči državo vzhodno od Čila in južno od Bolivije.",
    "fact": "Argentina je znana po prostranih ravnicah, imenovanih Pampas.",
    "answer": null,
    "lng": -64,
    "lat": -38,
    "country": "Argentina",
    "locationName": "Argentina"
  },
  {
    "id": 100054,
    "category": "countries",
    "continent": "South America",
    "prompt": "Izberi točko znotraj Peruja.",
    "hint": "Poišči državo ob Tihem oceanu, severno od Čila.",
    "fact": "V Peruju se nahaja starodavno inkovsko mesto Machu Picchu.",
    "answer": null,
    "lng": -75,
    "lat": -9,
    "country": "Peru",
    "locationName": "Peru"
  },
  {
    "id": 100055,
    "category": "countries",
    "continent": "South America",
    "prompt": "Izberi točko znotraj Kolumbije.",
    "hint": "Poišči državo na severozahodu Južne Amerike, ob Karibskem morju.",
    "fact": "Kolumbija je ena vodilnih svetovnih proizvajalk kave.",
    "answer": null,
    "lng": -73,
    "lat": 4,
    "country": "Colombia",
    "locationName": "Kolumbija"
  },
  {
    "id": 100056,
    "category": "countries",
    "continent": "South America",
    "prompt": "Izberi točko znotraj Bolivije.",
    "hint": "Poišči celinsko državo v osrednjem delu Južne Amerike.",
    "fact": "Bolivija ima dve glavni mesti: Sucre je ustavno, La Paz pa sedež vlade.",
    "answer": null,
    "lng": -64,
    "lat": -17,
    "country": "Bolivia",
    "locationName": "Bolivija"
  },
  {
    "id": 100057,
    "category": "capitals",
    "continent": "Oceania",
    "prompt": "Katero mesto je glavno mesto Avstralije?",
    "hint": "Išči na jugovzhodu Avstralije, med Sydneyjem in Melbournom.",
    "fact": "Canberra je bila izbrana za glavno mesto kot kompromis med Sydneyjem in Melbournom.",
    "answer": null,
    "lng": 149.13,
    "lat": -35.2809,
    "country": null,
    "locationName": "Canberra"
  },
  {
    "id": 100058,
    "category": "capitals",
    "continent": "Oceania",
    "prompt": "Katero mesto je glavno mesto Nove Zelandije?",
    "hint": "Išči na južnem delu Severnega otoka, ob Cookovem prelivu.",
    "fact": "Wellington je eno najjužnejših glavnih mest na svetu.",
    "answer": null,
    "lng": 174.7762,
    "lat": -41.2865,
    "country": null,
    "locationName": "Wellington"
  },
  {
    "id": 100059,
    "category": "capitals",
    "continent": "Oceania",
    "prompt": "Katero mesto je glavno mesto Papue Nove Gvineje?",
    "hint": "Išči na jugovzhodni obali otoka Nova Gvineja.",
    "fact": "Port Moresby leži ob Papuanskem zalivu.",
    "answer": null,
    "lng": 147.1803,
    "lat": -9.4438,
    "country": null,
    "locationName": "Port Moresby"
  },
  {
    "id": 100060,
    "category": "capitals",
    "continent": "Oceania",
    "prompt": "Katero mesto je glavno mesto Fidžija?",
    "hint": "Išči na jugovzhodni obali največjega otoka Fidžija.",
    "fact": "Suva je pomembno pristanišče in gospodarsko središče južnega Pacifika.",
    "answer": null,
    "lng": 178.4501,
    "lat": -18.1248,
    "country": null,
    "locationName": "Suva"
  },
  {
    "id": 100061,
    "category": "capitals",
    "continent": "Oceania",
    "prompt": "Katero mesto je glavno mesto Samoe?",
    "hint": "Išči na severni obali otoka Upolu v južnem Pacifiku.",
    "fact": "Apia je glavno pristanišče in največje mesto Samoe.",
    "answer": null,
    "lng": -171.7514,
    "lat": -13.8333,
    "country": null,
    "locationName": "Apia"
  },
  {
    "id": 100062,
    "category": "countries",
    "continent": "Oceania",
    "prompt": "Izberi točko znotraj Avstralije.",
    "hint": "Poišči največjo državo Oceanije, ki zavzema celotno celino.",
    "fact": "Avstralija je najmanjša celina in hkrati šesta največja država na svetu.",
    "answer": null,
    "lng": 134,
    "lat": -25,
    "country": "Australia",
    "locationName": "Avstralija"
  },
  {
    "id": 100063,
    "category": "countries",
    "continent": "Oceania",
    "prompt": "Izberi točko znotraj Nove Zelandije.",
    "hint": "Poišči otoško državo jugovzhodno od Avstralije.",
    "fact": "Novo Zelandijo sestavljata predvsem Severni in Južni otok.",
    "answer": null,
    "lng": 172,
    "lat": -43.5,
    "country": "New Zealand",
    "locationName": "Nova Zelandija"
  },
  {
    "id": 100064,
    "category": "countries",
    "continent": "Oceania",
    "prompt": "Izberi točko znotraj Papue Nove Gvineje.",
    "hint": "Poišči državo severno od Avstralije, na vzhodnem delu otoka Nova Gvineja.",
    "fact": "Papua Nova Gvineja je ena jezikovno najbolj raznolikih držav na svetu.",
    "answer": null,
    "lng": 145,
    "lat": -6,
    "country": "Papua New Guinea",
    "locationName": "Papua Nova Gvineja"
  },
  {
    "id": 100065,
    "category": "countries",
    "continent": "Oceania",
    "prompt": "Izberi točko znotraj Fidžija.",
    "hint": "Poišči otoško državo v južnem Pacifiku, vzhodno od Vanuatuja.",
    "fact": "Fidži sestavlja več kot 300 otokov.",
    "answer": null,
    "lng": 178,
    "lat": -17.8,
    "country": "Fiji",
    "locationName": "Fidži"
  },
  {
    "id": 100066,
    "category": "countries",
    "continent": "Oceania",
    "prompt": "Izberi točko znotraj Samoe.",
    "hint": "Poišči otoško državo v južnem Pacifiku, severovzhodno od Fidžija.",
    "fact": "Samoa leži blizu mednarodne datumske meje.",
    "answer": null,
    "lng": -172,
    "lat": -13.8,
    "country": "Samoa",
    "locationName": "Samoa"
  }
];

export const mockGuessCountries: MockGuessCountry[] = [
  {
    "id": 200001,
    "continent": "Europe",
    "name": "Albanija",
    "mapCountries": [
      "Albania"
    ],
    "aliases": []
  },
  {
    "id": 200002,
    "continent": "Europe",
    "name": "Andora",
    "mapCountries": [
      "Andorra"
    ],
    "aliases": []
  },
  {
    "id": 200003,
    "continent": "Europe",
    "name": "Avstrija",
    "mapCountries": [
      "Austria"
    ],
    "aliases": []
  },
  {
    "id": 200004,
    "continent": "Europe",
    "name": "Belgija",
    "mapCountries": [
      "Belgium"
    ],
    "aliases": []
  },
  {
    "id": 200005,
    "continent": "Europe",
    "name": "Belorusija",
    "mapCountries": [
      "Belarus"
    ],
    "aliases": [
      "Belarus"
    ]
  },
  {
    "id": 200006,
    "continent": "Europe",
    "name": "Bolgarija",
    "mapCountries": [
      "Bulgaria"
    ],
    "aliases": []
  },
  {
    "id": 200007,
    "continent": "Europe",
    "name": "Bosna in Hercegovina",
    "mapCountries": [
      "Bosnia and Herzegovina"
    ],
    "aliases": [
      "BiH",
      "Bosna"
    ]
  },
  {
    "id": 200008,
    "continent": "Europe",
    "name": "Ciper",
    "mapCountries": [
      "Cyprus",
      "Northern Cyprus",
      "Cyprus No Mans Area"
    ],
    "aliases": []
  },
  {
    "id": 200009,
    "continent": "Europe",
    "name": "Črna gora",
    "mapCountries": [
      "Montenegro"
    ],
    "aliases": []
  },
  {
    "id": 200010,
    "continent": "Europe",
    "name": "Češka",
    "mapCountries": [
      "Czechia"
    ],
    "aliases": [
      "Češka republika"
    ]
  },
  {
    "id": 200011,
    "continent": "Europe",
    "name": "Danska",
    "mapCountries": [
      "Denmark"
    ],
    "aliases": []
  },
  {
    "id": 200012,
    "continent": "Europe",
    "name": "Estonija",
    "mapCountries": [
      "Estonia"
    ],
    "aliases": []
  },
  {
    "id": 200013,
    "continent": "Europe",
    "name": "Finska",
    "mapCountries": [
      "Finland"
    ],
    "aliases": []
  },
  {
    "id": 200014,
    "continent": "Europe",
    "name": "Francija",
    "mapCountries": [
      "France"
    ],
    "aliases": []
  },
  {
    "id": 200015,
    "continent": "Europe",
    "name": "Grčija",
    "mapCountries": [
      "Greece"
    ],
    "aliases": []
  },
  {
    "id": 200016,
    "continent": "Europe",
    "name": "Hrvaška",
    "mapCountries": [
      "Croatia"
    ],
    "aliases": []
  },
  {
    "id": 200017,
    "continent": "Europe",
    "name": "Irska",
    "mapCountries": [
      "Ireland"
    ],
    "aliases": []
  },
  {
    "id": 200018,
    "continent": "Europe",
    "name": "Islandija",
    "mapCountries": [
      "Iceland"
    ],
    "aliases": []
  },
  {
    "id": 200019,
    "continent": "Europe",
    "name": "Italija",
    "mapCountries": [
      "Italy"
    ],
    "aliases": []
  },
  {
    "id": 200020,
    "continent": "Europe",
    "name": "Kosovo",
    "mapCountries": [
      "Kosovo"
    ],
    "aliases": []
  },
  {
    "id": 200021,
    "continent": "Europe",
    "name": "Latvija",
    "mapCountries": [
      "Latvia"
    ],
    "aliases": []
  },
  {
    "id": 200022,
    "continent": "Europe",
    "name": "Litva",
    "mapCountries": [
      "Lithuania"
    ],
    "aliases": []
  },
  {
    "id": 200023,
    "continent": "Europe",
    "name": "Luksemburg",
    "mapCountries": [
      "Luxembourg"
    ],
    "aliases": []
  },
  {
    "id": 200024,
    "continent": "Europe",
    "name": "Madžarska",
    "mapCountries": [
      "Hungary"
    ],
    "aliases": []
  },
  {
    "id": 200025,
    "continent": "Europe",
    "name": "Malta",
    "mapCountries": [
      "Malta"
    ],
    "aliases": []
  },
  {
    "id": 200026,
    "continent": "Europe",
    "name": "Moldavija",
    "mapCountries": [
      "Moldova"
    ],
    "aliases": [
      "Moldova"
    ]
  },
  {
    "id": 200027,
    "continent": "Europe",
    "name": "Nemčija",
    "mapCountries": [
      "Germany"
    ],
    "aliases": []
  },
  {
    "id": 200028,
    "continent": "Europe",
    "name": "Nizozemska",
    "mapCountries": [
      "Netherlands"
    ],
    "aliases": [
      "Holandija"
    ]
  },
  {
    "id": 200029,
    "continent": "Europe",
    "name": "Norveška",
    "mapCountries": [
      "Norway"
    ],
    "aliases": []
  },
  {
    "id": 200030,
    "continent": "Europe",
    "name": "Poljska",
    "mapCountries": [
      "Poland"
    ],
    "aliases": []
  },
  {
    "id": 200031,
    "continent": "Europe",
    "name": "Portugalska",
    "mapCountries": [
      "Portugal"
    ],
    "aliases": []
  },
  {
    "id": 200032,
    "continent": "Europe",
    "name": "Romunija",
    "mapCountries": [
      "Romania"
    ],
    "aliases": []
  },
  {
    "id": 200033,
    "continent": "Europe",
    "name": "Rusija",
    "mapCountries": [
      "Russia"
    ],
    "aliases": [
      "Ruska federacija"
    ]
  },
  {
    "id": 200034,
    "continent": "Europe",
    "name": "Severna Makedonija",
    "mapCountries": [
      "North Macedonia"
    ],
    "aliases": [
      "Makedonija"
    ]
  },
  {
    "id": 200035,
    "continent": "Europe",
    "name": "Slovaška",
    "mapCountries": [
      "Slovakia"
    ],
    "aliases": []
  },
  {
    "id": 200036,
    "continent": "Europe",
    "name": "Slovenija",
    "mapCountries": [
      "Slovenia"
    ],
    "aliases": []
  },
  {
    "id": 200037,
    "continent": "Europe",
    "name": "Srbija",
    "mapCountries": [
      "Republic of Serbia"
    ],
    "aliases": []
  },
  {
    "id": 200038,
    "continent": "Europe",
    "name": "Španija",
    "mapCountries": [
      "Spain"
    ],
    "aliases": []
  },
  {
    "id": 200039,
    "continent": "Europe",
    "name": "Švedska",
    "mapCountries": [
      "Sweden"
    ],
    "aliases": []
  },
  {
    "id": 200040,
    "continent": "Europe",
    "name": "Švica",
    "mapCountries": [
      "Switzerland"
    ],
    "aliases": []
  },
  {
    "id": 200041,
    "continent": "Europe",
    "name": "Turčija",
    "mapCountries": [
      "Turkey"
    ],
    "aliases": []
  },
  {
    "id": 200042,
    "continent": "Europe",
    "name": "Ukrajina",
    "mapCountries": [
      "Ukraine"
    ],
    "aliases": []
  },
  {
    "id": 200043,
    "continent": "Europe",
    "name": "Združeno kraljestvo",
    "mapCountries": [
      "United Kingdom"
    ],
    "aliases": [
      "Velika Britanija",
      "VB"
    ]
  },
  {
    "id": 200044,
    "continent": "Oceania",
    "name": "Avstralija",
    "mapCountries": [
      "Australia"
    ],
    "aliases": []
  },
  {
    "id": 200045,
    "continent": "Oceania",
    "name": "Fidži",
    "mapCountries": [
      "Fiji"
    ],
    "aliases": []
  },
  {
    "id": 200046,
    "continent": "Oceania",
    "name": "Kiribati",
    "mapCountries": [
      "Kiribati"
    ],
    "aliases": []
  },
  {
    "id": 200047,
    "continent": "Oceania",
    "name": "Marshallovi otoki",
    "mapCountries": [
      "Marshall Islands"
    ],
    "aliases": []
  },
  {
    "id": 200048,
    "continent": "Oceania",
    "name": "Mikronezija",
    "mapCountries": [
      "Federated States of Micronesia"
    ],
    "aliases": [
      "FSM"
    ]
  },
  {
    "id": 200049,
    "continent": "Oceania",
    "name": "Nauru",
    "mapCountries": [
      "Nauru"
    ],
    "aliases": []
  },
  {
    "id": 200050,
    "continent": "Oceania",
    "name": "Nova Zelandija",
    "mapCountries": [
      "New Zealand"
    ],
    "aliases": []
  },
  {
    "id": 200051,
    "continent": "Oceania",
    "name": "Palau",
    "mapCountries": [
      "Palau"
    ],
    "aliases": []
  },
  {
    "id": 200052,
    "continent": "Oceania",
    "name": "Papua Nova Gvineja",
    "mapCountries": [
      "Papua New Guinea"
    ],
    "aliases": [
      "PNG"
    ]
  },
  {
    "id": 200053,
    "continent": "Oceania",
    "name": "Samoa",
    "mapCountries": [
      "Samoa"
    ],
    "aliases": []
  },
  {
    "id": 200054,
    "continent": "Oceania",
    "name": "Salomonovi otoki",
    "mapCountries": [
      "Solomon Islands"
    ],
    "aliases": []
  },
  {
    "id": 200055,
    "continent": "Oceania",
    "name": "Tonga",
    "mapCountries": [
      "Tonga"
    ],
    "aliases": []
  },
  {
    "id": 200056,
    "continent": "Oceania",
    "name": "Tuvalu",
    "mapCountries": [
      "Tuvalu"
    ],
    "aliases": []
  },
  {
    "id": 200057,
    "continent": "Oceania",
    "name": "Vanuatu",
    "mapCountries": [
      "Vanuatu"
    ],
    "aliases": []
  },
  {
    "id": 200058,
    "continent": "North America",
    "name": "Antigva in Barbuda",
    "mapCountries": [
      "Antigua and Barbuda"
    ],
    "aliases": []
  },
  {
    "id": 200059,
    "continent": "North America",
    "name": "Bahami",
    "mapCountries": [
      "Bahamas"
    ],
    "aliases": []
  },
  {
    "id": 200060,
    "continent": "North America",
    "name": "Barbados",
    "mapCountries": [
      "Barbados"
    ],
    "aliases": []
  },
  {
    "id": 200061,
    "continent": "North America",
    "name": "Belize",
    "mapCountries": [
      "Belize"
    ],
    "aliases": []
  },
  {
    "id": 200062,
    "continent": "North America",
    "name": "Dominika",
    "mapCountries": [
      "Dominica"
    ],
    "aliases": []
  },
  {
    "id": 200063,
    "continent": "North America",
    "name": "Dominikanska republika",
    "mapCountries": [
      "Dominican Republic"
    ],
    "aliases": []
  },
  {
    "id": 200064,
    "continent": "North America",
    "name": "Grenada",
    "mapCountries": [
      "Grenada"
    ],
    "aliases": []
  },
  {
    "id": 200065,
    "continent": "North America",
    "name": "Gvatemala",
    "mapCountries": [
      "Guatemala"
    ],
    "aliases": []
  },
  {
    "id": 200066,
    "continent": "North America",
    "name": "Haiti",
    "mapCountries": [
      "Haiti"
    ],
    "aliases": []
  },
  {
    "id": 200067,
    "continent": "North America",
    "name": "Honduras",
    "mapCountries": [
      "Honduras"
    ],
    "aliases": []
  },
  {
    "id": 200068,
    "continent": "North America",
    "name": "Jamajka",
    "mapCountries": [
      "Jamaica"
    ],
    "aliases": []
  },
  {
    "id": 200069,
    "continent": "North America",
    "name": "Kanada",
    "mapCountries": [
      "Canada"
    ],
    "aliases": []
  },
  {
    "id": 200070,
    "continent": "North America",
    "name": "Kostarika",
    "mapCountries": [
      "Costa Rica"
    ],
    "aliases": []
  },
  {
    "id": 200071,
    "continent": "North America",
    "name": "Kuba",
    "mapCountries": [
      "Cuba"
    ],
    "aliases": []
  },
  {
    "id": 200072,
    "continent": "North America",
    "name": "Mehika",
    "mapCountries": [
      "Mexico"
    ],
    "aliases": []
  },
  {
    "id": 200073,
    "continent": "North America",
    "name": "Nikaragva",
    "mapCountries": [
      "Nicaragua"
    ],
    "aliases": []
  },
  {
    "id": 200074,
    "continent": "North America",
    "name": "Panama",
    "mapCountries": [
      "Panama"
    ],
    "aliases": []
  },
  {
    "id": 200075,
    "continent": "North America",
    "name": "Salvador",
    "mapCountries": [
      "El Salvador"
    ],
    "aliases": []
  },
  {
    "id": 200076,
    "continent": "North America",
    "name": "Saint Kitts in Nevis",
    "mapCountries": [
      "Saint Kitts and Nevis"
    ],
    "aliases": []
  },
  {
    "id": 200077,
    "continent": "North America",
    "name": "Saint Lucia",
    "mapCountries": [
      "Saint Lucia"
    ],
    "aliases": []
  },
  {
    "id": 200078,
    "continent": "North America",
    "name": "Saint Vincent in Grenadini",
    "mapCountries": [
      "Saint Vincent and the Grenadines"
    ],
    "aliases": []
  },
  {
    "id": 200079,
    "continent": "North America",
    "name": "Trinidad in Tobago",
    "mapCountries": [
      "Trinidad and Tobago"
    ],
    "aliases": []
  },
  {
    "id": 200080,
    "continent": "North America",
    "name": "Združene države Amerike",
    "mapCountries": [
      "United States of America"
    ],
    "aliases": [
      "ZDA",
      "USA",
      "US"
    ]
  },
  {
    "id": 200081,
    "continent": "Asia",
    "name": "Afganistan",
    "mapCountries": [
      "Afghanistan"
    ],
    "aliases": []
  },
  {
    "id": 200082,
    "continent": "Asia",
    "name": "Armenija",
    "mapCountries": [
      "Armenia"
    ],
    "aliases": []
  },
  {
    "id": 200083,
    "continent": "Asia",
    "name": "Azerbajdžan",
    "mapCountries": [
      "Azerbaijan"
    ],
    "aliases": []
  },
  {
    "id": 200084,
    "continent": "Asia",
    "name": "Bahrajn",
    "mapCountries": [
      "Bahrain"
    ],
    "aliases": []
  },
  {
    "id": 200085,
    "continent": "Asia",
    "name": "Bangladeš",
    "mapCountries": [
      "Bangladesh"
    ],
    "aliases": []
  },
  {
    "id": 200086,
    "continent": "Asia",
    "name": "Butan",
    "mapCountries": [
      "Bhutan"
    ],
    "aliases": []
  },
  {
    "id": 200087,
    "continent": "Asia",
    "name": "Brunej",
    "mapCountries": [
      "Brunei"
    ],
    "aliases": []
  },
  {
    "id": 200088,
    "continent": "Asia",
    "name": "Kambodža",
    "mapCountries": [
      "Cambodia"
    ],
    "aliases": []
  },
  {
    "id": 200089,
    "continent": "Asia",
    "name": "Kitajska",
    "mapCountries": [
      "China"
    ],
    "aliases": []
  },
  {
    "id": 200090,
    "continent": "Asia",
    "name": "Ciper",
    "mapCountries": [
      "Cyprus"
    ],
    "aliases": []
  },
  {
    "id": 200091,
    "continent": "Asia",
    "name": "Gruzija",
    "mapCountries": [
      "Georgia"
    ],
    "aliases": []
  },
  {
    "id": 200092,
    "continent": "Asia",
    "name": "Indija",
    "mapCountries": [
      "India"
    ],
    "aliases": []
  },
  {
    "id": 200093,
    "continent": "Asia",
    "name": "Indonezija",
    "mapCountries": [
      "Indonesia"
    ],
    "aliases": []
  },
  {
    "id": 200094,
    "continent": "Asia",
    "name": "Iran",
    "mapCountries": [
      "Iran"
    ],
    "aliases": []
  },
  {
    "id": 200095,
    "continent": "Asia",
    "name": "Irak",
    "mapCountries": [
      "Iraq"
    ],
    "aliases": []
  },
  {
    "id": 200096,
    "continent": "Asia",
    "name": "Izrael",
    "mapCountries": [
      "Israel"
    ],
    "aliases": []
  },
  {
    "id": 200097,
    "continent": "Asia",
    "name": "Japonska",
    "mapCountries": [
      "Japan"
    ],
    "aliases": []
  },
  {
    "id": 200098,
    "continent": "Asia",
    "name": "Jordanija",
    "mapCountries": [
      "Jordan"
    ],
    "aliases": []
  },
  {
    "id": 200099,
    "continent": "Asia",
    "name": "Kazahstan",
    "mapCountries": [
      "Kazakhstan"
    ],
    "aliases": []
  },
  {
    "id": 200100,
    "continent": "Asia",
    "name": "Kuvajt",
    "mapCountries": [
      "Kuwait"
    ],
    "aliases": []
  },
  {
    "id": 200101,
    "continent": "Asia",
    "name": "Kirgizistan",
    "mapCountries": [
      "Kyrgyzstan"
    ],
    "aliases": []
  },
  {
    "id": 200102,
    "continent": "Asia",
    "name": "Laos",
    "mapCountries": [
      "Laos"
    ],
    "aliases": []
  },
  {
    "id": 200103,
    "continent": "Asia",
    "name": "Libanon",
    "mapCountries": [
      "Lebanon"
    ],
    "aliases": []
  },
  {
    "id": 200104,
    "continent": "Asia",
    "name": "Malezija",
    "mapCountries": [
      "Malaysia"
    ],
    "aliases": []
  },
  {
    "id": 200105,
    "continent": "Asia",
    "name": "Mongolija",
    "mapCountries": [
      "Mongolia"
    ],
    "aliases": []
  },
  {
    "id": 200106,
    "continent": "Asia",
    "name": "Mjanmar",
    "mapCountries": [
      "Myanmar"
    ],
    "aliases": []
  },
  {
    "id": 200107,
    "continent": "Asia",
    "name": "Nepal",
    "mapCountries": [
      "Nepal"
    ],
    "aliases": []
  },
  {
    "id": 200108,
    "continent": "Asia",
    "name": "Severna Koreja",
    "mapCountries": [
      "North Korea"
    ],
    "aliases": []
  },
  {
    "id": 200109,
    "continent": "Asia",
    "name": "Oman",
    "mapCountries": [
      "Oman"
    ],
    "aliases": []
  },
  {
    "id": 200110,
    "continent": "Asia",
    "name": "Pakistan",
    "mapCountries": [
      "Pakistan"
    ],
    "aliases": []
  },
  {
    "id": 200111,
    "continent": "Asia",
    "name": "Palestina",
    "mapCountries": [
      "Palestine"
    ],
    "aliases": []
  },
  {
    "id": 200112,
    "continent": "Asia",
    "name": "Filipini",
    "mapCountries": [
      "Philippines"
    ],
    "aliases": []
  },
  {
    "id": 200113,
    "continent": "Asia",
    "name": "Katar",
    "mapCountries": [
      "Qatar"
    ],
    "aliases": []
  },
  {
    "id": 200114,
    "continent": "Asia",
    "name": "Rusija",
    "mapCountries": [
      "Russia"
    ],
    "aliases": []
  },
  {
    "id": 200115,
    "continent": "Asia",
    "name": "Saudova Arabija",
    "mapCountries": [
      "Saudi Arabia"
    ],
    "aliases": []
  },
  {
    "id": 200116,
    "continent": "Asia",
    "name": "Singapur",
    "mapCountries": [
      "Singapore"
    ],
    "aliases": []
  },
  {
    "id": 200117,
    "continent": "Asia",
    "name": "Južna Koreja",
    "mapCountries": [
      "South Korea"
    ],
    "aliases": []
  },
  {
    "id": 200118,
    "continent": "Asia",
    "name": "Šrilanka",
    "mapCountries": [
      "Sri Lanka"
    ],
    "aliases": []
  },
  {
    "id": 200119,
    "continent": "Asia",
    "name": "Sirija",
    "mapCountries": [
      "Syria"
    ],
    "aliases": []
  },
  {
    "id": 200120,
    "continent": "Asia",
    "name": "Tadžikistan",
    "mapCountries": [
      "Tajikistan"
    ],
    "aliases": []
  },
  {
    "id": 200121,
    "continent": "Asia",
    "name": "Tajska",
    "mapCountries": [
      "Thailand"
    ],
    "aliases": []
  },
  {
    "id": 200122,
    "continent": "Asia",
    "name": "Vzhodni Timor",
    "mapCountries": [
      "Timor-Leste"
    ],
    "aliases": []
  },
  {
    "id": 200123,
    "continent": "Asia",
    "name": "Turčija",
    "mapCountries": [
      "Turkey"
    ],
    "aliases": []
  },
  {
    "id": 200124,
    "continent": "Asia",
    "name": "Turkmenistan",
    "mapCountries": [
      "Turkmenistan"
    ],
    "aliases": []
  },
  {
    "id": 200125,
    "continent": "Asia",
    "name": "Združeni arabski emirati",
    "mapCountries": [
      "United Arab Emirates"
    ],
    "aliases": [
      "ZAE",
      "UAE"
    ]
  },
  {
    "id": 200126,
    "continent": "Asia",
    "name": "Uzbekistan",
    "mapCountries": [
      "Uzbekistan"
    ],
    "aliases": []
  },
  {
    "id": 200127,
    "continent": "Asia",
    "name": "Vietnam",
    "mapCountries": [
      "Vietnam"
    ],
    "aliases": []
  },
  {
    "id": 200128,
    "continent": "Asia",
    "name": "Jemen",
    "mapCountries": [
      "Yemen"
    ],
    "aliases": []
  },
  {
    "id": 200129,
    "continent": "South America",
    "name": "Argentina",
    "mapCountries": [
      "Argentina"
    ],
    "aliases": []
  },
  {
    "id": 200130,
    "continent": "South America",
    "name": "Bolivija",
    "mapCountries": [
      "Bolivia"
    ],
    "aliases": []
  },
  {
    "id": 200131,
    "continent": "South America",
    "name": "Brazilija",
    "mapCountries": [
      "Brazil"
    ],
    "aliases": []
  },
  {
    "id": 200132,
    "continent": "South America",
    "name": "Čile",
    "mapCountries": [
      "Chile"
    ],
    "aliases": []
  },
  {
    "id": 200133,
    "continent": "South America",
    "name": "Ekvador",
    "mapCountries": [
      "Ecuador"
    ],
    "aliases": []
  },
  {
    "id": 200134,
    "continent": "South America",
    "name": "Gvajana",
    "mapCountries": [
      "Guyana"
    ],
    "aliases": []
  },
  {
    "id": 200135,
    "continent": "South America",
    "name": "Kolumbija",
    "mapCountries": [
      "Colombia"
    ],
    "aliases": []
  },
  {
    "id": 200136,
    "continent": "South America",
    "name": "Paragvaj",
    "mapCountries": [
      "Paraguay"
    ],
    "aliases": []
  },
  {
    "id": 200137,
    "continent": "South America",
    "name": "Peru",
    "mapCountries": [
      "Peru"
    ],
    "aliases": []
  },
  {
    "id": 200138,
    "continent": "South America",
    "name": "Surinam",
    "mapCountries": [
      "Suriname"
    ],
    "aliases": []
  },
  {
    "id": 200139,
    "continent": "South America",
    "name": "Urugvaj",
    "mapCountries": [
      "Uruguay"
    ],
    "aliases": []
  },
  {
    "id": 200140,
    "continent": "South America",
    "name": "Venezuela",
    "mapCountries": [
      "Venezuela"
    ],
    "aliases": []
  },
  {
    "id": 200141,
    "continent": "Africa",
    "name": "Alžirija",
    "mapCountries": [
      "Algeria"
    ],
    "aliases": []
  },
  {
    "id": 200142,
    "continent": "Africa",
    "name": "Angola",
    "mapCountries": [
      "Angola"
    ],
    "aliases": []
  },
  {
    "id": 200143,
    "continent": "Africa",
    "name": "Benin",
    "mapCountries": [
      "Benin"
    ],
    "aliases": []
  },
  {
    "id": 200144,
    "continent": "Africa",
    "name": "Bocvana",
    "mapCountries": [
      "Botswana"
    ],
    "aliases": []
  },
  {
    "id": 200145,
    "continent": "Africa",
    "name": "Burkina Faso",
    "mapCountries": [
      "Burkina Faso"
    ],
    "aliases": []
  },
  {
    "id": 200146,
    "continent": "Africa",
    "name": "Burundi",
    "mapCountries": [
      "Burundi"
    ],
    "aliases": []
  },
  {
    "id": 200147,
    "continent": "Africa",
    "name": "Čad",
    "mapCountries": [
      "Chad"
    ],
    "aliases": []
  },
  {
    "id": 200148,
    "continent": "Africa",
    "name": "Džibuti",
    "mapCountries": [
      "Djibouti"
    ],
    "aliases": []
  },
  {
    "id": 200149,
    "continent": "Africa",
    "name": "Egipt",
    "mapCountries": [
      "Egypt"
    ],
    "aliases": []
  },
  {
    "id": 200150,
    "continent": "Africa",
    "name": "Ekvatorialna Gvineja",
    "mapCountries": [
      "Equatorial Guinea"
    ],
    "aliases": []
  },
  {
    "id": 200151,
    "continent": "Africa",
    "name": "Eritreja",
    "mapCountries": [
      "Eritrea"
    ],
    "aliases": []
  },
  {
    "id": 200152,
    "continent": "Africa",
    "name": "Esvatini",
    "mapCountries": [
      "Eswatini"
    ],
    "aliases": [
      "Svazi"
    ]
  },
  {
    "id": 200153,
    "continent": "Africa",
    "name": "Etiopija",
    "mapCountries": [
      "Ethiopia"
    ],
    "aliases": []
  },
  {
    "id": 200154,
    "continent": "Africa",
    "name": "Gabon",
    "mapCountries": [
      "Gabon"
    ],
    "aliases": []
  },
  {
    "id": 200155,
    "continent": "Africa",
    "name": "Gambija",
    "mapCountries": [
      "Gambia"
    ],
    "aliases": []
  },
  {
    "id": 200156,
    "continent": "Africa",
    "name": "Gana",
    "mapCountries": [
      "Ghana"
    ],
    "aliases": []
  },
  {
    "id": 200157,
    "continent": "Africa",
    "name": "Gvineja",
    "mapCountries": [
      "Guinea"
    ],
    "aliases": []
  },
  {
    "id": 200158,
    "continent": "Africa",
    "name": "Gvineja Bissau",
    "mapCountries": [
      "Guinea-Bissau"
    ],
    "aliases": []
  },
  {
    "id": 200159,
    "continent": "Africa",
    "name": "Južna Afrika",
    "mapCountries": [
      "South Africa"
    ],
    "aliases": []
  },
  {
    "id": 200160,
    "continent": "Africa",
    "name": "Južni Sudan",
    "mapCountries": [
      "South Sudan"
    ],
    "aliases": []
  },
  {
    "id": 200161,
    "continent": "Africa",
    "name": "Kamerun",
    "mapCountries": [
      "Cameroon"
    ],
    "aliases": []
  },
  {
    "id": 200162,
    "continent": "Africa",
    "name": "Kenija",
    "mapCountries": [
      "Kenya"
    ],
    "aliases": []
  },
  {
    "id": 200163,
    "continent": "Africa",
    "name": "Demokratična republika Kongo",
    "mapCountries": [
      "Democratic Republic of the Congo"
    ],
    "aliases": [
      "DR Kongo",
      "DRC"
    ]
  },
  {
    "id": 200164,
    "continent": "Africa",
    "name": "Republika Kongo",
    "mapCountries": [
      "Republic of the Congo"
    ],
    "aliases": []
  },
  {
    "id": 200165,
    "continent": "Africa",
    "name": "Lesoto",
    "mapCountries": [
      "Lesotho"
    ],
    "aliases": []
  },
  {
    "id": 200166,
    "continent": "Africa",
    "name": "Liberija",
    "mapCountries": [
      "Liberia"
    ],
    "aliases": []
  },
  {
    "id": 200167,
    "continent": "Africa",
    "name": "Libija",
    "mapCountries": [
      "Libya"
    ],
    "aliases": []
  },
  {
    "id": 200168,
    "continent": "Africa",
    "name": "Madagaskar",
    "mapCountries": [
      "Madagascar"
    ],
    "aliases": []
  },
  {
    "id": 200169,
    "continent": "Africa",
    "name": "Malavi",
    "mapCountries": [
      "Malawi"
    ],
    "aliases": []
  },
  {
    "id": 200170,
    "continent": "Africa",
    "name": "Mali",
    "mapCountries": [
      "Mali"
    ],
    "aliases": []
  },
  {
    "id": 200171,
    "continent": "Africa",
    "name": "Maroko",
    "mapCountries": [
      "Morocco"
    ],
    "aliases": []
  },
  {
    "id": 200172,
    "continent": "Africa",
    "name": "Mavretanija",
    "mapCountries": [
      "Mauritania"
    ],
    "aliases": []
  },
  {
    "id": 200173,
    "continent": "Africa",
    "name": "Mozambik",
    "mapCountries": [
      "Mozambique"
    ],
    "aliases": []
  },
  {
    "id": 200174,
    "continent": "Africa",
    "name": "Namibija",
    "mapCountries": [
      "Namibia"
    ],
    "aliases": []
  },
  {
    "id": 200175,
    "continent": "Africa",
    "name": "Niger",
    "mapCountries": [
      "Niger"
    ],
    "aliases": []
  },
  {
    "id": 200176,
    "continent": "Africa",
    "name": "Nigerija",
    "mapCountries": [
      "Nigeria"
    ],
    "aliases": []
  },
  {
    "id": 200177,
    "continent": "Africa",
    "name": "Ruanda",
    "mapCountries": [
      "Rwanda"
    ],
    "aliases": []
  },
  {
    "id": 200178,
    "continent": "Africa",
    "name": "Senegal",
    "mapCountries": [
      "Senegal"
    ],
    "aliases": []
  },
  {
    "id": 200179,
    "continent": "Africa",
    "name": "Sierra Leone",
    "mapCountries": [
      "Sierra Leone"
    ],
    "aliases": []
  },
  {
    "id": 200180,
    "continent": "Africa",
    "name": "Somalija",
    "mapCountries": [
      "Somalia"
    ],
    "aliases": []
  },
  {
    "id": 200181,
    "continent": "Africa",
    "name": "Srednjeafriška republika",
    "mapCountries": [
      "Central African Republic"
    ],
    "aliases": []
  },
  {
    "id": 200182,
    "continent": "Africa",
    "name": "Sudan",
    "mapCountries": [
      "Sudan"
    ],
    "aliases": []
  },
  {
    "id": 200183,
    "continent": "Africa",
    "name": "Tanzanija",
    "mapCountries": [
      "Tanzania"
    ],
    "aliases": []
  },
  {
    "id": 200184,
    "continent": "Africa",
    "name": "Togo",
    "mapCountries": [
      "Togo"
    ],
    "aliases": []
  },
  {
    "id": 200185,
    "continent": "Africa",
    "name": "Tunizija",
    "mapCountries": [
      "Tunisia"
    ],
    "aliases": []
  },
  {
    "id": 200186,
    "continent": "Africa",
    "name": "Uganda",
    "mapCountries": [
      "Uganda"
    ],
    "aliases": []
  },
  {
    "id": 200187,
    "continent": "Africa",
    "name": "Zambija",
    "mapCountries": [
      "Zambia"
    ],
    "aliases": []
  },
  {
    "id": 200188,
    "continent": "Africa",
    "name": "Zimbabve",
    "mapCountries": [
      "Zimbabwe"
    ],
    "aliases": []
  },
  {
    "id": 200189,
    "continent": "Africa",
    "name": "Slonokoščena obala",
    "mapCountries": [
      "Ivory Coast"
    ],
    "aliases": [
      "Côte d’Ivoire"
    ]
  }
];
