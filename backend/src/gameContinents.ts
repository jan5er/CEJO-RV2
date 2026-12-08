export const GAME_CONTINENTS = [
  "Africa",
  "Asia",
  "Europe",
  "North America",
  "South America",
  "Oceania",
] as const;

export type GameContinent = (typeof GAME_CONTINENTS)[number];

export const isGameContinent = (value: unknown): value is GameContinent =>
  typeof value === "string" &&
  (GAME_CONTINENTS as readonly string[]).includes(value);
