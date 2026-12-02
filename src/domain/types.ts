export type Employee = {
  id: string;
  name: string;
  availableFrom: number;
  availableUntil: number;
};

export type Visit = {
  id: string;
  customer: string;
  area: string;
  date: string;
  start: number;
  end: number;
  employeeId: string | null;
  needsReplacement: boolean;
};

export type Absence = { employeeId: string; date: string };
export type Schedule = { employees: Employee[]; visits: Visit[]; absences: Absence[] };
export type Result = { ok: true; schedule: Schedule } | { ok: false; error: string };
