import { GameContinents } from '@/app/useGame';
import type {
  Feature,
  FeatureCollection,
  GeoJsonProperties,
  Geometry,
  Position,
} from 'geojson';

export interface LngLat {
  lng: number;
  lat: number;
}

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegistrationData extends LoginData {
  username: string;
}

export interface LeaderboardEntry {
  name: string;
  score: number;
  rank: number;
}

export interface Question {
  id: number;
  prompt: string;
  hint: string;
  fact: string;
  locationName?: string;
}

export interface CheckQuestionAnswer {
  questionId: number;
  answer: LngLat;
  continent: GameContinents;
}

export interface QuestionAnswerFeedback {
  correctAnswer: LngLat;
  correctness: 'yes' | 'no' | 'partially';
  points: number;
  distanceKm: number;
}

export interface CountryGuessQuestion extends Question {
  mapCountries: string[];
}

export interface CountryGuessGame {
  id: string;
  questions: CountryGuessQuestion[];
}

export interface CountryGuessRound {
  gameId: string;
  questionId: number;
}

export interface CheckCountryGuess extends CountryGuessRound {
  answer: string;
}

export interface CountryGuessFeedback {
  isCorrect: boolean;
  // Strežnik ime razkrije šele, ko je država uganjena ali preskočena
  correctAnswer: string | null;
  finished: boolean;
}

export interface CountryGuessResult {
  hits: number;
  totalQuestions: number;
  elapsedMs: number;
  rounds: {
    questionId: number;
    correctAnswer: string;
    submittedAnswer: string | null;
    isCorrect: boolean;
  }[];
}

export enum QuestionType {
  COUNTRIES = 'countries',
  CITIES = 'cities',
}

export type GeoJsonPosition = Position;
export type GeoJsonGeometry = Geometry;
export type GeoJsonFeature = Feature<Geometry, GeoJsonProperties>;
export type MapGeoData = FeatureCollection<Geometry, GeoJsonProperties>;

export interface MaturaAnswerItem {
  points: number;
  text: string;
}

export interface MaturaQuestion {
  id: string;
  year: number;
  season: 'spomladanski' | 'jesenski';
  term: number;
  date: string | null;
  pola: number;
  number: number;
  section: string;
  points: number;
  prompt: string;
  images: string[];
  sources: string[];
  answer: MaturaAnswerItem[];
  notes: string;
  categories: { topics: string[]; regions: string[] };
}

export interface MaturaCategory {
  id: string;
  name: string;
  count: number;
}

export interface MaturaCategories {
  total: number;
  sessions: number;
  topics: MaturaCategory[];
  regions: MaturaCategory[];
}

export interface MaturaQuestionsRequest {
  count: number;
  topics: string[];
  regions: string[];
}

export interface MaturaQuestionsResponse {
  available: number;
  questions: MaturaQuestion[];
}

export interface MaturaResultInput {
  questionId: string;
  points: number;
  // Sekunde od prikaza naloge do razkritja rešitve
  seconds: number;
}

export interface MaturaSaveRequest {
  topics: string[];
  regions: string[];
  results: MaturaResultInput[];
}

export interface MaturaBreakdownRow {
  id: string;
  name: string;
  earned: number;
  possible: number;
  tasks: number;
  seconds: number;
}

export interface MaturaStats {
  totals: { sessions: number; earned: number; possible: number; seconds: number; tasks: number };
  recent: {
    id: string;
    finishedAt: string;
    pointsEarned: number;
    pointsPossible: number;
    durationSeconds: number;
  }[];
  topics: MaturaBreakdownRow[];
  regions: MaturaBreakdownRow[];
}

export type CountryIndicator = 'population' | 'gdp_per_capita' | 'area' | 'population_density';

export interface CountryStat {
  value: number;
  year: number;
}

export interface ClimateStationSummary {
  id: number;
  iso3: string;
  name: string;
  capital: boolean;
  lat: number;
  lng: number;
}

export interface ClimateStation extends ClimateStationSummary {
  elevation: number;
  periodStart: number;
  periodEnd: number;
  temperature: number[];
  precipitation: number[];
}

export interface CountryData {
  iso3: string;
  stats: Record<CountryIndicator, CountryStat | null>;
  stations: ClimateStation[];
}

export interface IndicatorValue extends CountryStat {
  iso3: string;
}
