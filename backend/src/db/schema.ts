import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  char,
  doublePrecision,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: varchar("email", { length: 255 }).notNull(),
    username: varchar("username", { length: 50 }).notNull(),
    // Nikoli gesla, samo hash (bcrypt ali argon2), ki ga naredi API ob registraciji
    passwordHash: text("password_hash").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  // Unikatnost ne loči velikih in malih črk, da Luka@... in luka@... nista dva računa
  (t) => [
    uniqueIndex("users_email_lower_idx").on(sql`lower(${t.email})`),
    uniqueIndex("users_username_lower_idx").on(sql`lower(${t.username})`),
  ],
);

export const questionCategory = pgEnum("question_category", [
  "capitals",
  "countries",
  "cities",
  "landforms",
  "seas",
  "islands",
  "lakes",
  "rivers",
  "basins",
  "guess_country",
]);

export const questions = pgTable("questions", {
  // Brez samodejnega štetja, ker seed določi stalne številke vprašanj
  id: integer("id").primaryKey(),
  category: questionCategory("category").notNull(),
  prompt: text("prompt").notNull(),
  hint: text("hint").notNull(),
  fact: text("fact").notNull(),
  // Besedilni odgovor, samo pri vprašanjih iz kategorije guess_country
  answer: text("answer"),
  // Pravilni odgovor, ki ga API razkrije šele po oddanem odgovoru
  lng: doublePrecision("lng").notNull(),
  lat: doublePrecision("lat").notNull(),
  // Ime v europe.geo.json, nastavljeno samo, ko je odgovor država
  country: text("country"),
});

export const guessCountries = pgTable("guess_countries", {
  // Brez samodejnega štetja, ker seed določi stalne številke držav
  id: integer("id").primaryKey(),
  name: text("name").notNull(),
  // Imena v europe.geo.json, nekatere države so tam razdeljene na več delov
  mapCountries: text("map_countries").array().notNull(),
  // Druga sprejeta imena poleg name
  aliases: text("aliases").array().notNull().default(sql`'{}'::text[]`),
});

export const countryGuessGames = pgTable("country_guess_games", {
  id: uuid("id").primaryKey().defaultRandom(),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
  // Nastavljen, dokler je igra začasno ustavljena
  pausedAt: timestamp("paused_at", { withTimezone: true }),
  // Skupen čas prejšnjih pavz, ki se ne šteje v čas igre
  pausedMs: integer("paused_ms").notNull().default(0),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
});

export const countryGuessRoundStatus = pgEnum("country_guess_round_status", ["pending", "correct", "skipped"]);

export const countryGuessRounds = pgTable(
  "country_guess_rounds",
  {
    gameId: uuid("game_id")
      .notNull()
      .references(() => countryGuessGames.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    countryId: integer("country_id")
      .notNull()
      .references(() => guessCountries.id, { onDelete: "cascade" }),
    status: countryGuessRoundStatus("status").notNull().default("pending"),
    // Pravilen ali zadnji napačen odgovor igralca
    lastAnswer: text("last_answer"),
  },
  (t) => [primaryKey({ columns: [t.gameId, t.position] })],
);

// Končana vadba v načinu Matura (shranjena samo za prijavljene uporabnike)
export const maturaSessions = pgTable("matura_sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  finishedAt: timestamp("finished_at", { withTimezone: true }).notNull().defaultNow(),
  pointsEarned: integer("points_earned").notNull(),
  pointsPossible: integer("points_possible").notNull(),
  // Skupen čas vadbe v sekundah (vsota časov po nalogah)
  durationSeconds: integer("duration_seconds").notNull().default(0),
  // Izbrani filtri ob začetku vadbe; prazno pomeni brez filtra
  topicFilter: text("topic_filter").array().notNull().default(sql`'{}'::text[]`),
  regionFilter: text("region_filter").array().notNull().default(sql`'{}'::text[]`),
});

export const maturaResults = pgTable(
  "matura_results",
  {
    sessionId: uuid("session_id")
      .notNull()
      .references(() => maturaSessions.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    // Številka naloge iz matura.json, npr. M251-1-p1-n4
    questionId: text("question_id").notNull(),
    pointsEarned: integer("points_earned").notNull(),
    pointsPossible: integer("points_possible").notNull(),
    // Čas od prikaza naloge do razkritja rešitve
    seconds: integer("seconds").notNull().default(0),
    // Kopija kategorij ob oddaji, da statistika ostane enaka, če se pravila razvrščanja spremenijo
    topics: text("topics").array().notNull(),
    regions: text("regions").array().notNull(),
  },
  (t) => [primaryKey({ columns: [t.sessionId, t.position] })],
);

export const countryIndicator = pgEnum("country_indicator", [
  "population",
  "gdp_per_capita",
  "area",
  "population_density",
]);

export const countryStats = pgTable(
  "country_stats",
  {
    iso3: char("iso3", { length: 3 }).notNull(),
    indicator: countryIndicator("indicator").notNull(),
    value: doublePrecision("value").notNull(),
    year: integer("year").notNull(),
  },
  (t) => [primaryKey({ columns: [t.iso3, t.indicator] })],
);

export const climateStations = pgTable(
  "climate_stations",
  {
    // Brez samodejnega štetja, ker številke določi uvozna skripta in ostanejo enake ob razširitvi
    id: integer("id").primaryKey(),
    iso3: char("iso3", { length: 3 }).notNull(),
    name: text("name").notNull(),
    capital: boolean("capital").notNull().default(false),
    lat: doublePrecision("lat").notNull(),
    lng: doublePrecision("lng").notNull(),
    elevation: integer("elevation").notNull(),
    periodStart: integer("period_start").notNull(),
    periodEnd: integer("period_end").notNull(),
    temperature: doublePrecision("temperature").array().notNull(),
    precipitation: doublePrecision("precipitation").array().notNull(),
  },
  (t) => [
    index("climate_stations_iso3_idx").on(t.iso3),
    check("climate_stations_temperature_months", sql`array_length(${t.temperature}, 1) = 12`),
    check("climate_stations_precipitation_months", sql`array_length(${t.precipitation}, 1) = 12`),
  ],
);

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Question = typeof questions.$inferSelect;
export type NewQuestion = typeof questions.$inferInsert;
export type NewGuessCountry = typeof guessCountries.$inferInsert;
export type CountryStat = typeof countryStats.$inferSelect;
export type NewCountryStat = typeof countryStats.$inferInsert;
export type ClimateStation = typeof climateStations.$inferSelect;
export type NewClimateStation = typeof climateStations.$inferInsert;
