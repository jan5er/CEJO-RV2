'use client';

import { useEffect, useId, useState, type KeyboardEvent } from 'react';
import { Modal } from '@meridiani/components';
import { getMaturaStats } from '@/api/apiMaturaService';
import type { AuthUser, MaturaBreakdownRow, MaturaStats } from '@/api/types';
import { formatDuration, gameText } from './gameText';
import styles from './ProfileDialog.module.css';

const text = gameText.profile;

const errorMessage = (error: unknown) => (error instanceof Error ? error.message : gameText.errors.unknown);

const percentOf = (earned: number, possible: number) => (possible === 0 ? 0 : Math.round((earned / possible) * 100));

function Bars({ rows }: { rows: MaturaBreakdownRow[] }) {
  return (
    <ul className={styles.bars}>
      {rows.map((row) => {
        const percent = percentOf(row.earned, row.possible);
        return (
          <li key={row.id}>
            <div className={styles.barLabel}>
              <span>{row.name}</span>
              <span>
                {percent} % · {text.tasks(row.tasks)}
                {row.seconds > 0 && row.tasks > 0 ? ` · ${text.avgPerTask(formatDuration(row.seconds / row.tasks))}` : ''}
              </span>
            </div>
            <div className={styles.barTrack} role="img" aria-label={`${row.name}: ${percent} %`}>
              <div className={styles.barFill} style={{ width: `${percent}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

type ProfileDialogProps = {
  user: AuthUser;
  onClose: () => void;
};

function ProfileDialog({ user, onClose }: ProfileDialogProps) {
  const [stats, setStats] = useState<MaturaStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const titleId = `${useId()}-title`;

  useEffect(() => {
    const controller = new AbortController();
    getMaturaStats(controller.signal)
      .then(setStats)
      .catch((e: unknown) => {
        if (!controller.signal.aborted) setError(text.error(errorMessage(e)));
      });
    return () => controller.abort();
  }, []);

  const closeOnEscape = (event: KeyboardEvent) => {
    if (event.key === 'Escape') onClose();
  };

  const totals = stats?.totals;

  return (
    <Modal isOpen className={styles.dialog}>
      <div role="dialog" aria-modal="true" aria-labelledby={titleId} onKeyDown={closeOnEscape}>
        <button type="button" className={styles.close} aria-label={gameText.auth.closeLabel} onClick={onClose} autoFocus>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>

        <p className={styles.eyebrow}>{text.eyebrow}</p>
        <h2 id={titleId} className={styles.title}>
          {user.username}
        </h2>
        <p className={styles.sub}>
          {user.email}
        </p>

        <h3 className={styles.section}>{text.maturaHeading}</h3>
        {error && <p className={styles.error}>{error}</p>}
        {!stats && !error && <p className={styles.muted}>{text.loading}</p>}
        {totals && totals.sessions === 0 && <p className={styles.muted}>{text.empty}</p>}
        {stats && totals && totals.sessions > 0 && (
          <>
            <div className={styles.summary}>
              <p className={styles.big}>{percentOf(totals.earned, totals.possible)} %</p>
              <div>
                <p>{text.totals(totals.sessions, totals.earned, totals.possible, percentOf(totals.earned, totals.possible))}</p>
                {totals.seconds > 0 && totals.tasks > 0 && (
                  <p className={styles.muted}>
                    {text.time(formatDuration(totals.seconds), formatDuration(totals.seconds / totals.tasks))}
                  </p>
                )}
              </div>
            </div>

            <h4 className={styles.subsection}>{text.weakest}</h4>
            <Bars rows={stats.topics} />
            <h4 className={styles.subsection}>{text.regions}</h4>
            <Bars rows={stats.regions} />
            <h4 className={styles.subsection}>{text.recent}</h4>
            <ol className={styles.recent}>
              {stats.recent.map((r) => (
                <li key={r.id}>
                  <span>{new Date(r.finishedAt).toLocaleString('sl-SI', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                  <span className={styles.recentTime}>{r.durationSeconds > 0 ? formatDuration(r.durationSeconds) : ''}</span>
                  <strong>{gameText.matura.gradePoints(r.pointsEarned, r.pointsPossible)}</strong>
                </li>
              ))}
            </ol>
          </>
        )}
      </div>
    </Modal>
  );
}

export default ProfileDialog;
