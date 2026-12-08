import { asc, eq } from "drizzle-orm";
import { Router } from "express";
import { db } from "../db/index.js";
import { climateStations } from "../db/schema.js";

export const climateRouter = Router();

climateRouter.get("/", async (_req, res) => {
  const rows = await db
    .select({
      id: climateStations.id,
      iso3: climateStations.iso3,
      name: climateStations.name,
      capital: climateStations.capital,
      lat: climateStations.lat,
      lng: climateStations.lng,
    })
    .from(climateStations)
    .orderBy(asc(climateStations.id));

  res.json(rows);
});

climateRouter.get("/:stationId", async (req, res) => {
  const { stationId } = req.params;
  if (!/^\d{1,9}$/.test(stationId)) {
    res.status(400).json({ error: "Številka mesta mora biti celo število" });
    return;
  }

  const [station] = await db.select().from(climateStations).where(eq(climateStations.id, Number(stationId)));

  if (!station) {
    res.status(404).json({ error: `Mesto ${stationId} ne obstaja` });
    return;
  }

  res.json(station);
});
