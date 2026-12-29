import { beforeEach, describe, expect, it } from 'vitest';
import { analyzeSample } from '../analyzer';
import {
  clearRecords,
  deleteRecord,
  loadLocale,
  loadRecords,
  loadSiteName,
  LOCALE_KEY,
  MAX_RECORDS,
  RECORDS_KEY,
  saveLocale,
  saveRecord,
  saveSiteName,
  SITE_KEY,
  updateRecord,
} from '../storage';

describe('storage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('roundtrips save, update, delete, and clear operations', () => {
    expect(loadRecords()).toEqual([]);

    const r1 = { ...analyzeSample('scaffold-exterior'), id: 'TBM-0001' };
    const r2 = { ...analyzeSample('panel-basement'), id: 'TBM-0002' };

    saveRecord(r1);
    saveRecord(r2);

    const loaded = loadRecords();
    expect(loaded.map((r) => r.id)).toEqual(['TBM-0002', 'TBM-0001']);

    // updateRecord modifies existing entry in-place without inserting unknown records
    const updatedR1 = { ...r1, checked: ['sc-c1'] };
    updateRecord(updatedR1);
    expect(loadRecords().find((r) => r.id === 'TBM-0001')?.checked).toEqual(['sc-c1']);

    const unsaved = { ...analyzeSample('trench-sidewalk'), id: 'TBM-9999' };
    updateRecord(unsaved);
    expect(loadRecords().find((r) => r.id === 'TBM-9999')).toBeUndefined();

    // deleteRecord removes only the target id
    deleteRecord('TBM-0002');
    expect(loadRecords().map((r) => r.id)).toEqual(['TBM-0001']);

    // clearRecords empties storage
    clearRecords();
    expect(loadRecords()).toEqual([]);
  });

  it('replaces duplicate ids and caps stored records at 20 newest first', () => {
    for (let i = 1; i <= 25; i += 1) {
      const rec = {
        ...analyzeSample('trench-sidewalk'),
        id: `TBM-${String(i).padStart(4, '0')}`,
      };
      saveRecord(rec);
    }

    const records = loadRecords();
    expect(records).toHaveLength(MAX_RECORDS);
    expect(records[0].id).toBe('TBM-0025');
    expect(records[records.length - 1].id).toBe('TBM-0006');

    // Re-saving an existing id moves it to the top without creating duplicates
    const existing = { ...records[5], siteName: '재저장 현장' };
    saveRecord(existing);
    const next = loadRecords();
    expect(next).toHaveLength(MAX_RECORDS);
    expect(next[0].id).toBe(existing.id);
    expect(next[0].siteName).toBe('재저장 현장');
  });

  it('handles corrupt localStorage data safely without throwing', () => {
    window.localStorage.setItem(RECORDS_KEY, '{not-valid-json');
    expect(loadRecords()).toEqual([]);

    window.localStorage.setItem(RECORDS_KEY, JSON.stringify({ notAnArray: true }));
    expect(loadRecords()).toEqual([]);
  });

  it('persists locale and site name under expected keys (default locale is English)', () => {
    expect(loadLocale()).toBe('en');
    saveLocale('ko');
    expect(window.localStorage.getItem(LOCALE_KEY)).toBe('ko');
    expect(loadLocale()).toBe('ko');
    saveLocale('en');
    expect(loadLocale()).toBe('en');

    expect(loadSiteName()).toBe('');
    saveSiteName('판교 3구역');
    expect(window.localStorage.getItem(SITE_KEY)).toBe('판교 3구역');
    expect(loadSiteName()).toBe('판교 3구역');

    saveSiteName('   ');
    expect(loadSiteName()).toBe('');
  });
});
