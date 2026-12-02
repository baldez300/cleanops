import { describe, expect, it } from 'vitest';
import { createDemoData, DEMO_DATE } from '../data/demoData';
import { assignEmployee, formatTime, getIneligibility, markAbsent, overlaps } from './scheduling';

describe('scheduling rules', () => {
  it('formats times consistently', () => {
    expect(formatTime(545)).toBe('09.05');
  });

  it('allows touching endpoints but detects overlapping intervals', () => {
    expect(overlaps({ start: 540, end: 660 }, { start: 660, end: 720 })).toBe(false);
    expect(overlaps({ start: 540, end: 660 }, { start: 659, end: 720 })).toBe(true);
    expect(overlaps({ start: 540, end: 660 }, { start: 550, end: 600 })).toBe(true);
  });

  it('assigns an available employee without mutating the original', () => {
    const initial = createDemoData();
    const result = assignEmployee(initial, 'visit-d', 'sofia');
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.schedule.visits[3].employeeId).toBe('sofia');
    expect(initial.visits[3].employeeId).toBeNull();
  });

  it('rejects a conflicting visit', () => {
    const result = assignEmployee(createDemoData(), 'visit-a', 'mikko');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('Päällekkäinen');
  });

  it('rejects visits outside availability', () => {
    expect(assignEmployee(createDemoData(), 'visit-d', 'anna').ok).toBe(false);
  });

  it('permits exact availability boundaries', () => {
    const state = createDemoData();
    const visit = { ...state.visits[0], start: 540, end: 960 };
    expect(getIneligibility(state, visit, state.employees[2])).toBeNull();
  });

  it('does not treat the current visit as its own conflict', () => {
    expect(assignEmployee(createDemoData(), 'visit-a', 'anna').ok).toBe(true);
  });

  it('ignores assignments on another day', () => {
    const state = createDemoData();
    state.visits[2].date = '2026-12-01';
    expect(assignEmployee(state, 'visit-a', 'mikko').ok).toBe(true);
  });

  it('marks all affected visits, while preserving other employees and days', () => {
    const state = createDemoData();
    state.visits.push({ ...state.visits[0], id: 'tomorrow', date: '2026-12-01' });
    const result = markAbsent(state, 'anna', DEMO_DATE);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.schedule.visits.filter(visit => visit.needsReplacement).map(visit => visit.id)).toEqual(['visit-a', 'visit-b']);
    expect(result.schedule.visits[0].employeeId).toBeNull();
    expect(result.schedule.visits[1].employeeId).toBeNull();
    expect(result.schedule.visits[2].employeeId).toBe('mikko');
    expect(result.schedule.visits[5].employeeId).toBe('anna');
    expect(state.visits[0].employeeId).toBe('anna');
  });

  it('rejects absent employees, including after their assignments have been cleared', () => {
    const result = markAbsent(createDemoData(), 'anna', DEMO_DATE);
    if (!result.ok) throw new Error('Expected absence to succeed');
    expect(assignEmployee(result.schedule, 'visit-a', 'anna').ok).toBe(false);
    expect(markAbsent(result.schedule, 'anna', DEMO_DATE).ok).toBe(false);
  });

  it('clears the needs-replacement flag once a replacement is confirmed', () => {
    const absent = markAbsent(createDemoData(), 'anna', DEMO_DATE);
    if (!absent.ok) throw new Error('Expected absence to succeed');
    const assigned = assignEmployee(absent.schedule, 'visit-a', 'laura');
    if (!assigned.ok) throw new Error('Expected assignment to succeed');
    expect(assigned.schedule.visits[0].needsReplacement).toBe(false);
    expect(assigned.schedule.visits[0].employeeId).toBe('laura');
    expect(assigned.schedule.visits[1].needsReplacement).toBe(true);
  });

  it('provides no eligible employees for the seeded evening visit', () => {
    const state = createDemoData();
    expect(state.employees.filter(employee => !getIneligibility(state, state.visits[4], employee))).toHaveLength(0);
    expect(state.visits[4].employeeId).toBeNull();
  });

  it('revalidates at assignment time if availability has changed', () => {
    const state = createDemoData();
    expect(getIneligibility(state, state.visits[0], state.employees[2])).toBeNull();
    const changed = markAbsent(state, 'laura', DEMO_DATE);
    if (!changed.ok) throw new Error('Expected absence to succeed');
    expect(assignEmployee(changed.schedule, 'visit-a', 'laura').ok).toBe(false);
  });

  it('rejects invalid references and invalid time ranges', () => {
    expect(assignEmployee(createDemoData(), 'missing', 'anna').ok).toBe(false);
    expect(assignEmployee(createDemoData(), 'visit-a', 'missing').ok).toBe(false);
    expect(markAbsent(createDemoData(), 'missing', DEMO_DATE).ok).toBe(false);
    const state = createDemoData();
    state.visits[0].end = state.visits[0].start;
    expect(assignEmployee(state, 'visit-a', 'laura').ok).toBe(false);
  });
});
