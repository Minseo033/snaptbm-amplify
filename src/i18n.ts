import type { Locale } from './lib/types';

export interface CopyBundle {
  brandTagline: string;
  engineDemo: string;
  engineBedrock: string;
  localeLabelKo: string;
  localeLabelEn: string;
  localeToggleGroup: string;
  homeTitle: string;
  homeSubtitle: string;
  siteNameLabel: string;
  siteNamePlaceholder: string;
  dropZoneTitle: string;
  dropZoneButton: string;
  dropZoneHint: string;
  dropZoneDragHint: string;
  errorUnsupportedType: string;
  errorFileTooLarge: string;
  errorReadFailed: string;
  demoUploadNotice: string;
  demoUploadChooseTask: string;
  demoUploadClear: string;
  samplesHeading: string;
  samplesHint: string;
  tasksHeading: string;
  tasksHint: string;
  recentHeading: string;
  clearAll: string;
  clearAllConfirm: string;
  cancel: string;
  deleteRecordAria: (label: string) => string;
  footerDemo: string;
  footerBedrock: string;
  analyzingHeading: string;
  analyzingSteps: readonly [string, string, string];
  analyzingErrorHeading: string;
  analyzingFallbackHeading: string;
  analyzingErrorTimeout: string;
  analyzingErrorHttp: string;
  analyzingErrorParse: string;
  analyzingErrorNetwork: string;
  backToHome: string;
  riskScoreLabel: string;
  findingsHeading: (count: number) => string;
  fieldEvidence: string;
  fieldCheck: string;
  fieldAction: string;
  fieldRule: string;
  photoNoMarkupCaption: string;
  photoMarkupHint: (count: number) => string;
  photoUploadedAlt: string;
  tbmHeading: string;
  tbmStart: string;
  tbmStop: string;
  tbmRestart: string;
  tbmDoneBadge: string;
  tbmCopyBrief: string;
  tbmCopyFull: string;
  checklistHeading: string;
  actionCopy: string;
  actionSave: string;
  actionPrint: string;
  actionPrintShort: string;
  noticeCopied: string;
  noticeBriefCopied: string;
  noticeCopyFailed: string;
  noticeSaved: string;
  noticeDeleted: string;
  noticeCleared: string;
  worksheetSiteLabel: string;
  worksheetDateLabel: string;
  worksheetVerdictLabel: string;
  worksheetHazardsHeader: string;
  worksheetTbmHeader: string;
  worksheetChecklistHeader: string;
  hazardMarkerAria: (index: number, title: string) => string;
}

const KO: CopyBundle = {
  brandTagline: '현장 사진 → 10초 TBM',
  engineDemo: '데모 엔진',
  engineBedrock: 'Bedrock 연결',
  localeLabelKo: '한국어',
  localeLabelEn: 'EN',
  localeToggleGroup: '언어 선택',
  homeTitle: '사진 한 장, 10초 TBM',
  homeSubtitle: '현장 사진에서 위험요인을 짚고 작업 전 10초 브리핑과 체크리스트를 만듭니다.',
  siteNameLabel: '현장명',
  siteNamePlaceholder: '현장명 (선택)',
  dropZoneTitle: '현장 사진',
  dropZoneButton: '사진 찍기 / 선택',
  dropZoneHint: 'JPEG, PNG, WebP · 최대 8MB',
  dropZoneDragHint: '사진을 여기에 놓으세요',
  errorUnsupportedType: '지원하지 않는 파일 형식입니다. JPEG, PNG, WebP 사진을 선택하세요.',
  errorFileTooLarge: '파일 크기가 8MB를 넘습니다. 더 작은 사진을 선택하세요.',
  errorReadFailed: '사진을 읽지 못했습니다. 다른 사진으로 다시 시도하세요.',
  demoUploadNotice:
    '데모 엔진은 사진을 판독하지 않습니다. 작업 유형을 고르면 표준 체크리스트로 TBM을 만들고, 사진은 일지에 함께 붙습니다.',
  demoUploadChooseTask: '이 사진의 작업 유형을 고르세요',
  demoUploadClear: '사진 취소',
  samplesHeading: '예시 현장 3개',
  samplesHint: '한 번 눌러 바로 확인',
  tasksHeading: '작업 유형으로 표준 TBM',
  tasksHint: '사진 없이 바로 시작',
  recentHeading: '최근 TBM 일지',
  clearAll: '전체 지우기',
  clearAllConfirm: '삭제 확인',
  cancel: '취소',
  deleteRecordAria: (label) => `기록 삭제: ${label}`,
  footerDemo: '데모 엔진 사용 중. 사진은 브라우저 밖으로 나가지 않습니다.',
  footerBedrock: 'Bedrock 연결됨. 사진은 설정된 분석 서버로 전송됩니다.',
  analyzingHeading: '현장 사진 분석 중',
  analyzingSteps: ['사진 확인', '위험요인 판별', 'TBM 작성'],
  analyzingErrorHeading: '사진 분석을 완료하지 못했습니다',
  analyzingFallbackHeading: '표준 체크리스트로 계속',
  analyzingErrorTimeout: '분석 서버 응답이 20초를 넘겼습니다. 아래에서 작업 유형을 고르면 표준 체크리스트로 계속할 수 있습니다.',
  analyzingErrorHttp: '분석 서버가 오류를 반환했습니다. 아래에서 작업 유형을 골라 표준 체크리스트로 계속하세요.',
  analyzingErrorParse: '분석 응답을 해석하지 못했습니다. 아래에서 작업 유형을 골라 표준 체크리스트로 계속하세요.',
  analyzingErrorNetwork: '분석 서버에 연결하지 못했습니다. 아래에서 작업 유형을 골라 표준 체크리스트로 계속하세요.',
  backToHome: '← 다른 사진',
  riskScoreLabel: '위험도',
  findingsHeading: (count) => `위험요인 ${count}`,
  fieldEvidence: '사진에서',
  fieldCheck: '현장 확인',
  fieldAction: '즉시 조치',
  fieldRule: '기준',
  photoNoMarkupCaption: '판독 표시 없음 · 표준 체크리스트',
  photoMarkupHint: (count) => `표시 ${count}개 · 번호를 누르면 해당 항목으로 이동합니다`,
  photoUploadedAlt: '첨부한 현장 사진',
  tbmHeading: '10초 TBM 브리핑',
  tbmStart: '10초 시작',
  tbmStop: '멈춤',
  tbmRestart: '다시 시작',
  tbmDoneBadge: '완료',
  tbmCopyBrief: '브리핑 복사',
  tbmCopyFull: '일지 전체 복사',
  checklistHeading: '작업 전 확인',
  actionCopy: '복사',
  actionSave: '일지 저장',
  actionPrint: '인쇄 / PDF',
  actionPrintShort: '인쇄',
  noticeCopied: '복사됨',
  noticeBriefCopied: '브리핑 복사됨',
  noticeCopyFailed: '클립보드 복사에 실패했습니다',
  noticeSaved: '저장됨',
  noticeDeleted: '삭제됨',
  noticeCleared: '기록을 모두 지웠습니다',
  worksheetSiteLabel: '현장',
  worksheetDateLabel: '일시',
  worksheetVerdictLabel: '판정',
  worksheetHazardsHeader: '위험요인',
  worksheetTbmHeader: '10초 TBM 브리핑 (KO / EN)',
  worksheetChecklistHeader: '작업 전 확인 체크리스트',
  hazardMarkerAria: (index, title) => `위험요인 ${index}: ${title}`,
};

const EN: CopyBundle = {
  brandTagline: 'One photo → 10s TBM',
  engineDemo: 'Demo engine',
  engineBedrock: 'Bedrock connected',
  localeLabelKo: '한국어',
  localeLabelEn: 'EN',
  localeToggleGroup: 'Language',
  homeTitle: 'One photo. A 10-second TBM.',
  homeSubtitle: 'Pin hazards on a worksite photo and produce a bilingual 10-second briefing and pre-work checklist.',
  siteNameLabel: 'Site name',
  siteNamePlaceholder: 'Site name (optional)',
  dropZoneTitle: 'Worksite photo',
  dropZoneButton: 'Take or choose photo',
  dropZoneHint: 'JPEG, PNG, WebP · up to 8 MB',
  dropZoneDragHint: 'Drop photo here',
  errorUnsupportedType: 'Unsupported file type. Choose a JPEG, PNG, or WebP image.',
  errorFileTooLarge: 'File exceeds 8 MB. Choose a smaller photo.',
  errorReadFailed: 'Could not read the image. Try another file.',
  demoUploadNotice:
    'The demo engine does not inspect photos. Pick a task type to generate a standard checklist TBM; your photo stays attached to the sheet.',
  demoUploadChooseTask: 'Choose a task type for this photo',
  demoUploadClear: 'Remove photo',
  samplesHeading: '3 sample sites',
  samplesHint: 'Open in one click',
  tasksHeading: 'Standard TBM by task',
  tasksHint: 'Start without a photo',
  recentHeading: 'Recent TBM records',
  clearAll: 'Clear all',
  clearAllConfirm: 'Confirm clear',
  cancel: 'Cancel',
  deleteRecordAria: (label) => `Delete record: ${label}`,
  footerDemo: 'Demo engine active. Photos never leave this browser.',
  footerBedrock: 'Bedrock connected. Photos are sent to the configured analysis server.',
  analyzingHeading: 'Inspecting worksite photo',
  analyzingSteps: ['Checking photo', 'Identifying hazards', 'Drafting TBM'],
  analyzingErrorHeading: 'Photo analysis did not complete',
  analyzingFallbackHeading: 'Continue with a standard checklist',
  analyzingErrorTimeout: 'Analysis server timed out after 20 seconds. Pick a task type below to continue with a standard checklist.',
  analyzingErrorHttp: 'Analysis server returned an error. Pick a task type below to continue with a standard checklist.',
  analyzingErrorParse: 'Could not read the analysis response. Pick a task type below to continue with a standard checklist.',
  analyzingErrorNetwork: 'Could not reach the analysis server. Pick a task type below to continue with a standard checklist.',
  backToHome: '← Another photo',
  riskScoreLabel: 'Risk',
  findingsHeading: (count) => `Hazards (${count})`,
  fieldEvidence: 'In photo',
  fieldCheck: 'Site check',
  fieldAction: 'Action now',
  fieldRule: 'Reference',
  photoNoMarkupCaption: 'No markup · Standard checklist',
  photoMarkupHint: (count) => `${count} marked · Select a number to jump to that finding`,
  photoUploadedAlt: 'Attached worksite photo',
  tbmHeading: '10-second TBM brief',
  tbmStart: 'Start 10s',
  tbmStop: 'Stop',
  tbmRestart: 'Restart',
  tbmDoneBadge: 'Done',
  tbmCopyBrief: 'Copy brief',
  tbmCopyFull: 'Copy full sheet',
  checklistHeading: 'Pre-work checklist',
  actionCopy: 'Copy',
  actionSave: 'Save record',
  actionPrint: 'Print / PDF',
  actionPrintShort: 'Print',
  noticeCopied: 'Copied',
  noticeBriefCopied: 'Brief copied',
  noticeCopyFailed: 'Clipboard copy failed',
  noticeSaved: 'Saved',
  noticeDeleted: 'Deleted',
  noticeCleared: 'All records cleared',
  worksheetSiteLabel: 'Site',
  worksheetDateLabel: 'Date',
  worksheetVerdictLabel: 'Verdict',
  worksheetHazardsHeader: 'Hazards',
  worksheetTbmHeader: '10-second TBM brief (KO / EN)',
  worksheetChecklistHeader: 'Pre-work checklist',
  hazardMarkerAria: (index, title) => `Hazard ${index}: ${title}`,
};

export const COPY: Record<Locale, CopyBundle> = { ko: KO, en: EN };

export function getCopy(locale: Locale): CopyBundle {
  return COPY[locale];
}

export function formatDateTime(iso: string, locale: Locale): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }

  try {
    const tag = locale === 'ko' ? 'ko-KR' : 'en-GB';
    const formatter = new Intl.DateTimeFormat(tag, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const parts = formatter.formatToParts(date);
    const map = new Map<string, string>();
    for (const part of parts) {
      if (part.type !== 'literal') {
        map.set(part.type, part.value);
      }
    }
    const y = map.get('year');
    const m = map.get('month');
    const d = map.get('day');
    const h = map.get('hour');
    const min = map.get('minute');
    if (y && m && d && h && min) {
      const hh = h === '24' ? '00' : h;
      if (locale === 'ko') {
        return `${y}. ${m}. ${d}. ${hh}:${min}`;
      }
      return `${d}/${m}/${y}, ${hh}:${min}`;
    }
    return formatter.format(date);
  } catch {
    return iso.slice(0, 16).replace('T', ' ');
  }
}
