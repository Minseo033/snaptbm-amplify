import { useState } from 'react';
import { formatDateTime, getCopy } from '../i18n';
import {
  formatSeveritySummary,
  GRADE_LABELS,
  SEVERITY_LABELS,
} from '../lib/scoring';
import { getDisplaySiteLabel } from '../lib/text';
import type { Locale, Report } from '../lib/types';
import { PhotoPanel } from './PhotoPanel';
import { TbmBoard } from './TbmBoard';

export interface ReportViewProps {
  report: Report;
  locale: Locale;
  selectedHazardId: string | null;
  onSelectHazard: (hazardId: string | null) => void;
  onToggleCheck: (itemId: string) => void;
  onSave: () => void;
  onCopyWorksheet: () => void;
  onCopyBrief: () => void;
  onBack: () => void;
  notice: string | null;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function ReportView({
  report,
  locale,
  selectedHazardId,
  onSelectHazard,
  onToggleCheck,
  onSave,
  onCopyWorksheet,
  onCopyBrief,
  onBack,
  notice,
}: ReportViewProps) {
  const copy = getCopy(locale);
  const [hoveredHazardId, setHoveredHazardId] = useState<string | null>(null);

  const hasPhoto = Boolean(report.image);
  const verdictLabel = GRADE_LABELS[report.grade][locale];
  const severitySummary = formatSeveritySummary(report.hazards, locale);
  const checkedSet = new Set(report.checked);

  const handleSelectFromPhoto = (hazardId: string) => {
    onSelectHazard(hazardId);
    const target = document.getElementById(`hazard-${hazardId}`);
    if (target && typeof target.scrollIntoView === 'function') {
      target.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'center',
      });
    }
  };

  return (
    <article className={`report-view${hasPhoto ? ' has-photo' : ' no-photo'}`}>
      <div className="report-topbar">
        <div className="report-topbar-actions">
          <button type="button" className="btn-outline back-btn" onClick={onBack}>
            {copy.backToHome}
          </button>
        </div>

        <div className="report-meta">
          <span className="report-meta-id">{report.id}</span>
          <time className="report-meta-date" dateTime={report.createdAt}>
            {formatDateTime(report.createdAt, locale)}
          </time>
          <span className="report-meta-site">
            {getDisplaySiteLabel(report, locale)}
          </span>
        </div>
      </div>

      <div className="report-columns">
        {hasPhoto && (
          <div className="report-photo-col">
            <PhotoPanel
              report={report}
              locale={locale}
              selectedHazardId={selectedHazardId}
              hoveredHazardId={hoveredHazardId}
              onSelectHazard={handleSelectFromPhoto}
              onHoverHazard={setHoveredHazardId}
            />
          </div>
        )}

        <div className="report-sheet-col">
          <section className="verdict-block" aria-labelledby="verdict-heading">
            <div className="verdict-copy">
              <p className="verdict-context">
                <span className="verdict-context-title">{report.title[locale]}</span>
                {report.subtitle && (
                  <span className="verdict-context-sub">{report.subtitle[locale]}</span>
                )}
              </p>
              <h2
                id="verdict-heading"
                className="verdict-grade"
                data-grade={report.grade}
              >
                {verdictLabel}
              </h2>
              <p className="verdict-summary">{report.summary[locale]}</p>
              <p className="verdict-counts">{severitySummary}</p>
            </div>

            <div
              className="verdict-stamp"
              data-grade={report.grade}
              aria-label={`${verdictLabel}, ${copy.riskScoreLabel} ${report.score}/100`}
            >
              <div className="verdict-stamp-inner">
                <span className="stamp-word">{verdictLabel}</span>
                <span className="stamp-rule" aria-hidden="true" />
                <div className="stamp-score-row">
                  <span className="stamp-score">{report.score}</span>
                  <span className="stamp-denom">/100</span>
                </div>
                <span className="stamp-caption">{copy.riskScoreLabel}</span>
              </div>
            </div>
          </section>

          <section className="findings-section" aria-labelledby="findings-heading">
            <div className="section-bar">
              <h2 id="findings-heading" className="section-title">
                {copy.findingsHeading(report.hazards.length)}
              </h2>
            </div>

            <ol className="findings-list">
              {report.hazards.map((hazard, index) => {
                const isSelected = selectedHazardId === hazard.id;
                const isHighlighted = hoveredHazardId === hazard.id;
                const ruleLines = hazard.rule
                  ? hazard.rule[locale].split(', ').filter(Boolean)
                  : [];

                return (
                  <li
                    key={hazard.id}
                    id={`hazard-${hazard.id}`}
                    className={`finding-row${isSelected ? ' is-selected' : ''}${
                      isHighlighted ? ' is-highlighted' : ''
                    }${hazard.marker ? ' is-linked' : ''}`}
                    aria-current={isSelected ? 'true' : undefined}
                    tabIndex={hazard.marker ? 0 : undefined}
                    onMouseEnter={() => {
                      if (hazard.marker) setHoveredHazardId(hazard.id);
                    }}
                    onMouseLeave={() => {
                      if (hazard.marker) setHoveredHazardId(null);
                    }}
                    onFocus={() => {
                      if (hazard.marker) setHoveredHazardId(hazard.id);
                    }}
                    onBlur={() => {
                      if (hazard.marker) setHoveredHazardId(null);
                    }}
                    onClick={() => {
                      if (hazard.marker) onSelectHazard(hazard.id);
                    }}
                    onKeyDown={(event) => {
                      if (
                        hazard.marker &&
                        (event.key === 'Enter' || event.key === ' ')
                      ) {
                        event.preventDefault();
                        onSelectHazard(hazard.id);
                      }
                    }}
                  >
                    <div className="finding-head">
                      <span
                        className={`finding-num${
                          hazard.marker ? ' has-marker' : ''
                        }${isSelected ? ' is-selected' : ''}`}
                      >
                        {index + 1}
                      </span>
                      <h3 className="finding-title">{hazard.title[locale]}</h3>
                      <span
                        className={`severity-tag is-${hazard.severity}`}
                      >
                        {SEVERITY_LABELS[hazard.severity][locale]}
                      </span>
                    </div>

                    <dl className="finding-fields">
                      {hazard.evidence && (
                        <div className="finding-field">
                          <dt className="finding-label">{copy.fieldEvidence}</dt>
                          <dd className="finding-value">{hazard.evidence[locale]}</dd>
                        </div>
                      )}
                      {!hazard.evidence && hazard.check && (
                        <div className="finding-field">
                          <dt className="finding-label">{copy.fieldCheck}</dt>
                          <dd className="finding-value">{hazard.check[locale]}</dd>
                        </div>
                      )}
                      <div className="finding-field">
                        <dt className="finding-label">{copy.fieldAction}</dt>
                        <dd className="finding-value is-action">
                          {hazard.action[locale]}
                        </dd>
                      </div>
                      {ruleLines.length > 0 && (
                        <div className="finding-field">
                          <dt className="finding-label">{copy.fieldRule}</dt>
                          <dd className="finding-value is-rule">
                            {ruleLines.map((line, i) => (
                              <span key={i} className="rule-line">
                                {line}
                              </span>
                            ))}
                          </dd>
                        </div>
                      )}
                    </dl>
                  </li>
                );
              })}
            </ol>
          </section>

          <TbmBoard
            report={report}
            locale={locale}
            onCopyBrief={onCopyBrief}
            onCopyFull={onCopyWorksheet}
          />

          <section className="checklist-section" aria-labelledby="checklist-heading">
            <div className="section-bar">
              <h2 id="checklist-heading" className="section-title">
                {copy.checklistHeading}
              </h2>
              <span className="checklist-progress" aria-live="polite">
                {report.checked.length}/{report.checklist.length}
              </span>
            </div>

            <ul className="checklist-list">
              {report.checklist.map((item) => {
                const isChecked = checkedSet.has(item.id);
                return (
                  <li key={item.id} className="checklist-item">
                    <label className={`checklist-label${isChecked ? ' is-checked' : ''}`}>
                      <input
                        type="checkbox"
                        className="checklist-input"
                        checked={isChecked}
                        onChange={() => onToggleCheck(item.id)}
                      />
                      <span className="checklist-box" aria-hidden="true">
                        {isChecked && (
                          <svg viewBox="0 0 14 14" width="12" height="12">
                            <path
                              d="M2.5 7.2 L5.6 10.3 L11.5 3.8"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.2"
                              strokeLinecap="square"
                            />
                          </svg>
                        )}
                      </span>
                      <span className="checklist-text">{item.text[locale]}</span>
                    </label>
                  </li>
                );
              })}
            </ul>

            <div className="report-actions">
              <button
                type="button"
                className="btn-primary"
                onClick={onSave}
              >
                {copy.actionSave}
              </button>
              <button
                type="button"
                className="btn-outline"
                onClick={onCopyWorksheet}
              >
                {copy.actionCopy}
              </button>
              <button
                type="button"
                className="btn-outline"
                onClick={() => window.print()}
              >
                {copy.actionPrint}
              </button>

              <span
                className={`notice-bar${notice ? ' is-visible' : ''}`}
                role="status"
                aria-live="polite"
              >
                {notice ?? ''}
              </span>
            </div>
          </section>
        </div>
      </div>

      <div className="mobile-action-bar" role="region" aria-label={copy.checklistHeading}>
        <button type="button" className="btn-primary mobile-bar-btn" onClick={onSave}>
          {copy.actionSave}
        </button>
        <button type="button" className="btn-outline mobile-bar-btn" onClick={onCopyWorksheet}>
          {copy.actionCopy}
        </button>
        <button
          type="button"
          className="btn-outline mobile-bar-btn"
          onClick={() => window.print()}
        >
          {copy.actionPrintShort}
        </button>
      </div>
    </article>
  );
}
