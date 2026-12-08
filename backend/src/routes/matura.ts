import { readFileSync } from "node:fs";
import { Router } from "express";

// Uradne naloge splošne mature iz geografije (RIC), sestavi jih tools/matura/build.py
type MaturaQuestion = {
  id: string;
  year: number;
  season: string;
  term: number;
  date: string | null;
  pola: number;
  number: number;
  section: string;
  points: number;
  prompt: string;
  images: string[];
  sources: string[];
  answer: { points: number; text: string }[];
  notes: string;
  categories: { topics: string[]; regions: string[] };
};

type Category = { id: string; name: string };
type Catalog = { topics: Category[]; regions: Category[] };

const readJson = <T>(file: string): T =>
  JSON.parse(readFileSync(new URL(`../data/${file}`, import.meta.url), "utf8")) as T;

const allQuestions = readJson<MaturaQuestion[]>("matura.json");
const catalog = readJson<Catalog>("matura-categories.json");

const DEFAULT_COUNT = 10;
const MAX_COUNT = 50;

const parseList = (value: unknown): string[] =>
  typeof value === "string" ? value.split(",").map((v) => v.trim()).filter(Boolean) : [];

const shuffle = <T>(items: T[]): T[] => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const sessionKey = (q: MaturaQuestion) => `${q.year}-${q.season}-${q.term}`;

// Naključen izbor iz čim več različnih izpitnih rokov: najprej po eno nalogo iz vsakega roka, nato naprej
const sampleAcrossSessions = (pool: MaturaQuestion[], count: number): MaturaQuestion[] => {
  const groups = new Map<string, MaturaQuestion[]>();
  for (const q of shuffle(pool)) {
    const key = sessionKey(q);
    groups.set(key, [...(groups.get(key) ?? []), q]);
  }
  const queues = shuffle([...groups.values()]);
  const picked: MaturaQuestion[] = [];
  while (picked.length < count && queues.some((queue) => queue.length > 0)) {
    for (const queue of queues) {
      const next = queue.pop();
      if (next && picked.length < count) picked.push(next);
    }
  }
  return shuffle(picked);
};

export const maturaRouter = Router();

// Kategorije s številom nalog, da uporabnik vidi, koliko gradiva je v posamezni
maturaRouter.get("/categories", (_req, res) => {
  const count = (kind: "topics" | "regions", id: string) =>
    allQuestions.filter((q) => q.categories[kind].includes(id)).length;
  res.json({
    total: allQuestions.length,
    sessions: new Set(allQuestions.map(sessionKey)).size,
    topics: catalog.topics.map((c) => ({ ...c, count: count("topics", c.id) })).filter((c) => c.count > 0),
    regions: catalog.regions.map((c) => ({ ...c, count: count("regions", c.id) })).filter((c) => c.count > 0),
  });
});

// GET /api/matura/questions?count=10&topics=klimogrami,relief&regions=evropa&pola=1
maturaRouter.get("/questions", (req, res) => {
  const countParam = req.query.count === undefined ? DEFAULT_COUNT : Number(req.query.count);
  if (!Number.isInteger(countParam) || countParam < 1 || countParam > MAX_COUNT) {
    res.status(400).json({ error: `Parameter count mora biti celo število od 1 do ${MAX_COUNT}` });
    return;
  }
  const topics = parseList(req.query.topics);
  const regions = parseList(req.query.regions);
  const known = (kind: keyof Catalog, ids: string[]) => ids.every((id) => catalog[kind].some((c) => c.id === id));
  if (!known("topics", topics) || !known("regions", regions)) {
    res.status(400).json({ error: "Neznana tema ali regija" });
    return;
  }
  const pola = req.query.pola === undefined ? null : Number(req.query.pola);
  if (pola !== null && pola !== 1 && pola !== 2) {
    res.status(400).json({ error: "Parameter pola mora biti 1 ali 2" });
    return;
  }

  const pool = allQuestions.filter(
    (q) =>
      (topics.length === 0 || q.categories.topics.some((t) => topics.includes(t))) &&
      (regions.length === 0 || q.categories.regions.some((r) => regions.includes(r))) &&
      (pola === null || q.pola === pola),
  );
  res.json({ available: pool.length, questions: sampleAcrossSessions(pool, countParam) });
});
