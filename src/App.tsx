import { useCallback, useEffect, useRef, useState } from 'react';
import { Analyzing } from './components/Analyzing';
import { Header } from './components/Header';
import { Home, type PendingUpload } from './components/Home';
import { ReportView } from './components/ReportView';
import { getCopy } from './i18n';
import {
  analyticsEndpoint,
  AnalyzeError,
  analyzePhotoWithEndpoint,
  analyzeSample,
  analyzeTask,
} from './lib/analyzer';
import {
  clearRecords,
  deleteRecord,
  loadLocale,
  loadRecords,
  loadSiteName,
  saveLocale,
  saveRecord,
  saveSiteName,
  updateRecord,
} from './lib/storage';
import { buildTbmText, buildWorksheetText } from './lib/text';
import type { Locale, Report, TaskId } from './lib/types';

type View = 'home' | 'analyzing' | 'report';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const MIN_ANALYZING_MS = 900;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read image data'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function App() {
  const [view, setView] = useState<View>('home');
  const [locale, setLocale] = useState<Locale>(() => loadLocale());
  const [report, setReport] = useState<Report | null>(null);
  const [records, setRecords] = useState<Report[]>(() => loadRecords());
  const [siteName, setSiteName] = useState<string>(() => loadSiteName());
  const [selectedHazardId, setSelectedHazardId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pendingUpload, setPendingUpload] = useState<PendingUpload | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [analyzingError, setAnalyzingError] = useState<string | null>(null);

  const noticeTimerRef = useRef<number | null>(null);
  const requestSeqRef = useRef(0);

  const hasEndpoint = Boolean(analyticsEndpoint);
  const copy = getCopy(locale);

  useEffect(() => {
    document.documentElement.lang = locale;
    saveLocale(locale);
  }, [locale]);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const showNotice = useCallback((message: string) => {
    setNotice(message);
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice(null);
      noticeTimerRef.current = null;
    }, 2500);
  }, []);

  const handleSiteNameChange = useCallback((value: string) => {
    setSiteName(value);
    saveSiteName(value);
  }, []);

  const handleGoHome = useCallback(() => {
    requestSeqRef.current += 1;
    setView('home');
    setSelectedHazardId(null);
    setAnalyzingError(null);
  }, []);

  const openReport = useCallback((nextReport: Report) => {
    setReport(nextReport);
    setSelectedHazardId(null);
    setAnalyzingError(null);
    setUploadError(null);
    setView('report');
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0 });
    }
  }, []);

  const handleSelectSample = useCallback(
    (scenarioId: string) => {
      const next = analyzeSample(scenarioId, { siteName });
      setPendingUpload(null);
      openReport(next);
    },
    [openReport, siteName],
  );

  const handleSelectTask = useCallback(
    (taskId: TaskId, attachPendingImage = false) => {
      const image = attachPendingImage ? pendingUpload?.dataUrl : undefined;
      const next = analyzeTask(taskId, { siteName, image });
      if (attachPendingImage) {
        setPendingUpload(null);
      }
      openReport(next);
    },
    [openReport, pendingUpload, siteName],
  );

  const mapAnalyzeError = useCallback(
    (error: unknown): string => {
      if (error instanceof AnalyzeError) {
        switch (error.code) {
          case 'timeout':
            return copy.analyzingErrorTimeout;
          case 'http':
            return copy.analyzingErrorHttp;
          case 'parse':
            return copy.analyzingErrorParse;
          case 'network':
            return copy.analyzingErrorNetwork;
        }
      }
      return copy.analyzingErrorNetwork;
    },
    [copy],
  );

  const handleFileSelected = useCallback(
    async (file: File) => {
      setUploadError(null);
      setAnalyzingError(null);

      if (!ALLOWED_MIME_TYPES.has(file.type)) {
        setUploadError(copy.errorUnsupportedType);
        return;
      }

      if (file.size > MAX_UPLOAD_BYTES) {
        setUploadError(copy.errorFileTooLarge);
        return;
      }

      let dataUrl: string;
      try {
        dataUrl = await readFileAsDataUrl(file);
      } catch {
        setUploadError(copy.errorReadFailed);
        return;
      }

      const upload: PendingUpload = { dataUrl, fileName: file.name };
      setPendingUpload(upload);

      if (!hasEndpoint) {
        return;
      }

      const seq = requestSeqRef.current + 1;
      requestSeqRef.current = seq;
      setView('analyzing');

      const [result] = await Promise.allSettled([
        analyzePhotoWithEndpoint(dataUrl, null, { siteName }),
        sleep(MIN_ANALYZING_MS),
      ]);

      if (requestSeqRef.current !== seq) return;

      if (result.status === 'fulfilled') {
        setPendingUpload(null);
        openReport(result.value);
      } else {
        setAnalyzingError(mapAnalyzeError(result.reason));
      }
    },
    [copy, hasEndpoint, mapAnalyzeError, openReport, siteName],
  );

  const handleToggleCheck = useCallback((itemId: string) => {
    setReport((current) => {
      if (!current) return current;
      const exists = current.checked.includes(itemId);
      const checked = exists
        ? current.checked.filter((id) => id !== itemId)
        : [...current.checked, itemId];
      const next: Report = { ...current, checked };
      const updatedRecords = updateRecord(next);
      setRecords(updatedRecords);
      return next;
    });
  }, []);

  const handleSaveReport = useCallback(() => {
    if (!report) return;
    const updated = saveRecord(report);
    setRecords(updated);
    showNotice(copy.noticeSaved);
  }, [copy.noticeSaved, report, showNotice]);

  const handleCopyWorksheet = useCallback(async () => {
    if (!report) return;
    const ok = await copyToClipboard(buildWorksheetText(report, locale));
    showNotice(ok ? copy.noticeCopied : copy.noticeCopyFailed);
  }, [copy.noticeCopied, copy.noticeCopyFailed, locale, report, showNotice]);

  const handleCopyBrief = useCallback(async () => {
    if (!report) return;
    const ok = await copyToClipboard(buildTbmText(report));
    showNotice(ok ? copy.noticeBriefCopied : copy.noticeCopyFailed);
  }, [copy.noticeBriefCopied, copy.noticeCopyFailed, report, showNotice]);

  const handleDeleteRecord = useCallback(
    (id: string) => {
      const updated = deleteRecord(id);
      setRecords(updated);
      showNotice(copy.noticeDeleted);
    },
    [copy.noticeDeleted, showNotice],
  );

  const handleClearRecords = useCallback(() => {
    const updated = clearRecords();
    setRecords(updated);
    showNotice(copy.noticeCleared);
  }, [copy.noticeCleared, showNotice]);

  return (
    <div className="app-shell">
      <Header
        locale={locale}
        onLocaleChange={setLocale}
        hasEndpoint={hasEndpoint}
        onGoHome={handleGoHome}
        isHome={view === 'home'}
      />

      <main className="app-main">
        {view === 'home' && (
          <Home
            locale={locale}
            siteName={siteName}
            onSiteNameChange={handleSiteNameChange}
            hasEndpoint={hasEndpoint}
            pendingUpload={pendingUpload}
            uploadError={uploadError}
            onFileSelected={handleFileSelected}
            onClearPendingUpload={() => {
              setPendingUpload(null);
              setUploadError(null);
            }}
            onSelectSample={handleSelectSample}
            onSelectTask={handleSelectTask}
            records={records}
            onOpenRecord={openReport}
            onDeleteRecord={handleDeleteRecord}
            onClearRecords={handleClearRecords}
          />
        )}

        {view === 'analyzing' && (
          <Analyzing
            locale={locale}
            imagePreview={pendingUpload?.dataUrl}
            errorMessage={analyzingError}
            onFallbackTask={(taskId) => handleSelectTask(taskId, true)}
            onBack={handleGoHome}
          />
        )}

        {view === 'report' && report && (
          <ReportView
            report={report}
            locale={locale}
            selectedHazardId={selectedHazardId}
            onSelectHazard={setSelectedHazardId}
            onToggleCheck={handleToggleCheck}
            onSave={handleSaveReport}
            onCopyWorksheet={handleCopyWorksheet}
            onCopyBrief={handleCopyBrief}
            onBack={handleGoHome}
            notice={notice}
          />
        )}
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <p className="footer-note">
            {hasEndpoint ? copy.footerBedrock : copy.footerDemo}
          </p>
          {view === 'home' && notice && (
            <span className="footer-notice" role="status" aria-live="polite">
              {notice}
            </span>
          )}
        </div>
      </footer>
    </div>
  );
}

export default App;
