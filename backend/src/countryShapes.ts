// @ts-ignore Node.js types are not installed in this project.
import { readFileSync } from "node:fs";
import type { GameContinent } from "./gameContinents.js";
import type { LngLat } from "./scoring.js";

type Ring = number[][];
type Polygon = Ring[];

interface GeoData {
  features: {
    properties: { country?: unknown } | null;
    geometry:
      | { type: "Polygon"; coordinates: Polygon }
      | { type: "MultiPolygon"; coordinates: Polygon[] };
  }[];
}

const continentFiles: Record<GameContinent, string> = {
  Africa: "africa.geo.json",
  Asia: "asia.geo.json",
  Europe: "europe.geo.json",
  "North America": "northamerica.geo.json",
  "South America": "southamerica.geo.json",
  Oceania: "oceania.geo.json",
};

const shapesByContinent = new Map<GameContinent, Map<string, Polygon[]>>();

const normalizeCountry = (country: string) =>
  country.includes("Cyprus") ? "cyprus" : country.toLowerCase();

const countryPolygons = (country: string, continent: GameContinent) => {
  let shapes = shapesByContinent.get(continent);
  if (!shapes) {
    const geoData: GeoData = JSON.parse(
      readFileSync(new URL(`./data/${continentFiles[continent]}`, import.meta.url), "utf8"),
    );
    shapes = new Map();
    for (const { properties, geometry } of geoData.features) {
      const featureCountry = properties?.country;
      if (typeof featureCountry !== "string") {
        continue;
      }
      const name = normalizeCountry(featureCountry);
      const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
      shapes.set(name, [...(shapes.get(name) ?? []), ...polygons]);
    }
    shapesByContinent.set(continent, shapes);
  }

  const normalizedCountry = normalizeCountry(country);
  const polygons = shapes.get(normalizedCountry);
  if (!polygons) {
    throw new Error(`Država ${country} nima obrisa v ${continentFiles[continent]}`);
  }
  return polygons;
};

const isInsideRing = ({ lng, lat }: LngLat, ring: Ring) => {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [lngA, latA] = ring[i];
    const [lngB, latB] = ring[j];
    if (latA > lat !== latB > lat && lng < ((lngB - lngA) * (lat - latA)) / (latB - latA) + lngA) {
      inside = !inside;
    }
  }
  return inside;
};

export const isInsideCountry = (point: LngLat, country: string, continent: GameContinent) =>
  countryPolygons(country, continent).some(
    ([outer, ...holes]) => isInsideRing(point, outer) && !holes.some((hole) => isInsideRing(point, hole)),
  );

export const countryBorderPoints = (country: string, continent: GameContinent): LngLat[] =>
  countryPolygons(country, continent).flatMap((polygon) =>
    polygon.flatMap((ring) => ring.map(([lng, lat]) => ({ lng, lat }))),
  );

const distanceKm = (a: LngLat, b: LngLat) => {
  const rad = (degrees: number) => (degrees * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
};

// Sample every border segment at roughly 2 km intervals. This avoids measuring
// only to sparse GeoJSON vertices, which can be tens of kilometres apart.
export const nearestCountryBoundaryDistance = (
  point: LngLat,
  country: string,
  continent: GameContinent,
): number => {
  let nearest = Infinity;
  for (const polygon of countryPolygons(country, continent)) {
    for (const ring of polygon) {
      for (let i = 1; i < ring.length; i++) {
        const [lngA, latA] = ring[i - 1];
        const [lngB, latB] = ring[i];
        const segmentLength = distanceKm({ lng: lngA, lat: latA }, { lng: lngB, lat: latB });
        const steps = Math.max(1, Math.ceil(segmentLength / 2));
        for (let step = 0; step <= steps; step++) {
          const t = step / steps;
          const candidate = { lng: lngA + (lngB - lngA) * t, lat: latA + (latB - latA) * t };
          nearest = Math.min(nearest, distanceKm(point, candidate));
        }
      }
    }
  }
  return nearest;
};
