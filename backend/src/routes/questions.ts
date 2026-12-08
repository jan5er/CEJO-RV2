import { Router } from "express";
import { mockQuestions } from "../data/mockGameData.js";
import { isGameContinent } from "../gameContinents.js";
import { scoreAnswer, scoreCountryAnswer, type LngLat } from "../scoring.js";

const QUESTIONS_PER_GAME = 10;

const gameModeCategories = {
  cities: "capitals",
  countries: "countries",
} as const;

const isGameMode = (value: unknown): value is keyof typeof gameModeCategories =>
  typeof value === "string" && Object.hasOwn(gameModeCategories, value);

const isLngLat = (value: unknown): value is LngLat => {
  const { lng, lat } = (value ?? {}) as Record<string, unknown>;
  return (
    typeof lng === "number" &&
    typeof lat === "number" &&
    Math.abs(lng) <= 180 &&
    Math.abs(lat) <= 90
  );
};

const shuffled = <T,>(items: readonly T[]): T[] => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

export const questionsRouter = Router();

questionsRouter.get("/", (req, res) => {
  const { type, continent } = req.query;
  if (!isGameMode(type) || !isGameContinent(continent)) {
    res.status(400).json({ error: "Parameterja type in continent morata biti veljavna" });
    return;
  }

  const rows = shuffled(
    mockQuestions.filter(
      (question) =>
        question.category === gameModeCategories[type] &&
        question.continent === continent,
    ),
  )
    .slice(0, QUESTIONS_PER_GAME)
    .map(({ id, prompt, hint, fact, locationName }) => ({
      id,
      prompt,
      hint,
      fact,
      ...(locationName === null ? {} : { locationName }),
    }));

  res.json(rows);
});

questionsRouter.post("/check", (req, res) => {
  const { questionId, answer, continent } = (req.body ?? {}) as Record<string, unknown>;
  if (!Number.isInteger(questionId) || !isLngLat(answer) || !isGameContinent(continent)) {
    res.status(400).json({ error: "Telo zahteve mora vsebovati questionId, continent in answer z lng in lat" });
    return;
  }

  const question = mockQuestions.find(
    ({ id, continent: questionContinent }) =>
      id === questionId && questionContinent === continent,
  );
  if (!question) {
    res.status(404).json({ error: `Vprašanje ${questionId} ne obstaja` });
    return;
  }

  const score = question.country
    ? scoreCountryAnswer(answer, { lng: question.lng, lat: question.lat }, question.country, continent)
    : scoreAnswer(answer, { lng: question.lng, lat: question.lat });

  res.json({
    correctAnswer: { lng: question.lng, lat: question.lat },
    ...score,
  });
});
