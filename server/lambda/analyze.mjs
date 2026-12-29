/**
 * SnapTBM analyze endpoint — AWS Lambda (Node.js 22, ESM) behind a Function URL.
 *
 * POST { image: "data:image/jpeg;base64,...", mediaType: "image/jpeg", taskId?: string }
 *   -> 200 { provider: "bedrock", model, title, summary, hazards[], tbm[], checklist[] }
 *
 * Uses Amazon Bedrock's Converse API with a multimodal model (default: Nova 2 Lite on the
 * global cross-Region inference profile). The JSON shape matches what src/lib/analyzer.ts
 * expects; the browser validates and re-scores whatever comes back.
 *
 * Environment variables:
 *   BEDROCK_MODEL_ID  default "global.amazon.nova-2-lite-v1:0"
 *   BEDROCK_REGION    optional; defaults to the Lambda region
 *   ALLOWED_ORIGIN    CORS origin for the Amplify site (default "*"; set to your site origin)
 *   MAX_IMAGE_BYTES   decoded image size cap (default 6 MB)
 */

import { BedrockRuntimeClient, ConverseCommand } from '@aws-sdk/client-bedrock-runtime';

const DEFAULT_MODEL = 'global.amazon.nova-2-lite-v1:0';
const DEFAULT_MAX_IMAGE_BYTES = 6 * 1024 * 1024;

const TASK_HINTS = {
  'work-at-height': 'Work at height (scaffold, ladder, roof): focus on falls, guardrails, lanyard clipping, platform gaps and dropped objects.',
  electrical: 'Electrical work: focus on energized parts, lockout/tagout, insulating PPE, wet floors and damaged cables.',
  excavation: 'Excavation: focus on unshored walls, spoil at the edge, edge protection, access ladders and water intrusion.',
  'hot-work': 'Hot work: focus on spark containment, fire watch, extinguishers and flammable vapors.',
  lifting: 'Lifting: focus on rated load, rigging condition, hook latches, spotters and exclusion under the load.',
  'confined-space': 'Confined space: focus on gas testing, ventilation, attendant, respirators and rescue equipment.',
};

const VALID_SEVERITIES = new Set(['critical', 'high', 'medium', 'low']);

const SYSTEM_PROMPT = `You are a Korean construction safety inspector producing a pre-work toolbox meeting (TBM) worksheet from ONE worksite photo.
Follow the Korean Occupational Safety and Health Standards (산업안전보건기준에 관한 규칙) when naming rules.

Return ONLY a JSON object (no markdown fences, no prose) with this exact shape:
{
  "title": { "ko": "...", "en": "..." },
  "summary": { "ko": "...", "en": "..." },
  "hazards": [
    {
      "severity": "critical" | "high" | "medium" | "low",
      "title": { "ko": "...", "en": "..." },
      "evidence": { "ko": "...", "en": "..." },
      "action": { "ko": "...", "en": "..." },
      "rule": { "ko": "...", "en": "..." } | null,
      "marker": { "x": 0.0-1.0, "y": 0.0-1.0 }
    }
  ],
  "tbm": [ { "ko": "...", "en": "..." } ],
  "checklist": [ { "text": { "ko": "...", "en": "..." } } ]
}

Rules:
- 3 to 5 hazards, ordered most dangerous first. Only report what is actually visible or clearly implied in the photo. If nothing unsafe is visible, return 1 low-severity item and say so in the summary.
- "title": 2-8 words, the hazard and its object (e.g. "외측 안전난간 없음").
- "evidence": what is visible in the photo and where. No speculation about things not in frame.
- "action": the immediate action to take before work starts, imperative, concrete (numbers where they matter, e.g. gap 3 cm or less).
- "rule": the specific Korean OSH Standards rule with article number and title when you are confident; otherwise null. Never invent an article number.
- "marker": normalized photo coordinates of the hazard: x from left (0) to right (1), y from top (0) to bottom (1). Place the centre of the ring on the exact hazard.
- "tbm": 5 short imperative lines a foreman can read aloud in about 10 seconds. Korean line at most ~26 Hangul characters; natural English underneath.
- "checklist": 5 to 6 pre-work check items derived from the hazards plus basic PPE.
- Korean must be polite plain form (~합니다 / ~하세요 style, same register as "난간 없는 끝단에 서지 마세요"). English must be plain, concrete, no marketing language.
- "summary": one or two sentences stating the overall risk.`;

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function corsHeaders() {
  const origin = process.env.ALLOWED_ORIGIN || '*';
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Headers': 'content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  };
}

function json(status, body) {
  return { statusCode: status, headers: corsHeaders(), body: JSON.stringify(body) };
}

function parseBody(event) {
  if (!event || typeof event.body !== 'string') throw new HttpError(400, 'Missing request body');
  const raw = event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString('utf8') : event.body;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('not object');
    return parsed;
  } catch {
    throw new HttpError(400, 'Request body must be a JSON object');
  }
}

function parseImage(dataUrl, maxBytes) {
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
    throw new HttpError(400, 'image must be a data URL (data:image/jpeg;base64,...)');
  }
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) throw new HttpError(400, 'Supported image types: JPEG, PNG, WebP (base64)');
  const mediaType = match[1];
  const bytes = Buffer.from(match[2], 'base64');
  if (bytes.length === 0) throw new HttpError(400, 'Image is empty');
  if (bytes.length > maxBytes) throw new HttpError(413, `Image exceeds ${Math.round(maxBytes / (1024 * 1024))} MB`);
  const format = mediaType === 'image/png' ? 'png' : mediaType === 'image/webp' ? 'webp' : 'jpeg';
  return { bytes, format, mediaType };
}

function extractText(response) {
  const blocks = response?.output?.message?.content ?? [];
  const texts = blocks
    .map((block) => (typeof block?.text === 'string' ? block.text : ''))
    .filter(Boolean);
  return texts.join('\n').trim();
}

function extractJson(text) {
  const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) throw new HttpError(502, 'Model did not return a JSON object');
  try {
    return JSON.parse(cleaned.slice(start, end + 1));
  } catch {
    throw new HttpError(502, 'Model returned invalid JSON');
  }
}

function asText(value, fallback) {
  if (typeof value === 'string' && value.trim()) return value.trim();
  return fallback;
}

function asBilingual(value, fallback) {
  if (typeof value === 'string' && value.trim()) {
    const t = value.trim();
    return { ko: t, en: t };
  }
  if (!value || typeof value !== 'object') return fallback;
  const ko = asText(value.ko, '');
  const en = asText(value.en, '');
  if (!ko && !en) return fallback;
  return { ko: ko || en, en: en || ko };
}

function asNullableBilingual(value) {
  if (value === null || value === undefined) return null;
  const b = asBilingual(value, null);
  return b && (b.ko || b.en) ? b : null;
}

function clampUnit(n) {
  return typeof n === 'number' && Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : null;
}

/** Sanitize the model output into the exact contract the browser expects. */
function sanitize(parsed) {
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.hazards)) {
    throw new HttpError(502, 'Model response is missing hazards');
  }

  const hazards = [];
  for (const [index, raw] of parsed.hazards.slice(0, 8).entries()) {
    if (!raw || typeof raw !== 'object') continue;
    const markerX = clampUnit(raw.marker?.x);
    const markerY = clampUnit(raw.marker?.y);
    const marker = markerX !== null && markerY !== null ? { x: markerX, y: markerY } : null;
    hazards.push({
      id: `bd-h${index + 1}`,
      severity: VALID_SEVERITIES.has(raw.severity) ? raw.severity : 'medium',
      title: asBilingual(raw.title, { ko: `위험요인 ${index + 1}`, en: `Hazard ${index + 1}` }),
      evidence: asBilingual(raw.evidence, { ko: '현장 사진에서 확인됨.', en: 'Observed in the submitted photo.' }),
      action: asBilingual(raw.action, { ko: '작업 전 즉시 보완 조치한다.', en: 'Correct immediately before starting work.' }),
      rule: asNullableBilingual(raw.rule),
      ...(marker ? { marker } : {}),
    });
  }
  if (hazards.length === 0) throw new HttpError(502, 'Model returned no usable hazards');

  const tbm = Array.isArray(parsed.tbm)
    ? parsed.tbm
        .map((line) => asBilingual(line, null))
        .filter((line) => line && line.ko)
        .slice(0, 6)
    : [];
  const checklist = Array.isArray(parsed.checklist)
    ? parsed.checklist
        .map((item, index) => {
          const text = asBilingual(item?.text ?? item, null);
          return text && text.ko ? { id: `bd-c${index + 1}`, text } : null;
        })
        .filter(Boolean)
        .slice(0, 8)
    : [];

  return {
    title: asBilingual(parsed.title, { ko: '현장 사진 점검', en: 'Worksite photo inspection' }),
    summary: asBilingual(parsed.summary, {
      ko: '사진에서 판별된 위험요인과 조치 사항을 정리했습니다.',
      en: 'Hazards and corrective actions identified from the submitted photo.',
    }),
    hazards,
    tbm,
    checklist,
  };
}

export const handler = async (event = {}) => {
  const method = event?.requestContext?.http?.method || event?.httpMethod || 'POST';
  if (method === 'OPTIONS') return { statusCode: 204, headers: corsHeaders(), body: '' };
  if (method !== 'POST') return json(405, { error: 'Method not allowed; use POST' });

  try {
    const body = parseBody(event);
    const maxBytes = Number(process.env.MAX_IMAGE_BYTES) || DEFAULT_MAX_IMAGE_BYTES;
    const { bytes, format } = parseImage(body.image, maxBytes);
    const taskId = typeof body.taskId === 'string' ? body.taskId : null;
    const taskHint = taskId && TASK_HINTS[taskId] ? `\nThis site is doing: ${TASK_HINTS[taskId]}` : '';

    const modelId = process.env.BEDROCK_MODEL_ID || DEFAULT_MODEL;
    const client = new BedrockRuntimeClient(process.env.BEDROCK_REGION ? { region: process.env.BEDROCK_REGION } : {});

    const response = await client.send(
      new ConverseCommand({
        modelId,
        system: [{ text: SYSTEM_PROMPT + taskHint }],
        messages: [
          {
            role: 'user',
            content: [
              { image: { format, source: { bytes: new Uint8Array(bytes) } } },
              { text: 'Inspect this worksite photo and return the JSON worksheet.' },
            ],
          },
        ],
        inferenceConfig: { maxTokens: 2200, temperature: 0.2 },
      }),
    );

    const text = extractText(response);
    if (!text) throw new HttpError(502, 'Model returned an empty response');
    const clean = sanitize(extractJson(text));

    return json(200, {
      provider: 'bedrock',
      model: response?.modelId || modelId,
      ...clean,
    });
  } catch (error) {
    if (error instanceof HttpError) {
      return json(error.status, { error: error.message });
    }
    const name = error?.name || 'Error';
    const message = error?.message || 'Unexpected error';
    console.error('[snaptbm/analyze]', name, message);
    if (name === 'AccessDeniedException' || name === 'ValidationException') {
      // Most common causes: Bedrock model access not enabled in this region, or wrong model ID.
      return json(502, { error: `Bedrock rejected the request (${name}). Check model access and BEDROCK_MODEL_ID.` });
    }
    if (name === 'ThrottlingException') {
      return json(429, { error: 'Bedrock is throttling requests. Try again shortly.' });
    }
    return json(502, { error: 'Analysis failed. Try again or use the standard checklist.' });
  }
};
