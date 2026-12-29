import { useEffect, useRef, useState } from 'react';
import { formatDateTime, getCopy } from '../i18n';
import { SCENARIOS, TASK_TEMPLATES } from '../lib/analyzer';
import {
  calculateRiskScore,
  formatSeveritySummary,
  GRADE_LABELS,
  gradeFromScore,
} from '../lib/scoring';
import { buildHistoryLabel } from '../lib/text';
import type { Locale, Report, TaskId } from '../lib/types';

export interface PendingUpload {
  dataUrl: string;
  fileName: string;
}

export interface HomeProps {
  locale: Locale;
  siteName: string;
  onSiteNameChange: (value: string) => void;
  hasEndpoint: boolean;
  pendingUpload: PendingUpload | null;
  uploadError: string | null;
  onFileSelected: (file: File) => void;
  onClearPendingUpload: () => void;
  onSelectSample: (scenarioId: string) => void;
  onSelectTask: (taskId: TaskId, attachPendingImage?: boolean) => void;
  records: readonly Report[];
  onOpenRecord: (report: Report) => void;
  onDeleteRecord: (id: string) => void;
  onClearRecords: () => void;
}

export function Home({
  locale,
  siteName,
  onSiteNameChange,
  hasEndpoint,
  pendingUpload,
  uploadError,
  onFileSelected,
  onClearPendingUpload,
  onSelectSample,
  onSelectTask,
  records,
  onOpenRecord,
  onDeleteRecord,
  onClearRecords,
}: HomeProps) {
  const copy = getCopy(locale);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [nowIso, setNowIso] = useState<string>(() => new Date().toISOString());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowIso(new Date().toISOString());
    }, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (records.length === 0) {
      setConfirmClear(false);
    }
  }, [records.length]);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileSelected(file);
    }
    event.target.value = '';
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      onFileSelected(file);
    }
  };

  const latestRecords = records.slice(0, 5);

  return (
    <div className="home-sheet">
      <section className="field-header" aria-labelledby="home-title">
        <div className="field-header-main">
          <time className="mono-stamp" dateTime={nowIso}>
            {formatDateTime(nowIso, locale)}
          </time>
          <h1 id="home-title" className="home-title">
            {copy.homeTitle}
          </h1>
          <p className="home-subtitle">{copy.homeSubtitle}</p>
        </div>

        <div className="site-field">
          <label htmlFor="site-name-input" className="field-label">
            {copy.siteNameLabel}
          </label>
          <input
            id="site-name-input"
            type="text"
            className="site-input"
            value={siteName}
            onChange={(event) => onSiteNameChange(event.target.value)}
            placeholder={copy.siteNamePlaceholder}
            maxLength={60}
            autoComplete="off"
          />
        </div>
      </section>

      <div className="home-primary-grid">
        <section className="upload-section" aria-label={copy.dropZoneTitle}>
          <div
            className={`drop-zone${isDragging ? ' is-dragging' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <span className="corner-tick corner-tl" aria-hidden="true" />
            <span className="corner-tick corner-tr" aria-hidden="true" />
            <span className="corner-tick corner-bl" aria-hidden="true" />
            <span className="corner-tick corner-br" aria-hidden="true" />

            <div className="drop-zone-body">
              <span className="drop-zone-label">
                {isDragging ? copy.dropZoneDragHint : copy.dropZoneTitle}
              </span>

              <input
                ref={fileInputRef}
                id="photo-file-input"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only-input"
                aria-label={copy.dropZoneButton}
                onChange={handleInputChange}
              />

              <button
                type="button"
                className="btn-primary drop-zone-cta"
                onClick={() => fileInputRef.current?.click()}
              >
                {copy.dropZoneButton}
              </button>

              <p className="drop-zone-hint">{copy.dropZoneHint}</p>
            </div>
          </div>

          {uploadError && (
            <p className="inline-error" role="alert">
              {uploadError}
            </p>
          )}

          {pendingUpload && !hasEndpoint && (
            <div className="demo-upload-panel" role="region" aria-label={copy.demoUploadChooseTask}>
              <div className="demo-upload-header">
                <img
                  src={pendingUpload.dataUrl}
                  alt={copy.photoUploadedAlt}
                  className="demo-upload-thumb"
                />
                <div className="demo-upload-meta">
                  <p className="demo-upload-filename">{pendingUpload.fileName}</p>
                  <p className="demo-upload-notice">{copy.demoUploadNotice}</p>
                </div>
                <button
                  type="button"
                  className="btn-text demo-upload-clear"
                  onClick={onClearPendingUpload}
                >
                  {copy.demoUploadClear}
                </button>
              </div>

              <p className="demo-upload-prompt">{copy.demoUploadChooseTask}</p>
              <div className="demo-upload-tasks">
                {TASK_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    className="btn-outline task-inline-btn"
                    onClick={() => onSelectTask(tpl.id, true)}
                  >
                    {tpl.label[locale]}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="samples-section" aria-labelledby="samples-heading">
          <div className="section-bar">
            <h2 id="samples-heading" className="section-title">
              {copy.samplesHeading}
            </h2>
            <span className="section-hint">{copy.samplesHint}</span>
          </div>

          <ul className="sample-list">
            {SCENARIOS.map((scenario) => {
              const score = calculateRiskScore(scenario.hazards);
              const grade = gradeFromScore(score);
              const summaryText = formatSeveritySummary(scenario.hazards, locale);

              return (
                <li key={scenario.id} className="sample-item">
                  <button
                    type="button"
                    className="sample-row"
                    onClick={() => onSelectSample(scenario.id)}
                  >
                    <img
                      src={scenario.image}
                      alt={scenario.photoAlt[locale]}
                      className="sample-thumb"
                      loading="lazy"
                      width={96}
                      height={72}
                    />
                    <span className="sample-info">
                      <span className="sample-title">{scenario.title[locale]}</span>
                      <span className="sample-place">{scenario.place[locale]}</span>
                      <span className="sample-counts">{summaryText}</span>
                    </span>
                    <span className="sample-score-col" data-grade={grade}>
                      <span className="sample-score">{score}</span>
                      <span className="sample-grade">{GRADE_LABELS[grade][locale]}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <section className="tasks-section" aria-labelledby="tasks-heading">
        <div className="section-bar">
          <h2 id="tasks-heading" className="section-title">
            {copy.tasksHeading}
          </h2>
          <span className="section-hint">{copy.tasksHint}</span>
        </div>

        <div className="task-grid">
          {TASK_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              className="task-chip"
              onClick={() => onSelectTask(tpl.id, false)}
            >
              <span className="task-chip-label">{tpl.label[locale]}</span>
              <span className="task-chip-note">{tpl.note[locale]}</span>
            </button>
          ))}
        </div>
      </section>

      {latestRecords.length > 0 && (
        <section className="recent-section" aria-labelledby="recent-heading">
          <div className="section-bar">
            <h2 id="recent-heading" className="section-title">
              {copy.recentHeading}
            </h2>

            {confirmClear ? (
              <div className="confirm-inline">
                <button
                  type="button"
                  className="btn-text is-danger"
                  onClick={() => {
                    onClearRecords();
                    setConfirmClear(false);
                  }}
                >
                  {copy.clearAllConfirm}
                </button>
                <button
                  type="button"
                  className="btn-text"
                  onClick={() => setConfirmClear(false)}
                >
                  {copy.cancel}
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn-text"
                onClick={() => setConfirmClear(true)}
              >
                {copy.clearAll}
              </button>
            )}
          </div>

          <ul className="recent-list">
            {latestRecords.map((record) => {
              const label = buildHistoryLabel(record, locale);
              return (
                <li key={record.id} className="recent-row">
                  <button
                    type="button"
                    className="recent-open-btn"
                    onClick={() => onOpenRecord(record)}
                  >
                    <span className="recent-label">{label}</span>
                  </button>
                  <button
                    type="button"
                    className="recent-delete-btn"
                    aria-label={copy.deleteRecordAria(label)}
                    onClick={() => onDeleteRecord(record.id)}
                  >
                    ×
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
