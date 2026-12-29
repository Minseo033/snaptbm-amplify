import { useEffect, useRef, useState } from 'react';
import { getCopy } from '../i18n';
import type { Locale, Report } from '../lib/types';

export interface TbmBoardProps {
  report: Report;
  locale: Locale;
  onCopyBrief: () => void;
  onCopyFull: () => void;
}

const DURATION_MS = 10_000;

type TimerState = 'idle' | 'running' | 'done';

function formatCountdown(remainingMs: number): string {
  const secs = Math.max(0, Math.ceil(remainingMs / 1000));
  return `00:${String(secs).padStart(2, '0')}`;
}

export function TbmBoard({
  report,
  locale,
  onCopyBrief,
  onCopyFull,
}: TbmBoardProps) {
  const copy = getCopy(locale);
  const [timerState, setTimerState] = useState<TimerState>('idle');
  const [elapsedMs, setElapsedMs] = useState(0);
  const startTimeRef = useRef<number>(0);

  // Reset countdown whenever a different report opens
  useEffect(() => {
    setTimerState('idle');
    setElapsedMs(0);
  }, [report.id]);

  useEffect(() => {
    if (timerState !== 'running') return;

    startTimeRef.current = Date.now() - elapsedMs;
    const intervalId = window.setInterval(() => {
      const nextElapsed = Date.now() - startTimeRef.current;
      if (nextElapsed >= DURATION_MS) {
        setElapsedMs(DURATION_MS);
        setTimerState('done');
        window.clearInterval(intervalId);
      } else {
        setElapsedMs(nextElapsed);
      }
    }, 100);

    return () => window.clearInterval(intervalId);
  }, [timerState]);

  const handleToggleTimer = () => {
    if (timerState === 'running') {
      setTimerState('idle');
      setElapsedMs(0);
      return;
    }
    setElapsedMs(0);
    setTimerState('running');
  };

  const remainingMs = Math.max(0, DURATION_MS - elapsedMs);
  const progressPercent = Math.min(100, (elapsedMs / DURATION_MS) * 100);
  const lineCount = report.tbm.length;
  const activeLineIndex =
    timerState === 'running' && lineCount > 0
      ? Math.min(lineCount - 1, Math.floor((elapsedMs / DURATION_MS) * lineCount))
      : -1;

  const buttonLabel =
    timerState === 'running'
      ? copy.tbmStop
      : timerState === 'done'
        ? copy.tbmRestart
        : copy.tbmStart;

  return (
    <section className="tbm-board" aria-labelledby="tbm-heading">
      <div className="tbm-header">
        <div className="tbm-title-group">
          <h2 id="tbm-heading" className="tbm-heading">
            {copy.tbmHeading}
          </h2>
          {timerState === 'done' && (
            <span className="tbm-done-badge" role="status">
              {copy.tbmDoneBadge}
            </span>
          )}
        </div>
        <span className="tbm-timer" aria-live="off">
          {formatCountdown(remainingMs)}
        </span>
      </div>

      <div className="tbm-progress-track" aria-hidden="true">
        <div
          className="tbm-progress-fill"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <ol className="tbm-lines">
        {report.tbm.map((line, index) => {
          const primaryText = locale === 'ko' ? line.ko : line.en;
          const secondaryText = locale === 'ko' ? line.en : line.ko;
          const isActive = index === activeLineIndex;
          const isPassed =
            timerState === 'done' ||
            (timerState === 'running' && index < activeLineIndex);

          return (
            <li
              key={`${report.id}-tbm-${index}`}
              className={`tbm-line${isActive ? ' is-active' : ''}${
                isPassed ? ' is-passed' : ''
              }`}
              aria-current={isActive ? 'step' : undefined}
            >
              <span className="tbm-line-num" aria-hidden="true">
                {index + 1}
              </span>
              <div className="tbm-line-body">
                <p className="tbm-line-primary">{primaryText}</p>
                <p className="tbm-line-secondary">{secondaryText}</p>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="tbm-actions">
        <button
          type="button"
          className={`tbm-start-btn${timerState === 'running' ? ' is-running' : ''}`}
          onClick={handleToggleTimer}
        >
          {buttonLabel}
        </button>
        <button
          type="button"
          className="tbm-secondary-btn"
          onClick={onCopyBrief}
        >
          {copy.tbmCopyBrief}
        </button>
        <button
          type="button"
          className="tbm-secondary-btn"
          onClick={onCopyFull}
        >
          {copy.tbmCopyFull}
        </button>
      </div>
    </section>
  );
}
