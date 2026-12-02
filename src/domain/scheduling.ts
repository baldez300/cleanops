import type { Employee, Result, Schedule, Visit } from './types';

export function formatTime(minutes: number): string {
  return `${Math.floor(minutes / 60).toString().padStart(2, '0')}.${(minutes % 60).toString().padStart(2, '0')}`;
}

export function overlaps(first: Pick<Visit, 'start' | 'end'>, second: Pick<Visit, 'start' | 'end'>): boolean {
  return first.start < second.end && second.start < first.end;
}

export function getIneligibility(schedule: Schedule, visit: Visit, employee: Employee): string | null {
  if (visit.start >= visit.end) return 'Käynnin kellonajat ovat virheelliset.';
  if (schedule.absences.some(absence => absence.employeeId === employee.id && absence.date === visit.date)) {
    return 'Poissa koko esimerkkipäivän.';
  }
  if (employee.availableFrom > visit.start || employee.availableUntil < visit.end) {
    return `Käytettävissä vain klo ${formatTime(employee.availableFrom)}–${formatTime(employee.availableUntil)}.`;
  }
  const conflict = schedule.visits.find(other => other.id !== visit.id && other.date === visit.date && other.employeeId === employee.id && overlaps(other, visit));
  if (conflict) return `Päällekkäinen käynti klo ${formatTime(conflict.start)}–${formatTime(conflict.end)}.`;
  return null;
}

export function assignEmployee(schedule: Schedule, visitId: string, employeeId: string): Result {
  const visit = schedule.visits.find(item => item.id === visitId);
  const employee = schedule.employees.find(item => item.id === employeeId);
  if (!visit || !employee) return { ok: false, error: 'Käyntiä tai työntekijää ei löytynyt.' };
  const error = getIneligibility(schedule, visit, employee);
  if (error) return { ok: false, error };
  return {
    ok: true,
    schedule: {
      ...schedule,
      visits: schedule.visits.map(item => item.id === visitId ? { ...item, employeeId, needsReplacement: false } : item),
    },
  };
}

export function markAbsent(schedule: Schedule, employeeId: string, date: string): Result {
  if (!schedule.employees.some(employee => employee.id === employeeId)) return { ok: false, error: 'Työntekijää ei löytynyt.' };
  if (schedule.absences.some(absence => absence.employeeId === employeeId && absence.date === date)) return { ok: false, error: 'Poissaolo on jo merkitty.' };
  return {
    ok: true,
    schedule: {
      ...schedule,
      absences: [...schedule.absences, { employeeId, date }],
      visits: schedule.visits.map(visit => visit.employeeId === employeeId && visit.date === date
        ? { ...visit, employeeId: null, needsReplacement: true }
        : visit),
    },
  };
}
