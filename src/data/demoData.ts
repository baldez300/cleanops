import type { Schedule } from '../domain/types';

export const DEMO_DATE = '2026-11-30';

export function createDemoData(): Schedule {
  return {
    employees: [
      { id: 'anna', name: 'Anna Demo', availableFrom: 480, availableUntil: 960 },
      { id: 'mikko', name: 'Mikko Demo', availableFrom: 480, availableUntil: 960 },
      { id: 'laura', name: 'Laura Demo', availableFrom: 540, availableUntil: 960 },
      { id: 'sofia', name: 'Sofia Demo', availableFrom: 720, availableUntil: 1020 },
    ],
    visits: [
      { id: 'visit-a', customer: 'Demoasiakas A', area: 'Leppävaara', date: DEMO_DATE, start: 540, end: 660, employeeId: 'anna', needsReplacement: false },
      { id: 'visit-b', customer: 'Demoasiakas B', area: 'Munkkivuori', date: DEMO_DATE, start: 720, end: 840, employeeId: 'anna', needsReplacement: false },
      { id: 'visit-c', customer: 'Demoasiakas C', area: 'Pitäjänmäki', date: DEMO_DATE, start: 600, end: 720, employeeId: 'mikko', needsReplacement: false },
      { id: 'visit-d', customer: 'Demoasiakas D', area: 'Myyrmäki', date: DEMO_DATE, start: 870, end: 990, employeeId: null, needsReplacement: false },
      { id: 'visit-e', customer: 'Demoasiakas E', area: 'Haaga', date: DEMO_DATE, start: 1080, end: 1140, employeeId: null, needsReplacement: false },
    ],
    absences: [],
  };
}
