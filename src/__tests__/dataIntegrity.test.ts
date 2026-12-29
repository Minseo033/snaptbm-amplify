import { describe, expect, it } from 'vitest';
import { COPY } from '../i18n';
import { SCENARIOS, TASK_TEMPLATES } from '../lib/analyzer';

function expectNonEmptyBilingual(pair: { ko: string; en: string }) {
  expect(pair.ko.trim().length).toBeGreaterThan(0);
  expect(pair.en.trim().length).toBeGreaterThan(0);
}

describe('data integrity', () => {
  it('validates all 3 built-in sample scenarios', () => {
    expect(SCENARIOS).toHaveLength(3);

    for (const scenario of SCENARIOS) {
      expect(scenario.id.trim().length).toBeGreaterThan(0);
      expect(scenario.image.startsWith('/samples/')).toBe(true);
      expectNonEmptyBilingual(scenario.title);
      expectNonEmptyBilingual(scenario.place);
      expectNonEmptyBilingual(scenario.photoAlt);
      expectNonEmptyBilingual(scenario.summary);

      expect(scenario.hazards.length).toBeGreaterThan(0);
      for (const hazard of scenario.hazards) {
        expectNonEmptyBilingual(hazard.title);
        expectNonEmptyBilingual(hazard.evidence);
        expectNonEmptyBilingual(hazard.action);
        if (hazard.rule !== null) {
          expectNonEmptyBilingual(hazard.rule);
        }
        expect(hazard.marker.x).toBeGreaterThanOrEqual(0);
        expect(hazard.marker.x).toBeLessThanOrEqual(1);
        expect(hazard.marker.y).toBeGreaterThanOrEqual(0);
        expect(hazard.marker.y).toBeLessThanOrEqual(1);
      }

      expect(scenario.tbm.length).toBeGreaterThan(0);
      for (const line of scenario.tbm) {
        expectNonEmptyBilingual(line);
      }

      expect(scenario.checklist.length).toBeGreaterThan(0);
      for (const item of scenario.checklist) {
        expect(item.id.trim().length).toBeGreaterThan(0);
        expectNonEmptyBilingual(item.text);
      }
    }
  });

  it('validates all 6 task-type standard templates', () => {
    expect(TASK_TEMPLATES).toHaveLength(6);

    for (const template of TASK_TEMPLATES) {
      expectNonEmptyBilingual(template.label);
      expectNonEmptyBilingual(template.note);

      expect(template.hazards.length).toBeGreaterThan(0);
      for (const hazard of template.hazards) {
        expectNonEmptyBilingual(hazard.title);
        expectNonEmptyBilingual(hazard.check);
        expectNonEmptyBilingual(hazard.action);
        if (hazard.rule !== null) {
          expectNonEmptyBilingual(hazard.rule);
        }
      }

      expect(template.tbm.length).toBeGreaterThan(0);
      for (const line of template.tbm) {
        expectNonEmptyBilingual(line);
      }

      expect(template.checklist.length).toBeGreaterThan(0);
      for (const item of template.checklist) {
        expect(item.id.trim().length).toBeGreaterThan(0);
        expectNonEmptyBilingual(item.text);
      }
    }
  });

  it('ensures Korean and English UI copy dictionaries stay in parity', () => {
    const koKeys = Object.keys(COPY.ko).sort();
    const enKeys = Object.keys(COPY.en).sort();
    expect(koKeys).toEqual(enKeys);

    for (const key of koKeys) {
      const koVal = COPY.ko[key as keyof typeof COPY.ko];
      const enVal = COPY.en[key as keyof typeof COPY.en];
      if (typeof koVal === 'string' && typeof enVal === 'string') {
        expect(koVal.trim().length).toBeGreaterThan(0);
        expect(enVal.trim().length).toBeGreaterThan(0);
        // No exclamation marks in copy per DESIGN_DIRECTION
        expect(koVal).not.toContain('!');
        expect(enVal).not.toContain('!');
      }
    }
  });
});
