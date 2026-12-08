import { asc, eq } from "drizzle-orm";
import { Router } from "express";
import { db } from "../db/index.js";
import { countryIndicator, countryStats } from "../db/schema.js";

type Indicator = (typeof countryIndicator.enumValues)[number];

const isIndicator = (value: unknown): value is Indicator =>
  typeof value === "string" && (countryIndicator.enumValues as readonly string[]).includes(value);

export const statsRouter = Router();

statsRouter.get("/", async (req, res) => {
  const { indicator } = req.query;
  if (!isIndicator(indicator)) {
    res.status(400).json({ error: `Parameter indicator mora biti eden od: ${countryIndicator.enumValues.join(", ")}` });
    return;
  }

  const rows = await db
    .select({ iso3: countryStats.iso3, value: countryStats.value, year: countryStats.year })
    .from(countryStats)
    .where(eq(countryStats.indicator, indicator))
    .orderBy(asc(countryStats.iso3));

  res.json(rows);
});
