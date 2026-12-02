import { describe, expect, it } from 'vitest';
import { createDemoData } from '../data/demoData';
import { isValidSchedule, loadDemo, saveDemo } from './demoStorage';

describe('demo persistence', () => {
  it('loads fresh data when nothing has been saved', () => {
    expect(loadDemo({ getItem: () => null })).toEqual({ schedule: createDemoData(), warning: '' });
  });
  it('round trips state as JSON', () => {
    let saved = '';
    const state = createDemoData();
    state.visits[3].employeeId = 'sofia';
    expect(saveDemo({ setItem: (_key, value) => { saved = value; } }, state)).toBe('');
    expect(loadDemo({ getItem: () => saved }).schedule).toEqual(state);
  });
  it('recovers from invalid JSON and unexpected data shapes', () => {
    for (const saved of ['{', 'null', '{}', '{"employees":[null],"visits":[],"absences":[]}']) {
      const loaded = loadDemo({ getItem: () => saved });
      expect(loaded.warning).not.toBe('');
      expect(loaded.schedule).toEqual(createDemoData());
    }
  });
  it('rejects unknown employees and invalid times', () => {
    const invalidEmployee = createDemoData();
    invalidEmployee.visits[0].employeeId = 'unknown';
    expect(isValidSchedule(invalidEmployee)).toBe(false);
    const invalidTime = createDemoData();
    invalidTime.visits[0].end = -1;
    expect(isValidSchedule(invalidTime)).toBe(false);
  });
  it('handles unavailable storage without crashing', () => {
    expect(loadDemo({ getItem: () => { throw new Error('blocked'); } }).warning).not.toBe('');
    expect(saveDemo({ setItem: () => { throw new Error('quota'); } }, createDemoData())).not.toBe('');
  });
});
