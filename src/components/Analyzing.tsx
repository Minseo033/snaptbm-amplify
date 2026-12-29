import { useEffect, useState } from 'react';
import { getCopy } from '../i18n';
import { TASK_TEMPLATES } from '../lib/analyzer';
import type { Locale, TaskId } from '../lib/types';

export interface AnalyzingProps {
  locale: Locale;
  imagePreview?: string;
  errorMessage: string | null;
  onFallbackTask: (taskId: TaskId) => void;
  onBack: () => void;
}

export function Analyzing({
  locale,
  imagePreview,
  errorMessage,
  onFallbackTask,
  onBack,
}: AnalyzingProps) {
  const copy = getCopy(locale);
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (errorMessage) return;
    setStepIndex(0);
    const t1 = window.setTimeout(() => setStepIndex(1), 280);
    const t2 = window.setTimeout(() => setStepIndex(2), 620);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [errorMessage, imagePreview]);

  if (errorMessage) {
    return (
      <section className="analyzing-sheet is-error" aria-labelledby="analyzing-err-title">
        <div className="report-topbar">
          <button type="button" className="btn-outline" onClick={onBack}>
            {copy.backToHome}
          </button>
        </div>

        <div className="analyzing-error-box" role="alert">
          <h2 id="analyzing-err-title" className="analyzing-title">
            {copy.analyzingErrorHeading}
          </h2>
          <p className="analyzing-error-text">{errorMessage}</p>
        </div>

        {imagePreview && (
          <div className="analyzing-preview-wrap">
            <img
              src={imagePreview}
              alt={copy.photoUploadedAlt}
              className="analyzing-preview"
            />
          </div>
        )}

        <div className="analyzing-fallback">
          <h3 className="section-title">{copy.analyzingFallbackHeading}</h3>
          <div className="task-grid">
            {TASK_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                className="task-chip"
                onClick={() => onFallbackTask(tpl.id)}
              >
                <span className="task-chip-label">{tpl.label[locale]}</span>
                <span className="task-chip-note">{tpl.note[locale]}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
    );
  }

  const progressPercent = stepIndex === 0 ? 30 : stepIndex === 1 ? 65 : 92;

  return (
    <section
      className="analyzing-sheet"
      role="status"
      aria-live="polite"
      aria-labelledby="analyzing-title"
    >
      <div className="analyzing-progress-track" aria-hidden="true">
        <div
          className="analyzing-progress-fill"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="analyzing-body">
        {imagePreview && (
          <img
            src={imagePreview}
            alt={copy.photoUploadedAlt}
            className="analyzing-thumb"
          />
        )}

        <div className="analyzing-content">
          <h2 id="analyzing-title" className="analyzing-title">
            {copy.analyzingHeading}
          </h2>

          <ol className="analyzing-steps">
            {copy.analyzingSteps.map((label, idx) => {
              const state =
                idx < stepIndex ? 'done' : idx === stepIndex ? 'active' : 'pending';
              return (
                <li
                  key={label}
                  className={`analyzing-step is-${state}`}
                  aria-current={state === 'active' ? 'step' : undefined}
                >
                  <span className="analyzing-step-num" aria-hidden="true">
                    {idx + 1}
                  </span>
                  <span className="analyzing-step-label">{label}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
