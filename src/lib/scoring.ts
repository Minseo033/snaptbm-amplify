import type { Bilingual, Grade, Hazard, Locale, Severity } from './types';

export const SEVERITY_ORDER: readonly Severity[] = ['critical', 'high', 'medium', 'low'];

export const SEVERITY_WEIGHTS: Record<Severity, number> = {
  critical: 0.35,
  high: 0.2,
  medium: 0.1,
  low: 0.04,
};

export const SEVERITY_LABELS: Record<Severity, Bilingual> = {
  critical: { ko: '치명', en: 'Critical' },
  high: { ko: '높음', en: 'High' },
  medium: { ko: '보통', en: 'Medium' },
  low: { ko: '낮음', en: 'Low' },
};

export const GRADE_LABELS: Record<Grade, Bilingual> = {
  stop: { ko: '작업 중지', en: 'STOP WORK' },
  fix: { ko: '즉시 보완', en: 'FIX FIRST' },
  caution: { ko: '주의', en: 'CAUTION' },
  go: { ko: '진행 가능', en: 'GO' },
};

export function isSeverity(value: unknown): value is Severity {
  return value === 'critical' || value === 'high' || value === 'medium' || value === 'low';
}

export function calculateRiskScore(hazards: readonly Pick<Hazard, 'severity'>[]): number {
  if (hazards.length === 0) return 0;
  let survival = 1;
  for (const hazard of hazards) {
    const weight = SEVERITY_WEIGHTS[hazard.severity] ?? SEVERITY_WEIGHTS.medium;
    survival *= 1 - weight;
  }
  const raw = Math.round(100 * (1 - survival));
  return Math.max(0, Math.min(100, raw));
}

export function gradeFromScore(score: number): Grade {
  if (score >= 70) return 'stop';
  if (score >= 45) return 'fix';
  if (score >= 20) return 'caution';
  return 'go';
}

export function severityCounts(
  hazards: readonly Pick<Hazard, 'severity'>[],
): Record<Severity, number> {
  const counts: Record<Severity, number> = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  };
  for (const hazard of hazards) {
    if (isSeverity(hazard.severity)) {
      counts[hazard.severity] += 1;
    }
  }
  return counts;
}

export function formatSeveritySummary(
  hazards: readonly Pick<Hazard, 'severity'>[],
  locale: Locale,
): string {
  const counts = severityCounts(hazards);
  const parts: string[] = [];
  for (const sev of SEVERITY_ORDER) {
    if (counts[sev] > 0) {
      parts.push(`${SEVERITY_LABELS[sev][locale]} ${counts[sev]}`);
    }
  }
  if (parts.length === 0) {
    return locale === 'ko' ? '위험요인 없음' : 'No hazards';
  }
  return parts.join(' · ');
}
