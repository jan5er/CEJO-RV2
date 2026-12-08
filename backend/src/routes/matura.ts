import { readFileSync } from "node:fs";
import { desc, eq, sql } from "drizzle-orm";
import { Router } from "express";
import { requireAuth } from "../auth.js";
import { db } from "../db/index.js";
import { maturaResults, maturaSessions } from "../db/schema.js";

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

const byId = new Map(allQuestions.map((q) => [q.id, q]));
const RECENT_SESSIONS = 20;
// Zgornja meja časa na nalogi (4 ure), da napačen odjemalec ne pokvari statistike
const MAX_SECONDS_PER_TASK = 4 * 60 * 60;

// POST /api/matura/results: shrani končano vadbo prijavljenega uporabnika
// Telo: { topics: string[], regions: string[], results: [{ questionId, points, seconds }] }
// Možne točke in kategorije vzamemo iz zbirke na strežniku, od odjemalca sprejmemo samo oceno in čas.
maturaRouter.post("/results", requireAuth, async (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const results = body.results;
  if (!Array.isArray(results) || results.length < 1 || results.length > MAX_COUNT) {
    res.status(400).json({ error: `Polje results mora vsebovati od 1 do ${MAX_COUNT} nalog` });
    return;
  }
  const rows: {
    questionId: string;
    earned: number;
    possible: number;
    seconds: number;
    topics: string[];
    regions: string[];
  }[] = [];
  const seen = new Set<string>();
  for (const item of results) {
    const { questionId, points, seconds } = (item ?? {}) as Record<string, unknown>;
    const question = typeof questionId === "string" ? byId.get(questionId) : undefined;
    if (!question || seen.has(question.id)) {
      res.status(400).json({ error: "Neznana ali podvojena naloga" });
      return;
    }
    if (!Number.isInteger(points) || (points as number) < 0 || (points as number) > question.points) {
      res.status(400).json({ error: `Točke za nalogo ${question.id} morajo biti celo število od 0 do ${question.points}` });
      return;
    }
    // Čas ni obvezen (starejši odjemalci ga ne pošiljajo)
    if (
      seconds !== undefined &&
      (!Number.isInteger(seconds) || (seconds as number) < 0 || (seconds as number) > MAX_SECONDS_PER_TASK)
    ) {
      res.status(400).json({ error: `Čas za nalogo ${question.id} mora biti celo število sekund od 0 do ${MAX_SECONDS_PER_TASK}` });
      return;
    }
    seen.add(question.id);
    rows.push({
      questionId: question.id,
      earned: points as number,
      possible: question.points,
      seconds: (seconds as number | undefined) ?? 0,
      topics: question.categories.topics,
      regions: question.categories.regions,
    });
  }
  const topicFilter = parseFilter(body.topics, "topics");
  const regionFilter = parseFilter(body.regions, "regions");
  if (!topicFilter || !regionFilter) {
    res.status(400).json({ error: "Neznana tema ali regija" });
    return;
  }

  const earned = rows.reduce((sum, r) => sum + r.earned, 0);
  const possible = rows.reduce((sum, r) => sum + r.possible, 0);
  const duration = rows.reduce((sum, r) => sum + r.seconds, 0);
  const session = await db.transaction(async (tx) => {
    const [created] = await tx
      .insert(maturaSessions)
      .values({
        userId: res.locals.userId,
        pointsEarned: earned,
        pointsPossible: possible,
        durationSeconds: duration,
        topicFilter,
        regionFilter,
      })
      .returning({ id: maturaSessions.id, finishedAt: maturaSessions.finishedAt });
    await tx.insert(maturaResults).values(
      rows.map((r, position) => ({
        sessionId: created.id,
        position,
        questionId: r.questionId,
        pointsEarned: r.earned,
        pointsPossible: r.possible,
        seconds: r.seconds,
        topics: r.topics,
        regions: r.regions,
      })),
    );
    return created;
  });
  res
    .status(201)
    .json({ id: session.id, finishedAt: session.finishedAt, pointsEarned: earned, pointsPossible: possible, durationSeconds: duration });
});

function parseFilter(value: unknown, kind: keyof Catalog): string[] | null {
  if (value === undefined) return [];
  if (!Array.isArray(value) || !value.every((v) => typeof v === "string")) return null;
  return value.every((id) => catalog[kind].some((c) => c.id === id)) ? (value as string[]) : null;
}

// GET /api/matura/stats: zgodovina in uspešnost po temah ter regijah
maturaRouter.get("/stats", requireAuth, async (_req, res) => {
  const userId = res.locals.userId as string;
  const recent = await db
    .select({
      id: maturaSessions.id,
      finishedAt: maturaSessions.finishedAt,
      pointsEarned: maturaSessions.pointsEarned,
      pointsPossible: maturaSessions.pointsPossible,
      durationSeconds: maturaSessions.durationSeconds,
    })
    .from(maturaSessions)
    .where(eq(maturaSessions.userId, userId))
    .orderBy(desc(maturaSessions.finishedAt))
    .limit(RECENT_SESSIONS);

  // Naloga z več temami se šteje pri vsaki od njih
  const breakdown = async (column: "topics" | "regions") => {
    const col = sql.raw(`r.${column}`);
    const result = await db.execute<{ id: string; earned: string; possible: string; tasks: string; seconds: string }>(sql`
      SELECT c AS id, SUM(r.points_earned) AS earned, SUM(r.points_possible) AS possible, COUNT(*) AS tasks,
             SUM(r.seconds) AS seconds
      FROM matura_results r
      JOIN matura_sessions s ON s.id = r.session_id
      CROSS JOIN LATERAL unnest(${col}) AS c
      WHERE s.user_id = ${userId}
      GROUP BY c
    `);
    return result.rows;
  };
  const named = async (kind: "topics" | "regions") =>
    (await breakdown(kind))
      .map((row) => ({
        id: row.id,
        name: catalog[kind].find((c) => c.id === row.id)?.name ?? row.id,
        earned: Number(row.earned),
        possible: Number(row.possible),
        tasks: Number(row.tasks),
        seconds: Number(row.seconds),
      }))
      .sort((a, b) => a.earned / a.possible - b.earned / b.possible);

  const [totals] = await db
    .select({
      sessions: sql<number>`count(*)::int`,
      earned: sql<number>`coalesce(sum(${maturaSessions.pointsEarned}), 0)::int`,
      possible: sql<number>`coalesce(sum(${maturaSessions.pointsPossible}), 0)::int`,
      seconds: sql<number>`coalesce(sum(${maturaSessions.durationSeconds}), 0)::int`,
    })
    .from(maturaSessions)
    .where(eq(maturaSessions.userId, userId));

  const [taskCount] = await db
    .select({ tasks: sql<number>`count(*)::int` })
    .from(maturaResults)
    .innerJoin(maturaSessions, eq(maturaSessions.id, maturaResults.sessionId))
    .where(eq(maturaSessions.userId, userId));

  res.json({
    totals: { ...totals, tasks: taskCount.tasks },
    recent,
    topics: await named("topics"),
    regions: await named("regions"),
  });
});
