'use client';

import { useEffect, useRef, useState } from 'react';
import { GameButton, LoadingSpinner } from '@meridiani/components';
import { getMaturaCategories, getMaturaQuestions, saveMaturaResult } from '@/api/apiMaturaService';
import type { AuthUser, MaturaCategories, MaturaQuestion } from '@/api/types';
import { formatDuration, gameText } from './gameText';
import styles from './MaturaMode.module.css';

const COUNT_OPTIONS = [5, 10, 20];
const SEASON_LABEL = { spomladanski: 'Spomladanski', jesenski: 'Jesenski' } as const;

const errorMessage = (error: unknown) => (error instanceof Error ? error.message : gameText.errors.unknown);

type Phase = 'setup' | 'loading' | 'quiz' | 'summary';
type SaveState = 'idle' | 'saving' | 'saved' | 'error';

type Props = {
  onExit: () => void;
  user: AuthUser | null;
  onLoginRequest: () => void;
};

const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

function ChipGroup({
  label,
  items,
  selected,
  onToggle,
  onSelectAll,
}: {
  label: string;
  items: { id: string; name: string; count: number }[];
  selected: string[];
  onToggle: (id: string) => void;
  onSelectAll: (ids: string[]) => void;
}) {
  const allSelected = items.length > 0 && items.every((item) => selected.includes(item.id));
  return (
    <fieldset className={styles.group}>
      <legend>
        {label}
        <button
          type="button"
          className={styles.selectAll}
          onClick={() => onSelectAll(allSelected ? [] : items.map((item) => item.id))}
        >
          {allSelected ? gameText.matura.clearAll : gameText.matura.selectAll}
        </button>
      </legend>
      <div className={styles.chips}>
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            className={styles.chip}
            aria-pressed={selected.includes(item.id)}
            onClick={() => onToggle(item.id)}
          >
            {item.name} <span className={styles.chipCount}>{item.count}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}

// Čas na nalogi: od prikaza naloge do razkritja rešitve. Prikaz računamo iz začetnega časa, zato
// ostane točen tudi, če brskalnik zavre časovnik v zaprtem zavihku.
function QuestionTimer({ startedAt, stoppedSeconds }: { startedAt: number; stoppedSeconds?: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (stoppedSeconds !== undefined) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [stoppedSeconds]);
  const seconds = stoppedSeconds ?? Math.max(0, Math.floor((now - startedAt) / 1000));
  return <span className={styles.timer}>{gameText.matura.learn.timer(formatDuration(seconds))}</span>;
}

function MaturaMode({ onExit, user, onLoginRequest }: Props) {
  const text = gameText.matura;
  const [phase, setPhase] = useState<Phase>('setup');
  const [categories, setCategories] = useState<MaturaCategories | null>(null);
  const [topics, setTopics] = useState<string[]>([]);
  const [regions, setRegions] = useState<string[]>([]);
  const [count, setCount] = useState(10);
  const [available, setAvailable] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [questions, setQuestions] = useState<MaturaQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [isExitConfirmOpen, setIsExitConfirmOpen] = useState(false);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [typed, setTyped] = useState<string[]>([]);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [saveError, setSaveError] = useState<string | null>(null);
  // Čas prikaza trenutne naloge in porabljene sekunde po nalogah (ko je rešitev razkrita)
  const [startedAt, setStartedAt] = useState(0);
  const [times, setTimes] = useState<(number | undefined)[]>([]);
  const [earned, setEarned] = useState<(number | undefined)[]>([]);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    getMaturaCategories(controller.signal)
      .then(setCategories)
      .catch((e: unknown) => {
        if (!controller.signal.aborted) setError(text.errors.categories(errorMessage(e)));
      });
    return () => controller.abort();
  }, [text]);

  // Koliko nalog ustreza izboru (prikaz ob spreminjanju izbire)
  useEffect(() => {
    if (phase !== 'setup') return;
    const controller = new AbortController();
    getMaturaQuestions({ count: 1, topics, regions }, controller.signal)
      .then((r) => setAvailable(r.available))
      .catch(() => {
        if (!controller.signal.aborted) setAvailable(null);
      });
    return () => controller.abort();
  }, [phase, topics, regions]);

  useEffect(() => {
    panelRef.current?.scrollTo({ top: 0 });
  }, [phase, index]);

  // Shranjevanje končane vadbe: samo za prijavljene. Če se uporabnik prijavi šele na povzetku,
  // se rezultat shrani takoj po prijavi (state ostane v tej komponenti).
  const save = async () => {
    setSaveState('saving');
    setSaveError(null);
    try {
      await saveMaturaResult({
        topics,
        regions,
        results: questions.map((q, i) => ({ questionId: q.id, points: earned[i] ?? 0, seconds: times[i] ?? 0 })),
      });
      setSaveState('saved');
    } catch (e) {
      setSaveState('error');
      setSaveError(text.save.error(errorMessage(e)));
    }
  };
  useEffect(() => {
    if (phase !== 'summary' || !user || saveState !== 'idle') return;
    // Odlog preprečuje sinhrono nastavljanje stanja v efektu in dvojno shranjevanje ob hitrem preklopu
    const timer = setTimeout(() => void save(), 0);
    return () => clearTimeout(timer);
    // save bere trenutno stanje vadbe; sprožimo ga samo ob prihodu na povzetek ali ob prijavi
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, user, saveState]);

  const start = async () => {
    setPhase('loading');
    setError(null);
    try {
      const result = await getMaturaQuestions({ count, topics, regions });
      if (result.questions.length === 0) {
        setError(text.availableLabel(0));
        setPhase('setup');
        return;
      }
      setQuestions(result.questions);
      setSaveState('idle');
      setSaveError(null);
      setEarned([]);
      setTyped([]);
      setTimes([]);
      setStartedAt(Date.now());
      setIndex(0);
      setRevealed(false);
      setPhase('quiz');
    } catch (e) {
      setError(text.errors.questions(errorMessage(e)));
      setPhase('setup');
    }
  };

  const question = questions[index];

  const nameOf = (kind: 'topics' | 'regions', id: string) =>
    categories?.[kind].find((c) => c.id === id)?.name ?? id;

  const wrongQuestions = questions.filter((q, i) => (earned[i] ?? 0) < q.points);

  // Ponovi samo naloge, pri katerih nisi dobil vseh točk
  const retryWrong = () => {
    setQuestions(wrongQuestions);
    setEarned([]);
    setTyped([]);
    setTimes([]);
    setStartedAt(Date.now());
    setIndex(0);
    setRevealed(false);
    setSaveState('idle');
    setSaveError(null);
    setPhase('quiz');
  };

  const grade = (points: number) => {
    setEarned((prev) => {
      const next = [...prev];
      next[index] = points;
      return next;
    });
  };

  const next = () => {
    if (index === questions.length - 1) {
      setPhase('summary');
      return;
    }
    setIndex(index + 1);
    setRevealed(false);
    setStartedAt(Date.now());
  };

  const reveal = () => {
    setTimes((prev) => {
      const next = [...prev];
      next[index] = Math.max(0, Math.round((Date.now() - startedAt) / 1000));
      return next;
    });
    setRevealed(true);
  };

  const totalPoints = questions.reduce((sum, q) => sum + q.points, 0);
  const totalSeconds = times.reduce<number>((sum, t) => sum + (t ?? 0), 0);
  const earnedPoints = earned.reduce<number>((sum, p) => sum + (p ?? 0), 0);
  // Skupaj možnih točk samo za naloge, ki si jih že ocenil, da je razmerje smiselno med vadbo
  const gradedMaxPoints = questions.reduce((sum, q, i) => sum + (earned[i] === undefined ? 0 : q.points), 0);

  // Med vadbo se izgubi napredek, zato izhod potrdimo; v nastavitvah in povzetku ni česa izgubiti
  const requestExit = () => {
    if (phase === 'quiz') {
      setIsExitConfirmOpen(true);
    } else {
      onExit();
    }
  };

  return (
    <div className={`${styles.backdrop} ${isMapOpen ? styles.mapOpen : ''}`}>
      {isMapOpen && (
        <div className={styles.mapBar} role="status">
          <span className={styles.tally}>{text.tally(earnedPoints, gradedMaxPoints)}</span>
          <span className={styles.mapHint}>{text.map.barLabel}</span>
          <button type="button" className={styles.mapButton} onClick={() => setIsMapOpen(false)}>
            {text.map.close}
          </button>
        </div>
      )}
      <div
        className={`${styles.panel} ${isMapOpen ? styles.panelHidden : ''}`}
        ref={panelRef}
        role="dialog"
        aria-label={text.eyebrow}
      >
        <div className={styles.topBar}>
          <span className={styles.eyebrow}>{text.eyebrow}</span>
          <div className={styles.topActions}>
            {phase === 'quiz' && (
              <>
                <span className={styles.tally} role="status" aria-live="polite">
                  {text.tally(earnedPoints, gradedMaxPoints)}
                </span>
                <button type="button" className={styles.exit} onClick={() => setIsMapOpen(true)}>
                  {text.map.open}
                </button>
              </>
            )}
            <button type="button" className={styles.exit} onClick={requestExit}>
              {text.exit}
            </button>
          </div>
        </div>

        {(phase === 'setup' || phase === 'loading') && (
          <>
            <h2 className={styles.title}>{text.setupTitle}</h2>
            <p className={styles.description}>
              {categories ? text.setupDescription(categories.sessions) : text.loading}
            </p>
            {error && <p className={styles.error}>{error}</p>}
            {categories && (
              <>
                <ChipGroup
                  label={text.topicsLabel}
                  items={categories.topics}
                  selected={topics}
                  onToggle={(id) => setTopics((t) => toggle(t, id))}
                  onSelectAll={setTopics}
                />
                <ChipGroup
                  label={text.regionsLabel}
                  items={categories.regions}
                  selected={regions}
                  onToggle={(id) => setRegions((r) => toggle(r, id))}
                  onSelectAll={setRegions}
                />
                <fieldset className={styles.group}>
                  <legend>{text.countLabel}</legend>
                  <div className={styles.chips}>
                    {COUNT_OPTIONS.map((n) => (
                      <button
                        key={n}
                        type="button"
                        className={styles.chip}
                        aria-pressed={count === n}
                        onClick={() => setCount(n)}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <div className={styles.footer}>
                  <span className={styles.available}>
                    {available !== null && text.availableLabel(available)}
                  </span>
                  {phase === 'loading' ? (
                    <LoadingSpinner role="status" aria-label={text.loading} />
                  ) : (
                    <GameButton
                      type="start"
                      label={text.start}
                      disabled={available === 0}
                      onClick={() => void start()}
                    />
                  )}
                </div>
              </>
            )}
          </>
        )}

        {phase === 'quiz' && question && (
          <>
            <div className={styles.meta}>
              <span>{text.questionLabel(index + 1, questions.length)}</span>
              <span>{text.points(question.points)}</span>
            </div>
            <p className={styles.source}>
              {text.source(SEASON_LABEL[question.season], question.year, question.pola, question.number)}
              {question.section ? ` · ${question.section}` : ''}
            </p>
            <div className={styles.tags}>
              {question.categories.topics.map((id) => (
                <span key={`t-${id}`} className={styles.tag}>
                  {nameOf('topics', id)}
                </span>
              ))}
              {question.categories.regions.map((id) => (
                <span key={`r-${id}`} className={`${styles.tag} ${styles.tagRegion}`}>
                  {nameOf('regions', id)}
                </span>
              ))}
              <QuestionTimer key={question.id} startedAt={startedAt} stoppedSeconds={revealed ? times[index] : undefined} />
            </div>
            <p className={styles.prompt}>{question.prompt}</p>
            {question.images.map((image) => (
              // Slike so izrezi iz uradnih izpitnih pol, zato ne gredo skozi optimizacijo Next.js
              // eslint-disable-next-line @next/next/no-img-element
              <img key={image} className={styles.figure} src={`/matura/${image}`} alt="" loading="lazy" />
            ))}
            {question.sources.map((source) => (
              <p key={source} className={styles.figureSource}>
                {source}
              </p>
            ))}

            {!revealed ? (
              <>
                <label className={styles.typedLabel} htmlFor="matura-typed">
                  {text.learn.yourAnswer}
                </label>
                <textarea
                  id="matura-typed"
                  className={styles.typed}
                  rows={3}
                  placeholder={text.learn.yourAnswerPlaceholder}
                  value={typed[index] ?? ''}
                  onChange={(e) =>
                    setTyped((prev) => {
                      const next = [...prev];
                      next[index] = e.target.value;
                      return next;
                    })
                  }
                />
                <div className={styles.footer}>
                  <span />
                  <GameButton type="submit" label={text.showAnswer} onClick={reveal} />
                </div>
              </>
            ) : (
              <>
                {typed[index]?.trim() && (
                  <section className={styles.yourAnswer} aria-label={text.learn.yourAnswerShown}>
                    <h3>{text.learn.yourAnswerShown}</h3>
                    <p>{typed[index]}</p>
                  </section>
                )}
                <section className={styles.answer} aria-label={text.officialAnswer}>
                  <h3>{text.officialAnswer}</h3>
                  <ul>
                    {question.answer.map((item, i) => (
                      <li key={i}>
                        <span className={styles.itemPoints}>{item.points} t</span>
                        <span className={styles.itemText}>{item.text}</span>
                      </li>
                    ))}
                  </ul>
                  {question.notes && <p className={styles.notes}>{question.notes}</p>}
                </section>
                <div className={styles.grade}>
                  <p>{text.gradeQuestion}</p>
                  <div className={styles.chips}>
                    {Array.from({ length: question.points + 1 }, (_, p) => (
                      <button
                        key={p}
                        type="button"
                        className={styles.chip}
                        aria-pressed={earned[index] === p}
                        onClick={() => grade(p)}
                      >
                        {text.gradePoints(p, question.points)}
                      </button>
                    ))}
                  </div>
                </div>
                <div className={styles.footer}>
                  <span />
                  <GameButton
                    type="next"
                    label={index === questions.length - 1 ? text.finish : text.next}
                    disabled={earned[index] === undefined}
                    onClick={next}
                  />
                </div>
              </>
            )}
          </>
        )}

        {phase === 'summary' && (
          <>
            <h2 className={styles.title}>{text.summaryTitle}</h2>
            <p className={styles.score}>{text.summaryScore(earnedPoints, totalPoints)}</p>
            <p className={styles.description}>
              {text.summaryPercent(totalPoints === 0 ? 0 : Math.round((earnedPoints / totalPoints) * 100))}
            </p>
            <p className={styles.totalTime}>
              {text.learn.summaryTime(
                formatDuration(totalSeconds),
                formatDuration(questions.length === 0 ? 0 : totalSeconds / questions.length),
              )}
            </p>
            <h3 className={styles.reviewHeading}>{text.reviewHeading}</h3>
            <p className={styles.description}>{text.learn.reviewHint}</p>
            <div className={styles.reviewList}>
              {questions.map((q, i) => {
                const got = earned[i] ?? 0;
                return (
                  <details key={q.id} className={styles.reviewItem}>
                    <summary>
                      <span>{text.source(SEASON_LABEL[q.season], q.year, q.pola, q.number)}</span>
                      <span className={styles.taskTime}>{formatDuration(times[i] ?? 0)}</span>
                      <strong className={got < q.points ? styles.gradeLow : styles.gradeFull}>
                        {text.gradePoints(got, q.points)}
                      </strong>
                    </summary>
                    <p className={styles.prompt}>{q.prompt}</p>
                    {q.images.map((image) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={image} className={styles.figure} src={`/matura/${image}`} alt="" loading="lazy" />
                    ))}
                    {typed[i]?.trim() && (
                      <section className={styles.yourAnswer}>
                        <h3>{text.learn.yourAnswerShown}</h3>
                        <p>{typed[i]}</p>
                      </section>
                    )}
                    <section className={styles.answer}>
                      <h3>{text.officialAnswer}</h3>
                      <ul>
                        {q.answer.map((item, k) => (
                          <li key={k}>
                            <span className={styles.itemPoints}>{item.points} t</span>
                            <span className={styles.itemText}>{item.text}</span>
                          </li>
                        ))}
                      </ul>
                      {q.notes && <p className={styles.notes}>{q.notes}</p>}
                    </section>
                  </details>
                );
              })}
            </div>
            <div className={styles.saveStatus} role="status" aria-live="polite">
              {!user && (
                <>
                  <p>{text.save.guestHint}</p>
                  <button type="button" className={styles.progressLink} onClick={onLoginRequest}>
                    {text.save.guestAction}
                  </button>
                </>
              )}
              {user && saveState === 'saving' && <p>{text.save.saving}</p>}
              {user && saveState === 'saved' && <p>{text.save.saved}</p>}
              {user && saveState === 'error' && (
                <>
                  <p className={styles.saveError}>{saveError}</p>
                  <button type="button" className={styles.progressLink} onClick={() => void save()}>
                    {text.save.retry}
                  </button>
                </>
              )}
            </div>
            <div className={styles.footer}>
              {wrongQuestions.length > 0 ? (
                <button type="button" className={styles.mapButton} onClick={retryWrong}>
                  {text.learn.retryWrong(wrongQuestions.length)}
                </button>
              ) : (
                <span className={styles.available}>{text.learn.allCorrect}</span>
              )}
              <GameButton type="new-game" label={text.again} onClick={() => setPhase('setup')} />
            </div>
          </>
        )}
        <p className={styles.credit}>{text.sourceCredit}</p>
      </div>
      {isExitConfirmOpen && (
        <div className={styles.confirmBackdrop}>
          <div className={styles.confirm} role="alertdialog" aria-labelledby="matura-exit-title" aria-describedby="matura-exit-desc">
            <h3 id="matura-exit-title">{text.exitConfirmTitle}</h3>
            <p id="matura-exit-desc">{text.exitConfirmDescription}</p>
            <div className={styles.confirmActions}>
              <button type="button" className={styles.exit} autoFocus onClick={() => setIsExitConfirmOpen(false)}>
                {text.exitCancel}
              </button>
              <button type="button" className={styles.danger} onClick={onExit}>
                {text.exitConfirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MaturaMode;
