import { createDemoData } from '../data/demoData';
import type { Schedule } from '../domain/types';

export const STORAGE_KEY = 'cleanops-demo-v1';

export function isValidSchedule(value: unknown): value is Schedule {
  if (!value || typeof value !== 'object') return false;
  const state = value as Schedule;
  const isTime = (time: unknown) => typeof time === 'number' && Number.isInteger(time) && time >= 0 && time <= 1440;
  const isDate = (date: unknown) => typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date);
  if (!Array.isArray(state.employees) || !Array.isArray(state.visits) || !Array.isArray(state.absences)) return false;
  if (!state.employees.every(employee => employee && typeof employee.id === 'string' && typeof employee.name === 'string' && isTime(employee.availableFrom) && isTime(employee.availableUntil) && employee.availableFrom < employee.availableUntil)) return false;
  const employees = new Set(state.employees.map(employee => employee.id));
  if (employees.size !== state.employees.length) return false;
  if (!state.visits.every(visit => visit && typeof visit.id === 'string' && typeof visit.customer === 'string' && typeof visit.area === 'string' && isDate(visit.date) && isTime(visit.start) && isTime(visit.end) && visit.start < visit.end && typeof visit.needsReplacement === 'boolean' && (visit.employeeId === null || employees.has(visit.employeeId)) && !(visit.employeeId && visit.needsReplacement))) return false;
  if (new Set(state.visits.map(visit => visit.id)).size !== state.visits.length) return false;
  return state.absences.every(absence => absence && employees.has(absence.employeeId) && isDate(absence.date));
}

export function loadDemo(storage: Pick<Storage, 'getItem'>): { schedule: Schedule; warning: string } {
  try {
    const saved = storage.getItem(STORAGE_KEY);
    if (!saved) return { schedule: createDemoData(), warning: '' };
    const parsed: unknown = JSON.parse(saved);
    if (!isValidSchedule(parsed)) throw new Error('Invalid saved data');
    return { schedule: parsed, warning: '' };
  } catch {
    return { schedule: createDemoData(), warning: 'Tallennettuja tietoja ei voitu lukea. Esimerkkitiedot on palautettu.' };
  }
}

export function saveDemo(storage: Pick<Storage, 'setItem'>, schedule: Schedule): string {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(schedule));
    return '';
  } catch {
    return 'Selain ei salli tallennusta. Voit kokeilla demoa, mutta muutokset eivät välttämättä säily sivun päivityksessä.';
  }
}
