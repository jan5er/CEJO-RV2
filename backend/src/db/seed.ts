import { readFileSync } from "node:fs";
import { notInArray, sql } from "drizzle-orm";
import { db, pool } from "./index.js";
import {
  climateStations,
  countryStats,
  guessCountries,
  questions,
  type NewClimateStation,
  type NewCountryStat,
} from "./schema.js";
import { seedGuessCountries } from "./seedGuessCountries.js";
import { seedQuestions } from "./seedQuestions.js";

// Obe datoteki ustvari tools/sandbox/build.py iz podatkov World Bank in Open-Meteo
const readData = <T>(file: string): T =>
  JSON.parse(readFileSync(new URL(`../data/${file}`, import.meta.url), "utf8")) as T;
const seedCountryStats = readData<NewCountryStat[]>("country-stats.json");
const seedClimateStations = readData<NewClimateStation[]>("climate-stations.json");

// Ob ponovnem zagonu obstoječa vprašanja posodobi in odstrani tista, ki jih ni več v seznamu
try {
  await db.transaction(async (tx) => {
    await tx.delete(questions).where(
      notInArray(
        questions.id,
        seedQuestions.map(({ id }) => id),
      ),
    );
    await tx
      .insert(questions)
      .values(seedQuestions)
      .onConflictDoUpdate({
        target: questions.id,
        set: {
          category: sql`excluded.category`,
          prompt: sql`excluded.prompt`,
          hint: sql`excluded.hint`,
          fact: sql`excluded.fact`,
          answer: sql`excluded.answer`,
          lng: sql`excluded.lng`,
          lat: sql`excluded.lat`,
          country: sql`excluded.country`,
        },
      });

    await tx.delete(guessCountries).where(
      notInArray(
        guessCountries.id,
        seedGuessCountries.map(({ id }) => id),
      ),
    );
    await tx
      .insert(guessCountries)
      .values(seedGuessCountries)
      .onConflictDoUpdate({
        target: guessCountries.id,
        set: {
          name: sql`excluded.name`,
          mapCountries: sql`excluded.map_countries`,
          aliases: sql`excluded.aliases`,
        },
      });

    // Nanje se nič ne sklicuje, zato jih je najlažje v celoti zamenjati
    await tx.delete(countryStats);
    await tx.insert(countryStats).values(seedCountryStats);

    await tx.delete(climateStations).where(
      notInArray(
        climateStations.id,
        seedClimateStations.map(({ id }) => id),
      ),
    );
    // Pred prvim uvozom iz Open-Meteo je seznam prazen, values() pa zahteva vsaj eno vrstico
    if (seedClimateStations.length > 0) {
      await tx
        .insert(climateStations)
        .values(seedClimateStations)
        .onConflictDoUpdate({
          target: climateStations.id,
          set: {
            iso3: sql`excluded.iso3`,
            name: sql`excluded.name`,
            capital: sql`excluded.capital`,
            lat: sql`excluded.lat`,
            lng: sql`excluded.lng`,
            elevation: sql`excluded.elevation`,
            periodStart: sql`excluded.period_start`,
            periodEnd: sql`excluded.period_end`,
            temperature: sql`excluded.temperature`,
            precipitation: sql`excluded.precipitation`,
          },
        });
    }
  });

  const count = await db.$count(questions);
  const countryCount = await db.$count(guessCountries);
  const statCount = await db.$count(countryStats);
  const stationCount = await db.$count(climateStations);
  console.log(
    `Seed uspešen, vprašanj v bazi: ${count}, držav za ugibanje: ${countryCount}, kazalnikov držav: ${statCount}, klimatskih postaj: ${stationCount}`,
  );
} catch (error) {
  console.error("Seed ni uspel:", error instanceof Error ? error.message : error);
  console.error("Ali baza teče (docker compose up -d db) in ali so migracije izvedene (npm run db:migrate)?");
  process.exitCode = 1;
} finally {
  await pool.end();
}
