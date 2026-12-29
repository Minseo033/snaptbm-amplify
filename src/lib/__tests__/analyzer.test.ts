import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  AnalyzeError,
  analyzePhotoWithEndpoint,
  analyzeSample,
  analyzeTask,
  isAbortError,
} from '../analyzer';
import type { TaskId } from '../types';

describe('analyzer', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('analyzeSample returns localized fields and 4 marked hazards', () => {
    const report = analyzeSample('scaffold-exterior', { siteName: '성수 2공구' });

    expect(report.id).toMatch(/^TBM-[A-Z0-9]+$/);
    expect(report.source).toBe('sample');
    expect(report.engine).toBe('demo');
    expect(report.imageKind).toBe('sample');
    expect(report.image).toBe('/samples/scaffold.jpg');
    expect(report.siteName).toBe('성수 2공구');
    expect(report.title.ko).toBe('3층 외벽 비계 작업');
    expect(report.title.en).toBe('Third-floor exterior scaffold');
    expect(report.subtitle?.ko).toContain('외벽 3층');
    expect(report.hazards).toHaveLength(4);
    for (const hazard of report.hazards) {
      expect(hazard.evidence?.ko.length).toBeGreaterThan(0);
      expect(hazard.evidence?.en.length).toBeGreaterThan(0);
      expect(hazard.check).toBeUndefined();
      expect(hazard.marker).toBeDefined();
      expect(hazard.marker!.x).toBeGreaterThanOrEqual(0);
      expect(hazard.marker!.x).toBeLessThanOrEqual(1);
      expect(hazard.marker!.y).toBeGreaterThanOrEqual(0);
      expect(hazard.marker!.y).toBeLessThanOrEqual(1);
    }
  });

  it('analyzeSample defaults siteName to Korean scenario title when omitted', () => {
    const report = analyzeSample('panel-basement');
    expect(report.siteName).toBe('지하 기계실 배전반 점검');
  });

  it('analyzeTask maps check (not evidence), sets source template, and omits markers', () => {
    const report = analyzeTask('hot-work');

    expect(report.source).toBe('template');
    expect(report.engine).toBe('demo');
    expect(report.imageKind).toBe('none');
    expect(report.image).toBeUndefined();
    expect(report.title.ko).toBe('화기작업 표준 체크리스트');
    expect(report.title.en).toBe('Hot work standard checklist');
    expect(report.hazards.length).toBeGreaterThan(0);

    for (const hazard of report.hazards) {
      expect(hazard.check?.ko.length).toBeGreaterThan(0);
      expect(hazard.check?.en.length).toBeGreaterThan(0);
      expect(hazard.evidence).toBeUndefined();
      expect(hazard.marker).toBeUndefined();
    }
  });

  it('analyzeTask with an uploaded image sets imageKind to upload', () => {
    const dataUrl = 'data:image/jpeg;base64,/9j/4AAQSkZJRg==';
    const report = analyzeTask('electrical', {
      siteName: 'B1 전기실',
      image: dataUrl,
    });

    expect(report.source).toBe('template');
    expect(report.imageKind).toBe('upload');
    expect(report.image).toBe(dataUrl);
    expect(report.siteName).toBe('B1 전기실');
  });

  it('throws on unknown scenario or task id', () => {
    expect(() => analyzeSample('does-not-exist')).toThrow(/Unknown scenario/);
    expect(() => analyzeTask('unknown-task' as TaskId)).toThrow(/Unknown task template/);
  });

  it('analyzePhotoWithEndpoint validates and normalizes bedrock payloads defensively', async () => {
    const fakePayload = {
      provider: 'bedrock',
      model: 'amazon.nova-pro-v1:0',
      title: { ko: '크레인 인양 점검', en: 'Crane lift inspection' },
      summary: { ko: '신호수 부재 확인됨.', en: 'No spotter present.' },
      hazards: [
        {
          severity: 'critical',
          title: { ko: '하물 아래 작업자 출입', en: 'Worker under suspended load' },
          evidence: { ko: '인양물 아래 통행 확인.', en: 'Person walking beneath load.' },
          action: { ko: '하물 아래 즉시 통제.', en: 'Clear everyone under the load.' },
          marker: { x: 1.4, y: -0.2 },
        },
        {
          id: 'custom-2',
          severity: 'unexpected-level',
          title: { ko: '해지장치 미확인', en: 'Hook latch unchecked' },
          evidence: { ko: '훅 열림 상태.', en: 'Open hook visible.' },
          action: { ko: '해지장치 체결.', en: 'Engage hook latch.' },
        },
      ],
      tbm: [],
      checklist: [],
    };

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => fakePayload,
    });
    vi.stubGlobal('fetch', fetchMock);

    const report = await analyzePhotoWithEndpoint(
      'data:image/jpeg;base64,AAAA',
      'lifting',
      { endpoint: 'https://example.invalid/analyze', siteName: '야적장' },
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(report.source).toBe('bedrock');
    expect(report.engine).toBe('bedrock');
    expect(report.imageKind).toBe('upload');
    expect(report.siteName).toBe('야적장');
    expect(report.hazards).toHaveLength(2);
    expect(report.hazards[0].id).toBe('bd-h1');
    expect(report.hazards[0].marker).toEqual({ x: 1, y: 0 });
    expect(report.hazards[1].id).toBe('custom-2');
    expect(report.hazards[1].severity).toBe('medium');
    // Score: Math.round(100 * (1 - 0.65 * 0.9)) -> 41 in IEEE-754 (caution)
    expect(report.score).toBe(41);
    expect(report.grade).toBe('caution');
    // Derived TBM and checklist when response omitted them
    expect(report.tbm).toHaveLength(2);
    expect(report.checklist).toHaveLength(2);
    expect(report.checklist[0].text.ko).toBe('하물 아래 작업자 출입');
  });

  it('throws typed AnalyzeError on HTTP, parse, network, and abort failures', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: false, status: 502, json: async () => ({}) }),
    );
    await expect(
      analyzePhotoWithEndpoint('data:image/jpeg;base64,AA', null, {
        endpoint: 'https://example.invalid/analyze',
      }),
    ).rejects.toMatchObject({ code: 'http', status: 502 });

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ notHazards: true }),
      }),
    );
    await expect(
      analyzePhotoWithEndpoint('data:image/jpeg;base64,AA', null, {
        endpoint: 'https://example.invalid/analyze',
      }),
    ).rejects.toMatchObject({ code: 'parse' });

    const abortErr = new DOMException('Aborted', 'AbortError');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(abortErr));
    await expect(
      analyzePhotoWithEndpoint('data:image/jpeg;base64,AA', null, {
        endpoint: 'https://example.invalid/analyze',
      }),
    ).rejects.toMatchObject({ code: 'timeout' });

    expect(isAbortError(abortErr)).toBe(true);
    expect(isAbortError(new AnalyzeError('timeout', 'timed out'))).toBe(true);
    expect(isAbortError(new AnalyzeError('http', 'err', 500))).toBe(false);
  });
});
