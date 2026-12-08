import { randomUUID } from "node:crypto";
import { Router } from "express";
import { isAcceptedCountryName } from "../countryGuess.js";
import { mockGuessCountries } from "../data/mockGameData.js";
import { isGameContinent } from "../gameContinents.js";

const QUESTIONS_PER_GAME = 10;
const MAX_ANSWER_LENGTH = 100;

type MockCountry = (typeof mockGuessCountries)[number];
type CountryGuessRoundResult = {
  questionId: number;
  correctAnswer: string;
  submittedAnswer: string | null;
  isCorrect: boolean;
};
type MockGame = {
  countries: MockCountry[];
  rounds: CountryGuessRoundResult[];
  lastAnswer: string | null;
  startedAt: number;
  pausedAt: number | null;
  pausedMs: number;
  finishedAt: number | null;
};

const games = new Map<string, MockGame>();

const httpError = (status: number, message: string) => Object.assign(new Error(message), { status });

const shuffled = <T,>(items: readonly T[]): T[] => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

const findGame = (gameId: string): MockGame => {
  const game = games.get(gameId);
  if (!game) {
    throw httpError(404, `Igra ${gameId} ne obstaja`);
  }
  return game;
};

const requireRunningGame = (gameId: string): MockGame => {
  const game = findGame(gameId);
  if (game.finishedAt !== null) {
    throw httpError(409, "Igra je že končana");
  }
  if (game.pausedAt !== null) {
    throw httpError(409, "Igra je začasno ustavljena");
  }
  return game;
};

const currentCountry = (game: MockGame, questionId: number): MockCountry => {
  const country = game.countries[game.rounds.length];
  if (game.finishedAt !== null || game.pausedAt !== null || country?.id !== questionId) {
    throw httpError(409, `Država ${questionId} ni trenutno vprašanje te igre`);
  }
  return country;
};

const endRound = (
  game: MockGame,
  country: MockCountry,
  isCorrect: boolean,
) => {
  game.rounds.push({
    questionId: country.id,
    correctAnswer: country.name,
    submittedAnswer: game.lastAnswer,
    isCorrect,
  });
  game.lastAnswer = null;
  const finished = game.rounds.length === game.countries.length;
  if (finished) {
    game.finishedAt = Date.now();
  }
  return { isCorrect, correctAnswer: country.name, finished };
};

const isQuestionId = (value: unknown): value is number => Number.isInteger(value);

export const countryGuessRouter = Router();

countryGuessRouter.post("/games", (req, res) => {
  const { continent } = (req.body ?? {}) as Record<string, unknown>;
  if (!isGameContinent(continent)) {
    res.status(400).json({ error: "Telo zahteve mora vsebovati veljaven continent" });
    return;
  }

  const countries = shuffled(
    mockGuessCountries.filter((country) => country.continent === continent),
  ).slice(0, QUESTIONS_PER_GAME);
  if (countries.length < QUESTIONS_PER_GAME) {
    throw httpError(503, `Ni dovolj držav za igro na celini ${continent}`);
  }

  const id = randomUUID();
  games.set(id, {
    countries,
    rounds: [],
    lastAnswer: null,
    startedAt: Date.now(),
    pausedAt: null,
    pausedMs: 0,
    finishedAt: null,
  });

  res.status(201).json({
    id,
    questions: countries.map(({ id: questionId, mapCountries }) => ({
      id: questionId,
      prompt: "Katera država je označena?",
      hint: "",
      fact: "",
      mapCountries,
    })),
  });
});

countryGuessRouter.post("/games/:gameId/guess", (req, res) => {
  const { gameId } = req.params;
  const { questionId, answer } = (req.body ?? {}) as Record<string, unknown>;
  if (
    !isQuestionId(questionId) ||
    typeof answer !== "string" ||
    !answer.trim() ||
    answer.length > MAX_ANSWER_LENGTH
  ) {
    res.status(400).json({ error: "Telo zahteve mora vsebovati questionId in neprazen answer" });
    return;
  }

  const game = requireRunningGame(gameId);
  const country = currentCountry(game, questionId);
  if (isAcceptedCountryName(answer, [country.name, ...country.aliases])) {
    res.json(endRound(game, country, true));
    return;
  }

  game.lastAnswer = answer;
  res.json({ isCorrect: false, correctAnswer: null, finished: false });
});

countryGuessRouter.post("/games/:gameId/skip", (req, res) => {
  const { gameId } = req.params;
  const { questionId } = (req.body ?? {}) as Record<string, unknown>;
  if (!isQuestionId(questionId)) {
    res.status(400).json({ error: "Telo zahteve mora vsebovati questionId" });
    return;
  }

  const game = requireRunningGame(gameId);
  const country = currentCountry(game, questionId);
  res.json(endRound(game, country, false));
});

countryGuessRouter.post("/games/:gameId/pause", (req, res) => {
  const { gameId } = req.params;
  const game = findGame(gameId);
  if (game.finishedAt !== null) {
    throw httpError(409, "Igra je že končana");
  }
  game.pausedAt ??= Date.now();
  res.json({ gameId });
});

countryGuessRouter.post("/games/:gameId/resume", (req, res) => {
  const { gameId } = req.params;
  const game = findGame(gameId);
  if (game.finishedAt !== null) {
    throw httpError(409, "Igra je že končana");
  }
  if (game.pausedAt !== null) {
    game.pausedMs += Date.now() - game.pausedAt;
    game.pausedAt = null;
  }
  res.json({ gameId });
});

countryGuessRouter.post("/games/:gameId/finish", (req, res) => {
  const { gameId } = req.params;
  const game = findGame(gameId);
  if (game.finishedAt === null) {
    const now = Date.now();
    if (game.pausedAt !== null) {
      game.pausedMs += now - game.pausedAt;
      game.pausedAt = null;
    }
    game.finishedAt = now;
  }

  res.json({
    hits: game.rounds.filter(({ isCorrect }) => isCorrect).length,
    totalQuestions: game.countries.length,
    elapsedMs: game.finishedAt - game.startedAt - game.pausedMs,
    rounds: game.rounds,
  });
});
