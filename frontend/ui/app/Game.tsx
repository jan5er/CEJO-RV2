'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type {
  WorldMapClickEvent,
  WorldMapDisplay,
  WorldMapRefHandle,
  QuestionFeedback,
} from '@meridiani/components';
import {
  Card,
  CardsModal,
  CountryGuessPanel,
  WorldMap,
  FloatingPanel,
  GameButton,
  GameplayInstructions,
  Leaderboards,
  LoadingSpinner,
  MapLegend,
  Overlay,
  PlayerScore,
  QuestionPanel,
  ResultSummary,
} from '@meridiani/components';
import type {
  LeaderboardContent,
  LeaderboardEntry as ComponentLeaderboardEntry,
  ResultSummaryContent,
} from '@meridiani/components';
import { getBundledMapGeoData } from '@/api/apiGeoService';
import { getClimateStations, getIndicatorValues } from '@/api/apiExploreService';
import type { ClimateStationSummary, CountryIndicator, IndicatorValue } from '@/api/types';
import {
  checkCountryGuess,
  createCountryGuessGame,
  finishCountryGuessGame,
  pauseCountryGuessGame,
  resumeCountryGuessGame,
  skipCountry,
} from '@/service/countryGuessService';
import { getMapGeoData } from '@/service/geoService';
import { checkQuestionAnswer, getLeaderboard, getQuestionsForType } from '@/service/questionsService';
import { formatCoordinates, formatPlaceName, formatTime, gameText } from './gameText';
import { GAME_MODES, GameContinents, type GameMode, type GamePhase, type QuestionResult, useGame } from './useGame';
import { useAuth } from './useAuth';
import AccountControls from './AccountControls';
import AppLoadingSpinner from './AppLoadingSpinner';
import AuthDialog from './AuthDialog';
import ExplorePanel, { type ExploreCountry, type ExploreSelection } from './ExplorePanel';
import { classBreaks, classColor, classLabels, CLASS_COLORS, INDICATORS } from './indicators';
import MaturaMode from './MaturaMode';
import ProfileDialog from './ProfileDialog';
import PointsAward from './PointsAward';
import styles from './page.module.css';

import { LngLat as MapLngLat, Marker, setWorkerUrl } from 'maplibre-gl';
setWorkerUrl('maplibre-gl-worker.mjs');

const LEADERBOARD_CONTENT: LeaderboardContent = {
  ...gameText.leaderboard,
};

const RESULT_SUMMARY_CONTENT: ResultSummaryContent = {
  ...gameText.results,
  correctAnswerLabel: (answer) => gameText.results.correctAnswerLabel(String(answer)),
};
const COUNTRY_GUESS_SUMMARY_CONTENT: ResultSummaryContent = {
  ...RESULT_SUMMARY_CONTENT,
  ...gameText.countryGuess.results,
};
// Lestvice so po točkah, igra Ugotovi državo pa za zdaj rezultatov še ne shranjuje
const LEADERBOARD_TABS = GAME_MODES.filter((mode) => mode.kind === 'map').map(({ id, name }) => ({
  id: String(id),
  label: name,
}));

const maxPointsPerQuestion = 1000;
const pointsPerCountryHit = 1;
const STOPWATCH_INTERVAL_MS = 100;
const DEFAULT_DISPLAY: WorldMapDisplay = { country: true };

const errorMessage = (error: unknown) => (error instanceof Error ? error.message : gameText.errors.unknown);

function Game() {
  const [game, dispatch] = useGame();
  const auth = useAuth();
  const currentPlayer = auth.user?.username ?? gameText.playerName;
  const mapRef = useRef<WorldMapRefHandle>(null);
  const gameStateRef = useRef(game.phase);
  const selectedMarker = useRef<Marker | null>(null);
  const checkingAnswer = useRef(false);
  const modeRequestId = useRef(0);
  const answerRequestId = useRef(0);
  const [geojson, setGeojson] = useState(getBundledMapGeoData('Europe'));
  const [mapDataVersion, setMapDataVersion] = useState(0);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [leaderboardData, setLeaderboardData] = useState<{
    modeId: number;
    entries: ComponentLeaderboardEntry[];
  } | null>(null);
  const [leaderboardModeId, setLeaderboardModeId] = useState(GAME_MODES[0].id);
  const [loadingLeaderboardModeId, setLoadingLeaderboardModeId] = useState<
    number | null
  >(GAME_MODES[0].id);
  const leaderboardRequestId = useRef(0);
  const [mapError, setMapError] = useState<string | null>(null);
  const [leaderboardError, setLeaderboardError] = useState<string | null>(null);
  const [climateStations, setClimateStations] = useState<ClimateStationSummary[] | null>(null);
  const [exploreSelection, setExploreSelection] = useState<ExploreSelection | null>(null);
  const [exploreError, setExploreError] = useState<string | null>(null);
  const [thematicIndicator, setThematicIndicator] = useState<CountryIndicator | null>(null);
  const [indicatorValues, setIndicatorValues] = useState<Partial<Record<CountryIndicator, IndicatorValue[]>>>({});
  const [selectedContinent, setSelectedContinent] = useState<GameContinents>(gameText.modes.continents.list[2].game);
  const gameState = game.phase;
  const display = game.activeMode?.display ?? DEFAULT_DISPLAY;
  const leaderboards =
    leaderboardData?.modeId === leaderboardModeId
      ? leaderboardData.entries
      : [];
  const isLoadingLeaderboards =
    loadingLeaderboardModeId === leaderboardModeId;
  const activeLeaderboardError =
    loadingLeaderboardModeId === null ? leaderboardError : null;
  const currentQuestion = game.questions[game.questionIndex];
  const isAnswerSubmitted = game.questionResults[game.questionIndex] !== undefined;
  const feedback = game.answerFeedbacks[game.questionIndex];
  const isQuizComplete = game.phase === 'completed';
  const isPaused = game.phase === 'paused';
  const isModalOpen = game.phase === 'selecting' || isPaused;
  const isCountryGuess = game.activeMode?.kind === 'countryGuess';
  const isMatura = game.activeMode?.kind === 'matura';
  // Prosti način in matura nimata vprašanj na zemljevidu, točk ali premora
  const isSandbox = game.activeMode?.kind === 'sandbox' || isMatura;
  const isExploring = game.activeMode?.kind === 'sandbox' && game.phase === 'started';
  const isCountryGuessRunning = isCountryGuess && game.phase === 'started';
  const highlightedCountries =
    (isCountryGuessRunning || (isCountryGuess && isPaused)) && currentQuestion && 'mapCountries' in currentQuestion
      ? currentQuestion.mapCountries
      : null;
  const lastResult = game.questionResults[game.questionResults.length - 1];
  const countries = useMemo(() => {
    const byIso3 = new Map<string, ExploreCountry>();
    const byName = new Map<string, ExploreCountry>();
    for (const feature of geojson.features) {
      const iso3 = feature.properties?.['ISO3166-1-Alpha-3'];
      const iso2 = feature.properties?.['ISO3166-1-Alpha-2'];
      const name = feature.properties?.country;
      if (typeof iso3 !== 'string' || typeof iso2 !== 'string' || typeof name !== 'string' || iso3 === '-99') continue;
      const country = { iso3, iso2, name };
      byIso3.set(iso3, country);
      byName.set(name, country);
    }
    return { byIso3, byName };
  }, [geojson]);
  const stationPoints = useMemo(
    () =>
      isExploring && climateStations
        ? {
            type: 'FeatureCollection' as const,
            features: climateStations
              .filter((station) => countries.byIso3.has(station.iso3))
              .map((station) => ({
                type: 'Feature' as const,
                properties: { id: station.id },
                geometry: { type: 'Point' as const, coordinates: [station.lng, station.lat] },
              })),
          }
        : undefined,
    [isExploring, climateStations, countries],
  );
  const thematic = useMemo(() => {
    const values = thematicIndicator ? indicatorValues[thematicIndicator] : undefined;
    if (!isExploring || !thematicIndicator || !values || values.length === 0) return null;
    const breaks = classBreaks(values.map((row) => row.value));
    const countryColors: Record<string, string> = {};
    for (const row of values) {
      const country = countries.byIso3.get(row.iso3);
      if (country) countryColors[country.name] = classColor(row.value, breaks);
    }
    const legend = classLabels(thematicIndicator, breaks).map((label, index) => ({ color: CLASS_COLORS[index], label }));
    return { countryColors, legend };
  }, [isExploring, thematicIndicator, indicatorValues, countries]);
  const notices = [mapError, exploreError, activeLeaderboardError, game.error].filter(
    (notice): notice is string => notice !== null,
  );
  

  useEffect(() => {
    gameStateRef.current = game.phase;
  }, [game.phase]);

  const clearMap = () => {
    selectedMarker.current = null;
    mapRef.current?.clear();
  };

  const resetGame = (phase: GamePhase) => {
    modeRequestId.current += 1;
    answerRequestId.current += 1;
    checkingAnswer.current = false;
    clearMap();
    setExploreSelection(null);
    setThematicIndicator(null);
    dispatch({ type: 'reset', phase });
  };

  const start = () => {
    dispatch({ type: 'error', message: null });
    dispatch({ type: 'phase', phase: 'selecting' });
  };

  const back = () => resetGame('ready');
  const stop = () => {
    if (isCountryGuess) {
      void finishCountryGuess();
      return;
    }
    resetGame('ready');
  };
  const newGame = () => resetGame('selecting');
  const pause = async () => {
    dispatch({ type: 'phase', phase: 'paused' });
    if (!game.countryGuessGameId) return;
    try {
      await pauseCountryGuessGame(game.countryGuessGameId);
    } catch (error) {
      dispatch({ type: 'error', message: gameText.errors.updateGame(errorMessage(error)) });
    }
  };
  const resume = async () => {
    try {
      if (game.countryGuessGameId) {
        await resumeCountryGuessGame(game.countryGuessGameId);
      }
      dispatch({ type: 'error', message: null });
      dispatch({ type: 'phase', phase: 'started' });
    } catch (error) {
      dispatch({ type: 'error', message: gameText.errors.updateGame(errorMessage(error)) });
    }
  };

  const selectMode = async (mode: GameMode, continent: GameContinents) => {
    resetGame('selecting');
    if (mode.kind === 'sandbox' || mode.kind === 'matura') {
      // Ta načina vprašanj ne nalagata skupaj z igro (matura jih naloži sama)
      dispatch({ type: 'modeLoaded', mode, questions: [] });
      return;
    }
    const requestId = ++modeRequestId.current;
    dispatch({ type: 'loading', modeId: mode.id });
    try {
      const countryGuessGame = mode.kind === 'countryGuess' ? await createCountryGuessGame(continent) : null;
      const questions = mode.kind === 'countryGuess' ? (countryGuessGame?.questions ?? []) : await getQuestionsForType(mode.type, continent);
      if (requestId !== modeRequestId.current) return;
      if (questions.length === 0) {
        dispatch({ type: 'error', message: gameText.errors.noQuestions });
        return;
      }
      dispatch({ type: 'modeLoaded', mode, questions, countryGuessGameId: countryGuessGame?.id });
    } catch (error) {
      if (requestId === modeRequestId.current) {
        dispatch({
          type: 'error',
          message: gameText.errors.loadQuestions(errorMessage(error)),
        });
      }
    } finally {
      if (requestId === modeRequestId.current) {
        dispatch({ type: 'loading', modeId: null });
      }
    }
  };

  const selectMapLocation = (data: WorldMapClickEvent) => {
    if (isExploring) {
      const country = data.country ? countries.byName.get(data.country) : undefined;
      if (data.pointId !== undefined) {
        setExploreSelection({ kind: 'city', stationId: Number(data.pointId) });
      } else if (country) {
        setExploreSelection({ kind: 'country', iso3: country.iso3 });
      }
      return;
    }
    if (game.phase !== 'started' || isCountryGuess || isSandbox || isAnswerSubmitted || checkingAnswer.current) {
      return;
    }
    const coordinates = { lng: data.lngLat.lng, lat: data.lngLat.lat };
    const answer = formatPlaceName(data.city, data.country, coordinates);
    if (selectedMarker.current) {
      mapRef.current?.remove(selectedMarker.current);
    }
    selectedMarker.current = mapRef.current?.addMarker(data.lngLat) ?? null;
    dispatch({ type: 'selectAnswer', coordinates, answer });
  };

  const submitAnswer = async (answer: string) => {
    if (
      game.phase !== 'started' ||
      !currentQuestion ||
      !game.selectedCoordinates ||
      !answer ||
      isAnswerSubmitted ||
      checkingAnswer.current
    ) {
      return;
    }

    checkingAnswer.current = true;
    const requestId = ++answerRequestId.current;
    dispatch({ type: 'error', message: null });
    try {
      const result = await checkQuestionAnswer({
        questionId: currentQuestion.id,
        answer: game.selectedCoordinates,
        continent: selectedContinent
      });
    if (requestId !== answerRequestId.current) return;

  const correctLocation = new MapLngLat(
    result.correctAnswer.lng,
    result.correctAnswer.lat,
  );

  const guessedLocation = selectedMarker.current?.getLngLat();

  if (guessedLocation) {
    mapRef.current?.addDottedLine(guessedLocation, correctLocation);
  }

  mapRef.current?.showAnswerLocation(correctLocation);
  mapRef.current?.addAnswerMarker(correctLocation);

  const distance = result.distanceKm;

  const distanceLabel =
    distance < 1
      ? `${Math.round(distance * 1000)} m`
      : `${Math.round(distance)} km`;

  const locationName =
    currentQuestion.locationName ??
    currentQuestion.prompt.replace(/^Poišči\s+/i, '').trim();

  mapRef.current?.addAnswerPopup(
    correctLocation,
    locationName,
    currentQuestion.fact,
    distanceLabel,
    result.correctness === 'yes'
      ? 'good'
      : result.correctness === 'partially'
        ? 'medium'
        : 'far',
  );

      const answerFeedback: QuestionFeedback =
        result.correctness === 'yes' ? 'correct' : result.correctness === 'partially' ? 'close' : 'incorrect';
      const feedbackMessage =
        result.correctness === 'yes'
          ? gameText.feedback.correct
          : result.correctness === 'partially'
            ? gameText.feedback.partiallyCorrect
            : gameText.feedback.correctLocation(formatCoordinates(result.correctAnswer));

      const questionResult: QuestionResult = {
        prompt: currentQuestion.prompt,
        submittedAnswer: answer,
        correctAnswer: formatCoordinates(result.correctAnswer),
        isCorrect: result.correctness === 'yes',
        pointsEarned: result.points,
        quality:
          result.correctness === 'yes'
            ? 'good'
            : result.correctness === 'partially'
              ? 'medium'
              : 'bad',
        distanceKm: result.distanceKm,
      };
      dispatch({
        type: 'submitAnswer',
        feedback: answerFeedback,
        result: questionResult,
      });
    } catch (error) {
      if (requestId === answerRequestId.current) {
        dispatch({
          type: 'error',
          message: gameText.errors.checkAnswer(errorMessage(error)),
        });
      }
    } finally {
      if (requestId === answerRequestId.current) {
        checkingAnswer.current = false;
      }
    }
  };

  const nextQuestion = () => {
    if (!isAnswerSubmitted || checkingAnswer.current) return;
    if (game.questionIndex === game.questions.length - 1) {
      dispatch({ type: 'phase', phase: 'completed' });
      return;
    }
    clearMap();
    dispatch({ type: 'nextQuestion' });
  };

  const showCountryGuessResult = async (gameId: string, requestId: number) => {
    const result = await finishCountryGuessGame(gameId);
    if (requestId !== answerRequestId.current) return;
    dispatch({
      type: 'countryGuessFinished',
      hits: result.hits,
      elapsedMs: result.elapsedMs,
      questionResults: result.rounds.map((round) => ({
        prompt: gameText.countryGuess.prompt,
        submittedAnswer: round.submittedAnswer
          ? gameText.countryGuess.submittedAnswer(round.submittedAnswer)
          : gameText.countryGuess.skippedAnswer,
        correctAnswer: round.correctAnswer,
        isCorrect: round.isCorrect,
        pointsEarned: round.isCorrect ? pointsPerCountryHit : 0,
        quality: round.isCorrect ? 'good' : 'bad',
      })),
    });
  };

  // Brez odgovora je to preskok države
  const answerCountryGuess = async (answer?: string) => {
    const gameId = game.countryGuessGameId;
    if (!isCountryGuessRunning || !gameId || !currentQuestion || checkingAnswer.current) return;

    checkingAnswer.current = true;
    const requestId = ++answerRequestId.current;
    dispatch({ type: 'error', message: null });
    try {
      const round = { gameId, questionId: currentQuestion.id };
      const result = answer ? await checkCountryGuess({ ...round, answer }) : await skipCountry(round);
      if (requestId !== answerRequestId.current) return;

      // Napačen poskus ne konča vprašanja; igralec lahko poskuša znova ali gre naprej
      if (answer && !result.isCorrect) {
        dispatch({ type: 'wrongGuess', answer });
        return;
      }

      dispatch({
        type: 'submitAnswer',
        feedback: result.isCorrect ? 'correct' : 'incorrect',
        result: {
          prompt: currentQuestion.prompt,
          submittedAnswer: answer ?? '',
          correctAnswer: result.correctAnswer ?? '',
          isCorrect: result.isCorrect,
          pointsEarned: result.isCorrect ? pointsPerCountryHit : 0,
          quality: result.isCorrect ? 'good' : 'bad',
        },
      });
      if (result.finished) {
        await showCountryGuessResult(gameId, requestId);
      } else {
        dispatch({ type: 'nextQuestion' });
      }
    } catch (error) {
      if (requestId === answerRequestId.current) {
        dispatch({
          type: 'error',
          message: gameText.errors.checkAnswer(errorMessage(error)),
        });
      }
    } finally {
      if (requestId === answerRequestId.current) {
        checkingAnswer.current = false;
      }
    }
  };

  const finishCountryGuess = async () => {
    const gameId = game.countryGuessGameId;
    if (!gameId || checkingAnswer.current) return;

    checkingAnswer.current = true;
    const requestId = ++answerRequestId.current;
    dispatch({ type: 'error', message: null });
    try {
      await showCountryGuessResult(gameId, requestId);
    } catch (error) {
      if (requestId === answerRequestId.current) {
        dispatch({
          type: 'error',
          message: gameText.errors.updateGame(errorMessage(error)),
        });
      }
    } finally {
      if (requestId === answerRequestId.current) {
        checkingAnswer.current = false;
      }
    }
  };

  useEffect(() => {
    if (!isCountryGuessRunning) return;
    let lastTick = Date.now();
    const interval = setInterval(() => {
      const now = Date.now();
      dispatch({ type: 'tick', milliseconds: now - lastTick });
      lastTick = now;
    }, STOPWATCH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [isCountryGuessRunning, dispatch]);

  useEffect(() => {
    mapRef.current?.highlightCountries(highlightedCountries);
  }, [highlightedCountries]);

  useEffect(() => {
    const controller = new AbortController();
    void getMapGeoData(selectedContinent, controller.signal)
      .then((mapData) => {
        setGeojson(mapData);
        if (gameStateRef.current !== 'ready') {
          return;
        }
        setIsMapLoaded(false);
        setMapDataVersion((version) => version + 1);
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setMapError(gameText.errors.mapApiFallback(errorMessage(error)));
        }
      });

    return () => controller.abort();
  }, [selectedContinent]);

  useEffect(() => {
    if (!isExploring || climateStations) return;
    const controller = new AbortController();
    void getClimateStations(controller.signal)
      .then((stations) => {
        setClimateStations(stations);
        setExploreError(null);
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setExploreError(gameText.errors.loadStations(errorMessage(error)));
        }
      });
    return () => controller.abort();
  }, [isExploring, climateStations]);

  useEffect(() => {
    if (!thematicIndicator || indicatorValues[thematicIndicator]) return;
    const controller = new AbortController();
    void getIndicatorValues(thematicIndicator, controller.signal)
      .then((values) => {
        setIndicatorValues((cached) => ({ ...cached, [thematicIndicator]: values }));
        setExploreError(null);
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setExploreError(gameText.errors.loadIndicator(errorMessage(error)));
        }
      });
    return () => controller.abort();
  }, [thematicIndicator, indicatorValues]);

  useEffect(() => {
    const requestId = ++leaderboardRequestId.current;

    void getLeaderboard(leaderboardModeId)
      .then((entries) => {
        if (requestId === leaderboardRequestId.current) {
          setLeaderboardData({ modeId: leaderboardModeId, entries });
        }
      })
      .catch((error: unknown) => {
        if (requestId === leaderboardRequestId.current) {
          setLeaderboardError(
            gameText.errors.leaderboardUnavailable(errorMessage(error)),
          );
        }
      })
      .finally(() => {
        if (requestId === leaderboardRequestId.current) {
          setLoadingLeaderboardModeId(null);
        }
      });

    return () => {
      if (requestId === leaderboardRequestId.current) {
        leaderboardRequestId.current += 1;
      }
    };
  }, [leaderboardModeId]);

  const selectLeaderboardMode = (tabId: string) => {
    const modeId = Number(tabId);
    if (modeId === leaderboardModeId) return;
    setLeaderboardModeId(modeId);
    setLoadingLeaderboardModeId(modeId);
    setLeaderboardError(null);
  };

  return (
    <main className={styles.shell}>
      <div className={styles.map}>
        <WorldMap
          key={mapDataVersion}
          ref={mapRef}
          geojson={geojson}
          display={display}
          style={{ width: '100vw', height: '100vh' }}
          points={stationPoints}
          countryColors={thematic?.countryColors}
          onClick={selectMapLocation}
          onLoaded={() => setIsMapLoaded(true)}
        />
      </div>
      {gameState !== 'started' && (
        <Overlay blur className={styles.mapBlurOverlay}>
          {gameState === 'ready' && !isHelpOpen && (
            <div className={styles.startButton}>
              <GameButton
                type="start"
                disabled={!isMapLoaded}
                onClick={() => {
                  setIsHelpOpen(false);
                  start();
                }}
              />
              {!isMapLoaded && (
                <LoadingSpinner
                  className={styles.startSpinner}
                  role="status"
                  aria-label={gameText.map.loadingState}
                />
              )}
            </div>
          )}
          {isQuizComplete && (
            <ResultSummary
              points={game.points}
              correctAnswers={game.correctAnswers}
              totalQuestions={game.questions.length}
              maxPointsPerQuestion={isCountryGuess ? pointsPerCountryHit : maxPointsPerQuestion}
              questionResults={game.questionResults}
              onReplay={newGame}
              content={isCountryGuess ? COUNTRY_GUESS_SUMMARY_CONTENT : RESULT_SUMMARY_CONTENT}
              stat={
                isCountryGuess
                  ? { label: gameText.countryGuess.timeLabel, value: formatTime(game.elapsedMs) }
                  : undefined
              }
            />
          )}
        </Overlay>
      )}
      <GameplayInstructions
        isOpen={gameState === 'ready' && isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        backLabel={gameText.instructions.backLabel}
        eyebrow={gameText.instructions.eyebrow}
        title={gameText.instructions.title}
        description={gameText.instructions.description}
        steps={[...gameText.instructions.steps]}
      />
      {notices.length > 0 && (
        <div className={styles.notices}>
          {notices.map((notice) => (
            <p key={notice}>{notice}</p>
          ))}
        </div>
      )}
      {gameState === 'ready' && !isHelpOpen && (
        <FloatingPanel position="top-left" priority="high" className={styles.readyControls}>
          <GameButton
            type="help"
            label={gameText.instructions.eyebrow}
            hover
            onClick={() => setIsHelpOpen(true)}
          />
          <AccountControls
            user={auth.user}
            onLogin={() => setIsAuthOpen(true)}
            onLogout={() => {
              setIsProfileOpen(false);
              auth.logout();
            }}
            onProfile={() => setIsProfileOpen(true)}
          />
        </FloatingPanel>
      )}
      {gameState === 'started' && isMatura && (
        <MaturaMode onExit={back} user={auth.user} onLoginRequest={() => setIsAuthOpen(true)} />
      )}
      {gameState === 'started' && !isMatura && (
        <FloatingPanel position="top-left" priority="high" className={styles.gameControls}>
          <span className={styles.activeMode}>{game.activeMode?.name}</span>
          {isCountryGuess && (
            <span className={styles.stopwatch} role="timer" aria-label={gameText.countryGuess.timeLabel}>
              {formatTime(game.elapsedMs)}
            </span>
          )}
          {!isSandbox && (
            <GameButton type="pause" label={gameText.controls.pause} hover onClick={() => void pause()} />
          )}
          <GameButton
            type="stop"
            label={isSandbox ? gameText.controls.exitSandbox : gameText.controls.stop}
            hover
            onClick={stop}
          />
        </FloatingPanel>
      )}
      {game.activeMode && (
        <>
          {!isQuizComplete && !isSandbox && (
            <PlayerScore
              name={currentPlayer}
              points={game.points}
              pointsLabel={isCountryGuess ? gameText.countryGuess.hitsLabel : gameText.playerPointsLabel}
            />
          )}
          {isAnswerSubmitted && !isCountryGuess && (
            <PointsAward points={game.questionResults[game.questionIndex].pointsEarned} />
          )}
          {isExploring && (
            <FloatingPanel position="top-left" className={styles.thematicLegend}>
              <MapLegend
                title={gameText.explore.thematicTitle}
                options={[
                  { id: 'none', label: gameText.explore.thematicNone },
                  ...INDICATORS.map((indicator) => ({ id: indicator, label: gameText.explore.indicators[indicator] })),
                ]}
                activeOptionId={thematicIndicator ?? 'none'}
                onOptionChange={(id) => setThematicIndicator(id === 'none' ? null : (id as CountryIndicator))}
                items={
                  thematic
                    ? [...thematic.legend, { color: '#d9d9d9', label: gameText.explore.thematicNoData }]
                    : undefined
                }
                note={thematic ? gameText.explore.thematicNote : undefined}
              />
            </FloatingPanel>
          )}
          {isExploring && exploreSelection && (
            <FloatingPanel
              position="bottom-right"
              mobilePosition="bottom-center"
              priority="high"
              className={styles.explorePanel}
            >
              <ExplorePanel
                key={exploreSelection.kind === 'city' ? `city-${exploreSelection.stationId}` : exploreSelection.iso3}
                selection={exploreSelection}
                findCountry={(iso3) => countries.byIso3.get(iso3)}
                onSelect={setExploreSelection}
                onClose={() => setExploreSelection(null)}
              />
            </FloatingPanel>
          )}
          {isCountryGuessRunning && currentQuestion && (
            <FloatingPanel position="left-center" mobilePosition="bottom-center">
              <CountryGuessPanel
                key={currentQuestion.id}
                prompt={currentQuestion.prompt}
                questionLabel={gameText.countryGuess.label(game.questionIndex + 1, game.questions.length)}
                inputLabel={gameText.countryGuess.inputLabel}
                placeholder={gameText.countryGuess.placeholder}
                skipLabel={gameText.countryGuess.skipLabel}
                wrongAnswer={game.selectedAnswer}
                wrongAnswerMessage={gameText.countryGuess.wrongAnswer}
                previousResult={
                  lastResult && {
                    isCorrect: lastResult.isCorrect,
                    message: lastResult.isCorrect
                      ? gameText.countryGuess.previousCorrect(String(lastResult.correctAnswer))
                      : gameText.countryGuess.previousSkipped(String(lastResult.correctAnswer)),
                  }
                }
                onSubmit={(answer) => void answerCountryGuess(answer)}
                onSkip={() => void answerCountryGuess()}
              />
            </FloatingPanel>
          )}
          {gameState === 'started' && !isCountryGuess && !isSandbox && (
            <FloatingPanel position="left-center" mobilePosition="bottom-center">
              <QuestionPanel
                question={currentQuestion}
                selectedAnswer={game.selectedAnswer ?? undefined}
                onSubmit={submitAnswer}
                feedback={feedback}
                onNext={nextQuestion}
                questionLabel={gameText.question.label(game.questionIndex + 1, game.questions.length)}
              />
            </FloatingPanel>
          )}
        </>
      )}
      {(!game.activeMode || (isQuizComplete && !isCountryGuess)) && (
        <Leaderboards
          entries={leaderboards}
          currentPlayerName={currentPlayer}
          content={LEADERBOARD_CONTENT}
          tabs={LEADERBOARD_TABS}
          activeTabId={String(leaderboardModeId)}
          onTabChange={selectLeaderboardMode}
          isLoading={isLoadingLeaderboards}
          loadingLabel={<AppLoadingSpinner label={gameText.leaderboard.loadingState} />}
        />
      )}
      <CardsModal
        isOpen={isModalOpen}
        backButton={
          gameState === 'selecting'
            ? {
                onClick: back,
                label: gameText.controls.back,
              }
            : undefined
        }
        eyebrow={isPaused ? gameText.controls.pausedEyebrow : gameText.controls.readyEyebrow}
        title={isPaused ? gameText.controls.pausedTitle : gameText.controls.chooseModeTitle}
        description={isPaused ? gameText.controls.pausedDescription : gameText.controls.chooseModeDescription}
        footer={
          game.activeMode && (
            <div className={styles.pauseActions}>
              <GameButton type="resume" label={gameText.controls.resume} onClick={() => void resume()} />
              <GameButton type="new-game" label={gameText.controls.newGame} onClick={newGame} />
            </div>
          )
        }
      >
        {!game.activeMode &&
          (
            <div style={{gridColumn: "1 / -1"}}>
            <Card key={"continent_select"} onClick={() => {}} style={{marginLeft: "auto", marginRight:"auto", width: "30vw"}}>
              <span className={styles.cardIcon}>{gameText.modes.continents.icon}</span>
              <span className={styles.cardDescription} style={{marginBottom: "1vh", marginTop:"-9px"}}>{gameText.modes.continents.description}</span>

              <label className={styles.cardTitle} htmlFor="select-continentes">
                  {gameText.modes.continents.label}
                </label>
                <select
                  id="select-continentes"
                  className={styles.select}
                  value={selectedContinent}
                  onChange={(event) => {
                    const continent = gameText.modes.continents.list.find((option) => option.game === event.currentTarget.selectedOptions[0].dataset.key);
                    if (continent) {
                      setSelectedContinent(continent.game);
                    }
                  }}
                >
                  {gameText.modes.continents.list.map((continent) => (
                    <option key={continent.game} data-key={continent.game} value={continent.game}>{continent.slo}</option>
                  ))}
                </select>                      
            </Card>
            </div>           
          )}
        {!game.activeMode &&
          GAME_MODES.map((mode) => (
            <Card key={mode.name} onClick={() => void selectMode(mode, selectedContinent)}>
              <span className={styles.cardIcon}>{mode.icon}</span>
              <span className={styles.cardTitle}>{mode.name}</span>
              <span className={styles.cardDescription}>{mode.description}</span>
              <span className={styles.cardAction}>
                {game.loadingModeId === mode.id ? gameText.modes.loadingAction : gameText.modes.startAction}
                {game.loadingModeId !== mode.id && <span> {gameText.modes.actionArrow}</span>}
              </span>
            </Card>
          ))}
      </CardsModal>
      {isProfileOpen && auth.user && <ProfileDialog user={auth.user} onClose={() => setIsProfileOpen(false)} />}
      {isAuthOpen && (
        <AuthDialog onClose={() => setIsAuthOpen(false)} onLogin={auth.login} onRegister={auth.register} />
      )}
      <footer className={styles.projectFooter}>
        <strong>{gameText.footer.name}</strong>
        <span>{gameText.footer.description}</span>
      </footer>
    </main>
  );
}

export default Game;
