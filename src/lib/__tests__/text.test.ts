import { describe, expect, it } from 'vitest';
import { analyzeSample, analyzeTask } from '../analyzer';
import { buildHistoryLabel, buildTbmText, buildWorksheetText } from '../text';

describe('text export', () => {
  it('buildWorksheetText includes title, score, hazards in locale, both TBM languages, and checked state', () => {
    const base = analyzeSample('scaffold-exterior', { siteName: '서초 신축현장' });
    const report = {
      ...base,
      createdAt: '2027-01-05T08:12:00.000Z',
      checked: [base.checklist[0].id, base.checklist[2].id],
    };

    const koText = buildWorksheetText(report, 'ko');
    expect(koText).toContain('3층 외벽 비계 작업');
    expect(koText).toContain('서초 신축현장');
    expect(koText).toContain('작업 중지 73/100');
    for (const h of report.hazards) {
      expect(koText).toContain(h.title.ko);
      expect(koText).toContain(h.action.ko);
    }
    // Both KO and EN TBM lines must be present
    expect(koText).toContain(report.tbm[0].ko);
    expect(koText).toContain(report.tbm[0].en);
    // Checked vs unchecked marks
    expect(koText).toContain(`[x] ${report.checklist[0].text.ko}`);
    expect(koText).toContain(`[ ] ${report.checklist[1].text.ko}`);
    expect(koText).toContain(`[x] ${report.checklist[2].text.ko}`);

    const enText = buildWorksheetText(report, 'en');
    expect(enText).toContain('Third-floor exterior scaffold');
    expect(enText).toContain('STOP WORK 73/100');
    for (const h of report.hazards) {
      expect(enText).toContain(h.title.en);
    }
    expect(enText).toContain(`[x] ${report.checklist[0].text.en}`);
  });

  it('buildWorksheetText uses check label for task templates', () => {
    const report = analyzeTask('confined-space');
    const koText = buildWorksheetText(report, 'ko');
    expect(koText).toContain('현장 확인:');
    expect(koText).not.toContain('사진에서:');
  });

  it('buildTbmText numbers lines with Korean and English pairs', () => {
    const report = analyzeSample('trench-sidewalk');
    const brief = buildTbmText(report);
    const lines = brief.split('\n');
    expect(lines).toHaveLength(report.tbm.length * 2);
    expect(brief).toContain(`1. ${report.tbm[0].ko}`);
    expect(brief).toContain(`   ${report.tbm[0].en}`);
    expect(brief).toContain(`${report.tbm.length}. ${report.tbm[report.tbm.length - 1].ko}`);
  });

  it('buildHistoryLabel includes date, site or title, verdict, and score', () => {
    const report = {
      ...analyzeSample('scaffold-exterior'),
      createdAt: '2027-01-05T08:12:00',
    };

    const koLabel = buildHistoryLabel(report, 'ko');
    expect(koLabel).toContain('2027. 01. 05. 08:12');
    expect(koLabel).toContain('3층 외벽 비계 작업');
    expect(koLabel).toContain('작업 중지 73');

    const enLabel = buildHistoryLabel(report, 'en');
    expect(enLabel).toContain('Third-floor exterior scaffold');
    expect(enLabel).toContain('STOP WORK 73');

    const customSiteReport = { ...report, siteName: '강남 A블록' };
    expect(buildHistoryLabel(customSiteReport, 'ko')).toContain('강남 A블록');
  });
});
