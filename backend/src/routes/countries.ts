import { asc, desc, eq } from "drizzle-orm";
import { Router } from "express";
import { db } from "../db/index.js";
import { climateStations, countryIndicator, countryStats } from "../db/schema.js";

export const countriesRouter = Router();

countriesRouter.get("/:code", async (req, res) => {
  const iso3 = req.params.code.toUpperCase();
  if (!/^[A-Z]{3}$/.test(iso3)) {
    res.status(400).json({ error: "Koda države mora biti iz treh črk (ISO 3166-1 alpha-3), npr. SVN" });
    return;
  }

  const [stats, stations] = await Promise.all([
    db
      .select({ indicator: countryStats.indicator, value: countryStats.value, year: countryStats.year })
      .from(countryStats)
      .where(eq(countryStats.iso3, iso3)),
    db
      .select()
      .from(climateStations)
      .where(eq(climateStations.iso3, iso3))
      .orderBy(desc(climateStations.capital), asc(climateStations.id)),
  ]);

  if (stats.length === 0 && stations.length === 0) {
    res.status(404).json({ error: `Za državo ${iso3} ni podatkov` });
    return;
  }

  const statsByIndicator = Object.fromEntries(
    countryIndicator.enumValues.map((indicator) => {
      const stat = stats.find((s) => s.indicator === indicator);
      return [indicator, stat ? { value: stat.value, year: stat.year } : null];
    }),
  );

  res.json({ iso3, stats: statsByIndicator, stations });
});
