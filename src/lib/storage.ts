import type { Locale, Report } from './types';

export const RECORDS_KEY = 'snaptbm.records.v1';
export const LOCALE_KEY = 'snaptbm.locale.v1';
export const SITE_KEY = 'snaptbm.site.v1';
export const MAX_RECORDS = 20;

function getStorage(): Storage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

function isReportLike(value: unknown): value is Report {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.createdAt === 'string' &&
    typeof candidate.siteName === 'string' &&
    typeof candidate.score === 'number' &&
    typeof candidate.grade === 'string' &&
    typeof candidate.title === 'object' &&
    candidate.title !== null &&
    Array.isArray(candidate.hazards) &&
    Array.isArray(candidate.tbm) &&
    Array.isArray(candidate.checklist) &&
    Array.isArray(candidate.checked)
  );
}

function writeRecords(records: Report[]): Report[] {
  const capped = records.slice(0, MAX_RECORDS);
  const storage = getStorage();
  if (!storage) return capped;

  try {
    storage.setItem(RECORDS_KEY, JSON.stringify(capped));
    return capped;
  } catch {
    // Quota fallback: strip uploaded data URLs from older entries before retrying
    try {
      const compacted = capped.map((item, idx) =>
        idx > 0 && item.imageKind === 'upload'
          ? { ...item, image: undefined, imageKind: 'none' as const }
          : item,
      );
      storage.setItem(RECORDS_KEY, JSON.stringify(compacted));
      return compacted;
    } catch {
      // Final fallback: strip uploaded data URL on current record too
      try {
        const minimal = capped.map((item) =>
          item.imageKind === 'upload'
            ? { ...item, image: undefined, imageKind: 'none' as const }
            : item,
        );
        storage.setItem(RECORDS_KEY, JSON.stringify(minimal));
        return minimal;
      } catch {
        return capped;
      }
    }
  }
}

export function loadRecords(): Report[] {
  const storage = getStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(RECORDS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isReportLike).slice(0, MAX_RECORDS);
  } catch {
    return [];
  }
}

export function saveRecord(report: Report): Report[] {
  const current = loadRecords();
  const filtered = current.filter((item) => item.id !== report.id);
  return writeRecords([report, ...filtered]);
}

export function updateRecord(report: Report): Report[] {
  const current = loadRecords();
  const index = current.findIndex((item) => item.id === report.id);
  if (index === -1) return current;
  const next = [...current];
  next[index] = report;
  return writeRecords(next);
}

export function deleteRecord(id: string): Report[] {
  const current = loadRecords();
  const next = current.filter((item) => item.id !== id);
  return writeRecords(next);
}

export function clearRecords(): Report[] {
  const storage = getStorage();
  try {
    storage?.removeItem(RECORDS_KEY);
  } catch {
    // Ignore storage errors
  }
  return [];
}

export const DEFAULT_LOCALE: Locale = 'en';

export function loadLocale(): Locale {
  const storage = getStorage();
  if (!storage) return DEFAULT_LOCALE;
  try {
    const raw = storage.getItem(LOCALE_KEY);
    return raw === 'ko' ? 'ko' : DEFAULT_LOCALE;
  } catch {
    return DEFAULT_LOCALE;
  }
}

export function saveLocale(locale: Locale): void {
  const storage = getStorage();
  try {
    storage?.setItem(LOCALE_KEY, locale);
  } catch {
    // Ignore storage errors
  }
}

export function loadSiteName(): string {
  const storage = getStorage();
  if (!storage) return '';
  try {
    return storage.getItem(SITE_KEY) ?? '';
  } catch {
    return '';
  }
}

export function saveSiteName(siteName: string): void {
  const storage = getStorage();
  try {
    if (siteName.trim().length === 0) {
      storage?.removeItem(SITE_KEY);
    } else {
      storage?.setItem(SITE_KEY, siteName);
    }
  } catch {
    // Ignore storage errors
  }
}
