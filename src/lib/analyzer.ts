import scenariosRaw from '../data/scenarios.json';
import taskTemplatesRaw from '../data/taskTemplates.json';
import { calculateRiskScore, gradeFromScore, isSeverity } from './scoring';
import type {
  Bilingual,
  ChecklistItem,
  Hazard,
  Marker,
  Report,
  SampleHazardData,
  ScenarioData,
  Severity,
  TaskId,
  TaskTemplateData,
  TemplateHazardData,
} from './types';

export const TASK_IDS: readonly TaskId[] = [
  'work-at-height',
  'electrical',
  'excavation',
  'hot-work',
  'lifting',
  'confined-space',
];

export function isTaskId(value: unknown): value is TaskId {
  return typeof value === 'string' && (TASK_IDS as readonly string[]).includes(value);
}

const rawEndpoint =
  typeof import.meta !== 'undefined' &&
  typeof import.meta.env !== 'undefined' &&
  typeof import.meta.env.VITE_ANALYZE_ENDPOINT === 'string'
    ? import.meta.env.VITE_ANALYZE_ENDPOINT.trim()
    : '';

export const analyticsEndpoint: string | null = rawEndpoint.length > 0 ? rawEndpoint : null;

export type AnalyzeErrorCode = 'timeout' | 'http' | 'parse' | 'network';

export class AnalyzeError extends Error {
  readonly code: AnalyzeErrorCode;
  readonly status?: number;

  constructor(code: AnalyzeErrorCode, message: string, status?: number) {
    super(message);
    this.name = 'AnalyzeError';
    this.code = code;
    this.status = status;
  }
}

export function isAbortError(error: unknown): boolean {
  if (error instanceof AnalyzeError && error.code === 'timeout') return true;
  if (typeof DOMException !== 'undefined' && error instanceof DOMException && error.name === 'AbortError') {
    return true;
  }
  if (error instanceof Error && error.name === 'AbortError') return true;
  return false;
}

export function generateReportId(): string {
  const timePart = Date.now().toString(36).slice(-4).toUpperCase();
  const randPart = Math.floor(Math.random() * 1679616)
    .toString(36)
    .padStart(4, '0')
    .slice(0, 4)
    .toUpperCase();
  return `TBM-${timePart}${randPart}`;
}

function toSeverity(value: unknown): Severity {
  return isSeverity(value) ? value : 'medium';
}

function toTaskId(value: unknown): TaskId {
  return isTaskId(value) ? value : 'work-at-height';
}

function clampUnit(n: number): number {
  if (!Number.isFinite(n)) return 0.5;
  return Math.max(0, Math.min(1, n));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readBilingual(value: unknown, fallback: Bilingual): Bilingual {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed) return { ko: trimmed, en: trimmed };
    return fallback;
  }
  if (!isRecord(value)) return fallback;
  const ko = typeof value.ko === 'string' ? value.ko.trim() : '';
  const en = typeof value.en === 'string' ? value.en.trim() : '';
  if (!ko && !en) return fallback;
  return {
    ko: ko || en,
    en: en || ko,
  };
}

function readNullableBilingual(value: unknown): Bilingual | null {
  if (value === null || value === undefined) return null;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed ? { ko: trimmed, en: trimmed } : null;
  }
  if (!isRecord(value)) return null;
  const ko = typeof value.ko === 'string' ? value.ko.trim() : '';
  const en = typeof value.en === 'string' ? value.en.trim() : '';
  if (!ko && !en) return null;
  return { ko: ko || en, en: en || ko };
}

function readMarker(value: unknown): Marker | undefined {
  if (!isRecord(value)) return undefined;
  const x = value.x;
  const y = value.y;
  if (typeof x !== 'number' || typeof y !== 'number' || !Number.isFinite(x) || !Number.isFinite(y)) {
    return undefined;
  }
  return { x: clampUnit(x), y: clampUnit(y) };
}

export const SCENARIOS: readonly ScenarioData[] = scenariosRaw.scenarios.map((s): ScenarioData => ({
  id: s.id,
  task: toTaskId(s.task),
  title: { ko: s.title.ko, en: s.title.en },
  place: { ko: s.place.ko, en: s.place.en },
  image: s.image,
  photoAlt: { ko: s.photoAlt.ko, en: s.photoAlt.en },
  summary: { ko: s.summary.ko, en: s.summary.en },
  hazards: s.hazards.map((h): SampleHazardData => ({
    id: h.id,
    severity: toSeverity(h.severity),
    title: { ko: h.title.ko, en: h.title.en },
    evidence: { ko: h.evidence.ko, en: h.evidence.en },
    action: { ko: h.action.ko, en: h.action.en },
    rule: h.rule ? { ko: h.rule.ko, en: h.rule.en } : null,
    marker: { x: clampUnit(h.marker.x), y: clampUnit(h.marker.y) },
  })),
  tbm: s.tbm.map((line) => ({ ko: line.ko, en: line.en })),
  checklist: s.checklist.map((item) => ({
    id: item.id,
    hazardId: item.hazardId ?? null,
    text: { ko: item.text.ko, en: item.text.en },
  })),
}));

export const TASK_TEMPLATES: readonly TaskTemplateData[] = taskTemplatesRaw.templates.map(
  (t): TaskTemplateData => ({
    id: toTaskId(t.id),
    label: { ko: t.label.ko, en: t.label.en },
    note: { ko: t.note.ko, en: t.note.en },
    hazards: t.hazards.map((h): TemplateHazardData => ({
      id: h.id,
      severity: toSeverity(h.severity),
      title: { ko: h.title.ko, en: h.title.en },
      check: { ko: h.check.ko, en: h.check.en },
      action: { ko: h.action.ko, en: h.action.en },
      rule: h.rule ? { ko: h.rule.ko, en: h.rule.en } : null,
    })),
    tbm: t.tbm.map((line) => ({ ko: line.ko, en: line.en })),
    checklist: t.checklist.map((item) => ({
      id: item.id,
      hazardId: null,
      text: { ko: item.text.ko, en: item.text.en },
    })),
  }),
);

export function analyzeSample(scenarioId: string, opts?: { siteName?: string }): Report {
  const scenario = SCENARIOS.find((s) => s.id === scenarioId);
  if (!scenario) {
    throw new Error(`Unknown scenario: ${scenarioId}`);
  }

  const hazards: Hazard[] = scenario.hazards.map((h) => ({
    id: h.id,
    severity: h.severity,
    title: { ...h.title },
    evidence: { ...h.evidence },
    action: { ...h.action },
    rule: h.rule ? { ...h.rule } : null,
    marker: { ...h.marker },
  }));

  const score = calculateRiskScore(hazards);
  const grade = gradeFromScore(score);
  const siteName = opts?.siteName?.trim() || scenario.title.ko;

  return {
    id: generateReportId(),
    source: 'sample',
    engine: 'demo',
    createdAt: new Date().toISOString(),
    siteName,
    taskId: scenario.task,
    title: { ...scenario.title },
    subtitle: { ...scenario.place },
    summary: { ...scenario.summary },
    image: scenario.image,
    imageKind: 'sample',
    photoAlt: { ...scenario.photoAlt },
    hazards,
    tbm: scenario.tbm.map((line) => ({ ...line })),
    checklist: scenario.checklist.map((item) => ({
      id: item.id,
      hazardId: item.hazardId ?? null,
      text: { ...item.text },
    })),
    checked: [],
    score,
    grade,
  };
}

export function analyzeTask(
  taskId: TaskId,
  opts?: { siteName?: string; image?: string },
): Report {
  const template = TASK_TEMPLATES.find((t) => t.id === taskId);
  if (!template) {
    throw new Error(`Unknown task template: ${taskId}`);
  }

  const hazards: Hazard[] = template.hazards.map((h) => ({
    id: h.id,
    severity: h.severity,
    title: { ...h.title },
    check: { ...h.check },
    action: { ...h.action },
    rule: h.rule ? { ...h.rule } : null,
  }));

  const score = calculateRiskScore(hazards);
  const grade = gradeFromScore(score);
  const hasImage = Boolean(opts?.image);
  const siteName = opts?.siteName?.trim() || template.label.ko;

  const summary: Bilingual = hasImage
    ? {
        ko: '사진 판독 없이 작업 유형 표준 체크리스트로 작성했습니다. 첨부 사진은 일지 참고용으로 함께 남깁니다.',
        en: 'Generated from the standard task-type checklist without photo analysis. The attached photo stays with the record for reference.',
      }
    : {
        ko: '사진 판독 없이 작업 유형별 핵심 위험요인과 10초 TBM을 표준 체크리스트로 정리했습니다.',
        en: 'Standard task-type checklist and 10-second TBM without photo analysis.',
      };

  return {
    id: generateReportId(),
    source: 'template',
    engine: 'demo',
    createdAt: new Date().toISOString(),
    siteName,
    taskId: template.id,
    title: {
      ko: `${template.label.ko} 표준 체크리스트`,
      en: `${template.label.en} standard checklist`,
    },
    subtitle: { ...template.note },
    summary,
    image: opts?.image,
    imageKind: hasImage ? 'upload' : 'none',
    hazards,
    tbm: template.tbm.map((line) => ({ ...line })),
    checklist: template.checklist.map((item) => ({
      id: item.id,
      hazardId: item.hazardId ?? null,
      text: { ...item.text },
    })),
    checked: [],
    score,
    grade,
  };
}

const MAX_EDGE_PX = 1280;
const JPEG_QUALITY = 0.82;
const REQUEST_TIMEOUT_MS = 20_000;

export async function downscaleImageDataUrl(imageDataUrl: string): Promise<string> {
  if (typeof document === 'undefined' || typeof Image === 'undefined') {
    return imageDataUrl;
  }
  if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) {
    return imageDataUrl;
  }

  let probeCanvas: HTMLCanvasElement;
  let probeCtx: CanvasRenderingContext2D | null = null;
  try {
    probeCanvas = document.createElement('canvas');
    probeCtx = probeCanvas.getContext('2d');
  } catch {
    return imageDataUrl;
  }
  if (!probeCtx) {
    return imageDataUrl;
  }

  return new Promise<string>((resolve) => {
    let settled = false;
    const finish = (result: string) => {
      if (settled) return;
      settled = true;
      globalThis.clearTimeout(guardTimer);
      resolve(result);
    };

    const guardTimer = globalThis.setTimeout(() => finish(imageDataUrl), 3000);
    const img = new Image();
    img.onload = () => {
      try {
        const naturalW = img.naturalWidth || img.width;
        const naturalH = img.naturalHeight || img.height;
        if (!naturalW || !naturalH) {
          finish(imageDataUrl);
          return;
        }
        const longEdge = Math.max(naturalW, naturalH);
        const scale = longEdge > MAX_EDGE_PX ? MAX_EDGE_PX / longEdge : 1;
        const targetW = Math.max(1, Math.round(naturalW * scale));
        const targetH = Math.max(1, Math.round(naturalH * scale));

        probeCanvas.width = targetW;
        probeCanvas.height = targetH;
        const ctx = probeCanvas.getContext('2d');
        if (!ctx) {
          finish(imageDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const encoded = probeCanvas.toDataURL('image/jpeg', JPEG_QUALITY);
        finish(encoded.startsWith('data:image/') ? encoded : imageDataUrl);
      } catch {
        finish(imageDataUrl);
      }
    };
    img.onerror = () => finish(imageDataUrl);
    img.src = imageDataUrl;
  });
}

function normalizeBedrockReport(
  payload: unknown,
  imageDataUrl: string,
  taskId: TaskId | null,
  siteNameOpt?: string,
): Report {
  if (!isRecord(payload)) {
    throw new AnalyzeError('parse', 'Response body is not an object');
  }

  const rawHazards = payload.hazards;
  if (!Array.isArray(rawHazards)) {
    throw new AnalyzeError('parse', 'Response is missing hazards array');
  }

  const hazards: Hazard[] = [];
  rawHazards.forEach((item, index) => {
    if (!isRecord(item)) return;
    const id =
      typeof item.id === 'string' && item.id.trim().length > 0
        ? item.id.trim()
        : `bd-h${index + 1}`;
    const title = readBilingual(item.title, {
      ko: `위험요인 ${index + 1}`,
      en: `Hazard ${index + 1}`,
    });
    const evidence = readBilingual(item.evidence, {
      ko: '현장 사진에서 확인됨.',
      en: 'Observed in the submitted photo.',
    });
    const action = readBilingual(item.action, {
      ko: '작업 전 즉시 보완 조치한다.',
      en: 'Correct immediately before starting work.',
    });
    const rule = readNullableBilingual(item.rule);
    const marker = readMarker(item.marker);

    hazards.push({
      id,
      severity: toSeverity(item.severity),
      title,
      evidence,
      action,
      rule,
      ...(marker ? { marker } : {}),
    });
  });

  // Derive TBM lines from top 5 hazards if missing or empty in the response
  const rawTbm = payload.tbm;
  const parsedTbm: Bilingual[] = Array.isArray(rawTbm)
    ? rawTbm
        .map((line) => readNullableBilingual(line))
        .filter((line): line is Bilingual => line !== null)
    : [];

  const tbm: Bilingual[] =
    parsedTbm.length > 0
      ? parsedTbm
      : hazards.slice(0, 5).map((h) => ({
          ko: `${h.title.ko} 항목을 작업 전에 확인하고 조치합니다.`,
          en: `Check and resolve: ${h.title.en}.`,
        }));

  // Derive checklist items from hazard titles if missing or empty in the response
  const rawChecklist = payload.checklist;
  const parsedChecklist: ChecklistItem[] = Array.isArray(rawChecklist)
    ? rawChecklist.reduce<ChecklistItem[]>((acc, item, index) => {
        if (!isRecord(item)) return acc;
        const text = readNullableBilingual(item.text);
        if (!text) return acc;
        const id =
          typeof item.id === 'string' && item.id.trim().length > 0
            ? item.id.trim()
            : `bd-c${index + 1}`;
        const hazardId = typeof item.hazardId === 'string' ? item.hazardId : null;
        acc.push({ id, text, hazardId });
        return acc;
      }, [])
    : [];

  const checklist: ChecklistItem[] =
    parsedChecklist.length > 0
      ? parsedChecklist
      : hazards.map((h, index) => ({
          id: `bd-c${index + 1}`,
          hazardId: h.id,
          text: { ...h.title },
        }));

  const title = readBilingual(payload.title, {
    ko: '현장 사진 점검',
    en: 'Worksite photo inspection',
  });

  const summary = readBilingual(payload.summary, {
    ko: '사진에서 판별된 위험요인과 조치 사항을 정리했습니다.',
    en: 'Hazards and corrective actions identified from the submitted photo.',
  });

  const score = calculateRiskScore(hazards);
  const grade = gradeFromScore(score);
  const siteName = siteNameOpt?.trim() || title.ko;

  return {
    id: generateReportId(),
    source: 'bedrock',
    engine: 'bedrock',
    createdAt: new Date().toISOString(),
    siteName,
    taskId: taskId ?? 'work-at-height',
    title,
    summary,
    image: imageDataUrl,
    imageKind: 'upload',
    hazards,
    tbm,
    checklist,
    checked: [],
    score,
    grade,
  };
}

export async function analyzePhotoWithEndpoint(
  imageDataUrl: string,
  taskId: TaskId | null,
  opts?: { siteName?: string; endpoint?: string },
): Promise<Report> {
  const endpoint = (opts?.endpoint ?? analyticsEndpoint)?.trim() || null;
  if (!endpoint) {
    throw new AnalyzeError('network', 'Analyze endpoint is not configured');
  }

  const preparedImage = await downscaleImageDataUrl(imageDataUrl);

  const controller = new AbortController();
  const timeoutId = globalThis.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        image: preparedImage,
        mediaType: 'image/jpeg',
        taskId,
      }),
      signal: controller.signal,
    });
  } catch (error: unknown) {
    globalThis.clearTimeout(timeoutId);
    if (isAbortError(error)) {
      throw new AnalyzeError('timeout', 'Analysis timed out');
    }
    throw new AnalyzeError('network', 'Network error while contacting analyze endpoint');
  }

  globalThis.clearTimeout(timeoutId);

  if (!response.ok) {
    throw new AnalyzeError('http', `Analyze endpoint returned HTTP ${response.status}`, response.status);
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new AnalyzeError('parse', 'Analyze endpoint did not return valid JSON');
  }

  return normalizeBedrockReport(data, preparedImage, taskId, opts?.siteName);
}
