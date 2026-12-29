import { formatDateTime, getCopy } from '../i18n';
import { GRADE_LABELS, SEVERITY_LABELS } from './scoring';
import type { Locale, Report } from './types';

export function buildTbmText(report: Report): string {
  return report.tbm
    .map((line, index) => `${index + 1}. ${line.ko}\n   ${line.en}`)
    .join('\n');
}

export function buildWorksheetText(report: Report, locale: Locale): string {
  const copy = getCopy(locale);
  const verdict = GRADE_LABELS[report.grade][locale];
  const dateText = formatDateTime(report.createdAt, locale);

  const lines: string[] = [];
  lines.push(`SnapTBM — ${report.title[locale]}`);
  if (report.subtitle) {
    lines.push(report.subtitle[locale]);
  }
  lines.push(`${copy.worksheetDateLabel}: ${dateText} (${report.id})`);
  lines.push(`${copy.worksheetSiteLabel}: ${report.siteName}`);
  lines.push(`${copy.worksheetVerdictLabel}: ${verdict} ${report.score}/100`);
  lines.push('');
  lines.push(report.summary[locale]);
  lines.push('');

  lines.push(`[${copy.worksheetHazardsHeader} (${report.hazards.length})]`);
  report.hazards.forEach((hazard, index) => {
    const sevLabel = SEVERITY_LABELS[hazard.severity][locale];
    lines.push(`${index + 1}. [${sevLabel}] ${hazard.title[locale]}`);
    if (hazard.evidence) {
      lines.push(`   ${copy.fieldEvidence}: ${hazard.evidence[locale]}`);
    } else if (hazard.check) {
      lines.push(`   ${copy.fieldCheck}: ${hazard.check[locale]}`);
    }
    lines.push(`   ${copy.fieldAction}: ${hazard.action[locale]}`);
    if (hazard.rule) {
      lines.push(`   ${copy.fieldRule}: ${hazard.rule[locale]}`);
    }
  });

  lines.push('');
  lines.push(`[${copy.worksheetTbmHeader}]`);
  lines.push(buildTbmText(report));

  lines.push('');
  const checkedSet = new Set(report.checked);
  lines.push(
    `[${copy.worksheetChecklistHeader} (${report.checked.length}/${report.checklist.length})]`,
  );
  report.checklist.forEach((item) => {
    const mark = checkedSet.has(item.id) ? '[x]' : '[ ]';
    lines.push(`${mark} ${item.text[locale]}`);
  });

  return lines.join('\n');
}

export function getDisplaySiteLabel(report: Report, locale: Locale): string {
  const site = report.siteName.trim();
  const isDefaultName =
    site.length === 0 ||
    site === report.title.ko ||
    site === report.title.en ||
    (report.source === 'template' &&
      (report.title.ko === `${site} 표준 체크리스트` ||
        report.title.en === `${site} standard checklist`));
  return isDefaultName ? report.title[locale] : report.siteName;
}

export function buildHistoryLabel(report: Report, locale: Locale): string {
  const dateText = formatDateTime(report.createdAt, locale);
  const verdict = GRADE_LABELS[report.grade][locale];
  const label = getDisplaySiteLabel(report, locale);
  return `${dateText} · ${label} · ${verdict} ${report.score}`;
}
