import { describe, expect, it } from 'vitest';
import { analyzeSample } from '../analyzer';
import {
  calculateRiskScore,
  formatSeveritySummary,
  GRADE_LABELS,
  gradeFromScore,
  SEVERITY_LABELS,
  SEVERITY_WEIGHTS,
  severityCounts,
} from '../scoring';

describe('scoring', () => {
  it('computes single and combined risk scores using the multiplicative weight formula', () => {
    expect(calculateRiskScore([])).toBe(0);
    expect(calculateRiskScore([{ severity: 'critical' }])).toBe(35);
    expect(calculateRiskScore([{ severity: 'high' }])).toBe(20);
    expect(calculateRiskScore([{ severity: 'medium' }])).toBe(10);
    expect(calculateRiskScore([{ severity: 'low' }])).toBe(4);

    // 1 - (1 - 0.35) * (1 - 0.20) = 1 - 0.52 = 0.48 -> 48
    expect(
      calculateRiskScore([{ severity: 'critical' }, { severity: 'high' }]),
    ).toBe(48);

    // Clamp at 100 even with many critical hazards
    const manyCritical = Array.from({ length: 20 }, () => ({
      severity: 'critical' as const,
    }));
    expect(calculateRiskScore(manyCritical)).toBe(100);
    expect(SEVERITY_WEIGHTS).toEqual({
      critical: 0.35,
      high: 0.2,
      medium: 0.1,
      low: 0.04,
    });
  });

  it('produces exact expected scores for the three built-in scenarios (73 / 70 / 63)', () => {
    const scaffold = analyzeSample('scaffold-exterior');
    const panel = analyzeSample('panel-basement');
    const trench = analyzeSample('trench-sidewalk');

    expect(scaffold.score).toBe(73);
    expect(scaffold.grade).toBe('stop');

    expect(panel.score).toBe(70);
    expect(panel.grade).toBe('stop');

    expect(trench.score).toBe(63);
    expect(trench.grade).toBe('fix');
  });

  it('maps score thresholds to the right grade', () => {
    expect(gradeFromScore(100)).toBe('stop');
    expect(gradeFromScore(70)).toBe('stop');
    expect(gradeFromScore(69)).toBe('fix');
    expect(gradeFromScore(45)).toBe('fix');
    expect(gradeFromScore(44)).toBe('caution');
    expect(gradeFromScore(20)).toBe('caution');
    expect(gradeFromScore(19)).toBe('go');
    expect(gradeFromScore(0)).toBe('go');
  });

  it('counts hazards per severity and formats bilingual summaries', () => {
    const hazards = [
      { severity: 'critical' as const },
      { severity: 'critical' as const },
      { severity: 'high' as const },
      { severity: 'low' as const },
    ];

    expect(severityCounts(hazards)).toEqual({
      critical: 2,
      high: 1,
      medium: 0,
      low: 1,
    });

    expect(formatSeveritySummary(hazards, 'ko')).toBe('치명 2 · 높음 1 · 낮음 1');
    expect(formatSeveritySummary(hazards, 'en')).toBe('Critical 2 · High 1 · Low 1');
    expect(formatSeveritySummary([], 'ko')).toBe('위험요인 없음');
    expect(formatSeveritySummary([], 'en')).toBe('No hazards');

    expect(SEVERITY_LABELS.critical).toEqual({ ko: '치명', en: 'Critical' });
    expect(GRADE_LABELS.stop).toEqual({ ko: '작업 중지', en: 'STOP WORK' });
    expect(GRADE_LABELS.fix).toEqual({ ko: '즉시 보완', en: 'FIX FIRST' });
    expect(GRADE_LABELS.caution).toEqual({ ko: '주의', en: 'CAUTION' });
    expect(GRADE_LABELS.go).toEqual({ ko: '진행 가능', en: 'GO' });
  });
});
