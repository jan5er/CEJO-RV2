import { GameContinents } from "@/app/useGame";
import type {
  CheckCountryGuess,
  CountryGuessFeedback,
  CountryGuessGame,
  CountryGuessResult,
  CountryGuessRound,
} from "./types";

const QUESTIONS_PER_GAME = 10;

type MockCountry = {
  id: number;
  name: string;
  // Imena držav v europe.geo.json. Ciper je tam razdeljen na tri dele.
  mapCountries: string[];
  aliases?: string[];
};

// Mikrodržave (Monako, Vatikan, San Marino, Lihtenštajn) so na zemljevidu premajhne za označevanje
const MOCK_COUNTRIES_EUROPE: readonly MockCountry[] = [
  { id: 1, name: "Albanija", mapCountries: ["Albania"] },
  { id: 2, name: "Andora", mapCountries: ["Andorra"] },
  { id: 3, name: "Avstrija", mapCountries: ["Austria"] },
  { id: 4, name: "Belgija", mapCountries: ["Belgium"] },
  { id: 5, name: "Belorusija", mapCountries: ["Belarus"], aliases: ["Belarus"] },
  { id: 6, name: "Bolgarija", mapCountries: ["Bulgaria"] },
  { id: 7, name: "Bosna in Hercegovina", mapCountries: ["Bosnia and Herzegovina"], aliases: ["BiH", "Bosna"] },
  {
    id: 8,
    name: "Ciper",
    mapCountries: ["Cyprus", "Northern Cyprus", "Cyprus No Mans Area"],
  },
  { id: 9, name: "Črna gora", mapCountries: ["Montenegro"] },
  { id: 10, name: "Češka", mapCountries: ["Czechia"], aliases: ["Češka republika"] },
  { id: 11, name: "Danska", mapCountries: ["Denmark"] },
  { id: 12, name: "Estonija", mapCountries: ["Estonia"] },
  { id: 13, name: "Finska", mapCountries: ["Finland"] },
  { id: 14, name: "Francija", mapCountries: ["France"] },
  { id: 15, name: "Grčija", mapCountries: ["Greece"] },
  { id: 16, name: "Hrvaška", mapCountries: ["Croatia"] },
  { id: 17, name: "Irska", mapCountries: ["Ireland"] },
  { id: 18, name: "Islandija", mapCountries: ["Iceland"] },
  { id: 19, name: "Italija", mapCountries: ["Italy"] },
  { id: 20, name: "Kosovo", mapCountries: ["Kosovo"] },
  { id: 21, name: "Latvija", mapCountries: ["Latvia"] },
  { id: 22, name: "Litva", mapCountries: ["Lithuania"] },
  { id: 23, name: "Luksemburg", mapCountries: ["Luxembourg"] },
  { id: 24, name: "Madžarska", mapCountries: ["Hungary"] },
  { id: 25, name: "Malta", mapCountries: ["Malta"] },
  { id: 26, name: "Moldavija", mapCountries: ["Moldova"], aliases: ["Moldova"] },
  { id: 27, name: "Nemčija", mapCountries: ["Germany"] },
  { id: 28, name: "Nizozemska", mapCountries: ["Netherlands"], aliases: ["Holandija"] },
  { id: 29, name: "Norveška", mapCountries: ["Norway"] },
  { id: 30, name: "Poljska", mapCountries: ["Poland"] },
  { id: 31, name: "Portugalska", mapCountries: ["Portugal"] },
  { id: 32, name: "Romunija", mapCountries: ["Romania"] },
  { id: 33, name: "Rusija", mapCountries: ["Russia"], aliases: ["Ruska federacija"] },
  { id: 34, name: "Severna Makedonija", mapCountries: ["North Macedonia"], aliases: ["Makedonija"] },
  { id: 35, name: "Slovaška", mapCountries: ["Slovakia"] },
  { id: 36, name: "Slovenija", mapCountries: ["Slovenia"] },
  { id: 37, name: "Srbija", mapCountries: ["Republic of Serbia"] },
  { id: 38, name: "Španija", mapCountries: ["Spain"] },
  { id: 39, name: "Švedska", mapCountries: ["Sweden"] },
  { id: 40, name: "Švica", mapCountries: ["Switzerland"] },
  { id: 41, name: "Turčija", mapCountries: ["Turkey"] },
  { id: 42, name: "Ukrajina", mapCountries: ["Ukraine"] },
  {
    id: 43,
    name: "Združeno kraljestvo",
    mapCountries: ["United Kingdom"],
    aliases: ["Velika Britanija", "VB"],
  },
];

const MOCK_COUNTRIES_OCEANIA: readonly MockCountry[] = [
  { id: 1, name: "Avstralija", mapCountries: ["Australia"] },
  { id: 2, name: "Fidži", mapCountries: ["Fiji"] },
  { id: 3, name: "Kiribati", mapCountries: ["Kiribati"] },
  { id: 4, name: "Marshallovi otoki", mapCountries: ["Marshall Islands"] },
  { id: 5, name: "Mikronezija", mapCountries: ["Federated States of Micronesia"], aliases: ["FSM"] },
  { id: 6, name: "Nauru", mapCountries: ["Nauru"] },
  { id: 7, name: "Nova Zelandija", mapCountries: ["New Zealand"] },
  { id: 8, name: "Palau", mapCountries: ["Palau"] },
  { id: 9, name: "Papua Nova Gvineja", mapCountries: ["Papua New Guinea"], aliases: ["PNG"] },
  { id: 10, name: "Samoa", mapCountries: ["Samoa"] },
  { id: 11, name: "Salomonovi otoki", mapCountries: ["Solomon Islands"] },
  { id: 12, name: "Tonga", mapCountries: ["Tonga"] },
  { id: 13, name: "Tuvalu", mapCountries: ["Tuvalu"] },
  { id: 14, name: "Vanuatu", mapCountries: ["Vanuatu"] }
];

const MOCK_COUNTRIES_NORTH_AMERICA: readonly MockCountry[] = [
  { id: 1, name: "Antigva in Barbuda", mapCountries: ["Antigua and Barbuda"] },
  { id: 2, name: "Bahami", mapCountries: ["Bahamas"] },
  { id: 3, name: "Barbados", mapCountries: ["Barbados"] },
  { id: 4, name: "Belize", mapCountries: ["Belize"] },
  { id: 5, name: "Dominika", mapCountries: ["Dominica"] },
  { id: 6, name: "Dominikanska republika", mapCountries: ["Dominican Republic"] },
  { id: 7, name: "Grenada", mapCountries: ["Grenada"] },
  { id: 8, name: "Gvatemala", mapCountries: ["Guatemala"] },
  { id: 9, name: "Haiti", mapCountries: ["Haiti"] },
  { id: 10, name: "Honduras", mapCountries: ["Honduras"] },
  { id: 11, name: "Jamajka", mapCountries: ["Jamaica"] },
  { id: 12, name: "Kanada", mapCountries: ["Canada"] },
  { id: 13, name: "Kostarika", mapCountries: ["Costa Rica"] },
  { id: 14, name: "Kuba", mapCountries: ["Cuba"] },
  { id: 15, name: "Mehika", mapCountries: ["Mexico"] },
  { id: 16, name: "Nikaragva", mapCountries: ["Nicaragua"] },
  { id: 17, name: "Panama", mapCountries: ["Panama"] },
  { id: 18, name: "Salvador", mapCountries: ["El Salvador"] },
  { id: 19, name: "Saint Kitts in Nevis", mapCountries: ["Saint Kitts and Nevis"] },
  { id: 20, name: "Saint Lucia", mapCountries: ["Saint Lucia"] },
  { id: 21, name: "Saint Vincent in Grenadini", mapCountries: ["Saint Vincent and the Grenadines"] },
  { id: 22, name: "Trinidad in Tobago", mapCountries: ["Trinidad and Tobago"] },
  { id: 23, name: "Združene države Amerike", mapCountries: ["United States of America"], aliases: ["ZDA", "USA", "US"] },
];

// Majhne azijske države (Maldivi) so na zemljevidu premajhne za označevanje.
const MOCK_COUNTRIES_ASIA: readonly MockCountry[] = [
  { id: 1, name: "Afganistan", mapCountries: ["Afghanistan"] },
  { id: 2, name: "Armenija", mapCountries: ["Armenia"] },
  { id: 3, name: "Azerbajdžan", mapCountries: ["Azerbaijan"] },
  { id: 4, name: "Bahrajn", mapCountries: ["Bahrain"] },
  { id: 5, name: "Bangladeš", mapCountries: ["Bangladesh"] },
  { id: 6, name: "Butan", mapCountries: ["Bhutan"] },
  { id: 7, name: "Brunej", mapCountries: ["Brunei"] },
  { id: 8, name: "Kambodža", mapCountries: ["Cambodia"] },
  { id: 9, name: "Kitajska", mapCountries: ["China"] },
  { id: 10, name: "Ciper", mapCountries: ["Cyprus"] },
  { id: 11, name: "Gruzija", mapCountries: ["Georgia"] },
  { id: 12, name: "Indija", mapCountries: ["India"] },
  { id: 13, name: "Indonezija", mapCountries: ["Indonesia"] },
  { id: 14, name: "Iran", mapCountries: ["Iran"] },
  { id: 15, name: "Irak", mapCountries: ["Iraq"] },
  { id: 16, name: "Izrael", mapCountries: ["Israel"] },
  { id: 17, name: "Japonska", mapCountries: ["Japan"] },
  { id: 18, name: "Jordanija", mapCountries: ["Jordan"] },
  { id: 19, name: "Kazahstan", mapCountries: ["Kazakhstan"] },
  { id: 20, name: "Kuvajt", mapCountries: ["Kuwait"] },
  { id: 21, name: "Kirgizistan", mapCountries: ["Kyrgyzstan"] },
  { id: 22, name: "Laos", mapCountries: ["Laos"] },
  { id: 23, name: "Libanon", mapCountries: ["Lebanon"] },
  { id: 24, name: "Malezija", mapCountries: ["Malaysia"] },
  { id: 26, name: "Mongolija", mapCountries: ["Mongolia"] },
  { id: 27, name: "Mjanmar", mapCountries: ["Myanmar"] },
  { id: 28, name: "Nepal", mapCountries: ["Nepal"] },
  { id: 29, name: "Severna Koreja", mapCountries: ["North Korea"] },
  { id: 30, name: "Oman", mapCountries: ["Oman"] },
  { id: 31, name: "Pakistan", mapCountries: ["Pakistan"] },
  { id: 32, name: "Palestina", mapCountries: ["Palestine"] },
  { id: 33, name: "Filipini", mapCountries: ["Philippines"] },
  { id: 34, name: "Katar", mapCountries: ["Qatar"] },
  { id: 35, name: "Rusija", mapCountries: ["Russia"] },
  { id: 36, name: "Saudova Arabija", mapCountries: ["Saudi Arabia"] },
  { id: 37, name: "Singapur", mapCountries: ["Singapore"] },
  { id: 38, name: "Južna Koreja", mapCountries: ["South Korea"] },
  { id: 39, name: "Šrilanka", mapCountries: ["Sri Lanka"] },
  { id: 40, name: "Sirija", mapCountries: ["Syria"] },
  { id: 41, name: "Tadžikistan", mapCountries: ["Tajikistan"] },
  { id: 42, name: "Tajska", mapCountries: ["Thailand"] },
  { id: 43, name: "Vzhodni Timor", mapCountries: ["Timor-Leste"] },
  { id: 44, name: "Turčija", mapCountries: ["Turkey"] },
  { id: 45, name: "Turkmenistan", mapCountries: ["Turkmenistan"] },
  { id: 46, name: "Združeni arabski emirati", mapCountries: ["United Arab Emirates"], aliases: ["ZAE", "UAE"] },
  { id: 47, name: "Uzbekistan", mapCountries: ["Uzbekistan"] },
  { id: 48, name: "Vietnam", mapCountries: ["Vietnam"] },
  { id: 49, name: "Jemen", mapCountries: ["Yemen"] },
];

const MOCK_COUNTRIES_SOUTH_AMERICA: readonly MockCountry[] = [
  { id: 1, name: "Argentina", mapCountries: ["Argentina"] },
  { id: 2, name: "Bolivija", mapCountries: ["Bolivia"] },
  { id: 3, name: "Brazilija", mapCountries: ["Brazil"] },
  { id: 4, name: "Čile", mapCountries: ["Chile"] },
  { id: 5, name: "Ekvador", mapCountries: ["Ecuador"] },
  { id: 6, name: "Gvajana", mapCountries: ["Guyana"] },
  { id: 7, name: "Kolumbija", mapCountries: ["Colombia"] },
  { id: 8, name: "Paragvaj", mapCountries: ["Paraguay"] },
  { id: 9, name: "Peru", mapCountries: ["Peru"] },
  { id: 10, name: "Surinam", mapCountries: ["Suriname"] },
  { id: 11, name: "Urugvaj", mapCountries: ["Uruguay"] },
  { id: 12, name: "Venezuela", mapCountries: ["Venezuela"] },
];

// Majhne afriške otoške države (Zelenortski otoki, Sejšeli, Komori, Mavricij, Sao Tome in Principe) so na zemljevidu premajhne za označevanje.
const MOCK_COUNTRIES_AFRICA: readonly MockCountry[] = [
  { id: 1, name: "Alžirija", mapCountries: ["Algeria"] },
  { id: 2, name: "Angola", mapCountries: ["Angola"] },
  { id: 3, name: "Benin", mapCountries: ["Benin"] },
  { id: 4, name: "Bocvana", mapCountries: ["Botswana"] },
  { id: 5, name: "Burkina Faso", mapCountries: ["Burkina Faso"] },
  { id: 6, name: "Burundi", mapCountries: ["Burundi"] },
  { id: 7, name: "Čad", mapCountries: ["Chad"] },
  { id: 8, name: "Džibuti", mapCountries: ["Djibouti"] },
  { id: 9, name: "Egipt", mapCountries: ["Egypt"] },
  { id: 10, name: "Ekvatorialna Gvineja", mapCountries: ["Equatorial Guinea"] },
  { id: 11, name: "Eritreja", mapCountries: ["Eritrea"] },
  { id: 12, name: "Esvatini", mapCountries: ["Eswatini"], aliases: ["Svazi"] },
  { id: 13, name: "Etiopija", mapCountries: ["Ethiopia"] },
  { id: 14, name: "Gabon", mapCountries: ["Gabon"] },
  { id: 15, name: "Gambija", mapCountries: ["Gambia"] },
  { id: 16, name: "Gana", mapCountries: ["Ghana"] },
  { id: 17, name: "Gvineja", mapCountries: ["Guinea"] },
  { id: 18, name: "Gvineja Bissau", mapCountries: ["Guinea-Bissau"] },
  { id: 19, name: "Južna Afrika", mapCountries: ["South Africa"] },
  { id: 20, name: "Južni Sudan", mapCountries: ["South Sudan"] },
  { id: 21, name: "Kamerun", mapCountries: ["Cameroon"] },
  { id: 22, name: "Kenija", mapCountries: ["Kenya"] },
  { id: 24, name: "Demokratična republika Kongo", mapCountries: ["Democratic Republic of the Congo"], aliases: ["DR Kongo", "DRC"] },
  { id: 25, name: "Republika Kongo", mapCountries: ["Republic of the Congo"] },
  { id: 26, name: "Lesoto", mapCountries: ["Lesotho"] },
  { id: 27, name: "Liberija", mapCountries: ["Liberia"] },
  { id: 28, name: "Libija", mapCountries: ["Libya"] },
  { id: 29, name: "Madagaskar", mapCountries: ["Madagascar"] },
  { id: 30, name: "Malavi", mapCountries: ["Malawi"] },
  { id: 31, name: "Mali", mapCountries: ["Mali"] },
  { id: 32, name: "Maroko", mapCountries: ["Morocco"] },
  { id: 33, name: "Mavretanija", mapCountries: ["Mauritania"] },
  { id: 35, name: "Mozambik", mapCountries: ["Mozambique"] },
  { id: 36, name: "Namibija", mapCountries: ["Namibia"] },
  { id: 37, name: "Niger", mapCountries: ["Niger"] },
  { id: 38, name: "Nigerija", mapCountries: ["Nigeria"] },
  { id: 39, name: "Ruanda", mapCountries: ["Rwanda"] },
  { id: 42, name: "Senegal", mapCountries: ["Senegal"] },
  { id: 43, name: "Sierra Leone", mapCountries: ["Sierra Leone"] },
  { id: 44, name: "Somalija", mapCountries: ["Somalia"] },
  { id: 45, name: "Srednjeafriška republika", mapCountries: ["Central African Republic"] },
  { id: 46, name: "Sudan", mapCountries: ["Sudan"] },
  { id: 47, name: "Tanzanija", mapCountries: ["Tanzania"] },
  { id: 48, name: "Togo", mapCountries: ["Togo"] },
  { id: 49, name: "Tunizija", mapCountries: ["Tunisia"] },
  { id: 50, name: "Uganda", mapCountries: ["Uganda"] },
  { id: 51, name: "Zambija", mapCountries: ["Zambia"] },
  { id: 52, name: "Zimbabve", mapCountries: ["Zimbabwe"] },
  { id: 53, name: "Slonokoščena obala", mapCountries: ["Ivory Coast"], aliases: ["Côte d’Ivoire"] },
];

// Velike črke, strešice in odvečni presledki ne štejejo kot napaka
const normalizeAnswer = (answer: string) =>
  answer
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

const shuffled = <T,>(items: readonly T[]): T[] => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

type MockGame = {
  countries: MockCountry[];
  rounds: CountryGuessResult["rounds"];
  lastAnswer: string | null;
  startedAt: number;
  pausedAt: number | null;
  pausedMs: number;
  finishedAt: number | null;
};

const mockGames = new Map<string, MockGame>();
let lastMockGameId = 0;

const findGame = (gameId: string): MockGame => {
  const game = mockGames.get(gameId);
  if (!game) {
    throw new RangeError(`Mock game ${gameId} does not exist.`);
  }
  return game;
};

const endRound = (game: MockGame, country: MockCountry, isCorrect: boolean): CountryGuessFeedback => {
  game.rounds.push({
    questionId: country.id,
    correctAnswer: country.name,
    submittedAnswer: game.lastAnswer,
    isCorrect,
  });
  game.lastAnswer = null;
  const finished = game.rounds.length === game.countries.length;
  if (finished) {
    game.finishedAt = Date.now();
  }
  return { isCorrect, correctAnswer: country.name, finished };
};

const currentCountry = (game: MockGame, questionId: number): MockCountry => {
  const country = game.countries[game.rounds.length];
  if (game.finishedAt !== null || game.pausedAt !== null || country?.id !== questionId) {
    throw new RangeError(`Mock country ${questionId} is not the current question.`);
  }
  return country;
};

export const createMockCountryGuessGame = async (continent: GameContinents): Promise<CountryGuessGame> => {
  const id = String(++lastMockGameId);

  //TODO: Tole mora iti še na backend zato da je lahka pol NEXT_PUBLIC_USE_MOCK_QUESTIONS=false
  let mockCountries: readonly MockCountry[] = [];
  switch (continent) {
    case "Africa":
      mockCountries = MOCK_COUNTRIES_AFRICA;
      break;
    case "Asia":
      mockCountries = MOCK_COUNTRIES_ASIA;
      break;
    case "Europe":
      mockCountries = MOCK_COUNTRIES_EUROPE;
      break;
    case "North America":
      mockCountries = MOCK_COUNTRIES_NORTH_AMERICA;
      break;
    case "South America":
      mockCountries = MOCK_COUNTRIES_SOUTH_AMERICA;
      break;
    case "Oceania":
      mockCountries = MOCK_COUNTRIES_OCEANIA;
      break;
  }

  const countries = shuffled(mockCountries).slice(0, QUESTIONS_PER_GAME);
  mockGames.set(id, {
    countries,
    rounds: [],
    lastAnswer: null,
    startedAt: Date.now(),
    pausedAt: null,
    pausedMs: 0,
    finishedAt: null,
  });
  return {
    id,
    questions: countries.map(({ id: questionId, mapCountries }) => ({
      id: questionId,
      prompt: "Katera država je označena?",
      hint: "",
      fact: "",
      mapCountries,
    })),
  };
};

export const checkMockCountryGuess = async ({
  gameId,
  questionId,
  answer,
}: CheckCountryGuess): Promise<CountryGuessFeedback> => {
  const game = findGame(gameId);
  const country = currentCountry(game, questionId);
  game.lastAnswer = answer;
  const accepted = [country.name, ...(country.aliases ?? [])].map(normalizeAnswer);
  return accepted.includes(normalizeAnswer(answer))
    ? endRound(game, country, true)
    : { isCorrect: false, correctAnswer: null, finished: false };
};

export const skipMockCountry = async ({ gameId, questionId }: CountryGuessRound): Promise<CountryGuessFeedback> => {
  const game = findGame(gameId);
  return endRound(game, currentCountry(game, questionId), false);
};

export const pauseMockCountryGuessGame = async (gameId: string): Promise<void> => {
  const game = findGame(gameId);
  game.pausedAt ??= Date.now();
};

export const resumeMockCountryGuessGame = async (gameId: string): Promise<void> => {
  const game = findGame(gameId);
  if (game.pausedAt !== null) {
    game.pausedMs += Date.now() - game.pausedAt;
    game.pausedAt = null;
  }
};

export const finishMockCountryGuessGame = async (gameId: string): Promise<CountryGuessResult> => {
  const game = findGame(gameId);
  await resumeMockCountryGuessGame(gameId);
  game.finishedAt ??= Date.now();
  return {
    hits: game.rounds.filter(({ isCorrect }) => isCorrect).length,
    totalQuestions: game.countries.length,
    elapsedMs: game.finishedAt - game.startedAt - game.pausedMs,
    rounds: game.rounds,
  };
};
