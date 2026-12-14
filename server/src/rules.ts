import { Assignment, Brand, Cells, CoverOverride, Data, Employee, Process } from './types';
import { weekday } from './dates';

function push<K, V>(m: Map<K, V[]>, k: K, v: V) {
  const arr = m.get(k);
  if (arr) arr.push(v); else m.set(k, [v]);
}

/** Lookup tables + core rules (operating calendar, required staff, who is working). */
export class Ctx {
  holidays: Set<string>;
  procById = new Map<string, Process>();
  empById = new Map<string, Employee>();
  brandById = new Map<string, Brand>();
  byProcess = new Map<string, Assignment[]>();
  byEmp = new Map<string, Assignment[]>();

  constructor(public data: Data) {
    this.holidays = new Set(data.holidays.map(h => h.date));
    data.processes.forEach(p => this.procById.set(p.id, p));
    data.employees.forEach(e => this.empById.set(e.id, e));
    data.brands.forEach(b => this.brandById.set(b.id, b));
    for (const a of data.assignments) {
      if (!this.procById.has(a.processId) || !this.empById.has(a.employeeId)) continue;
      push(this.byProcess, a.processId, a);
      push(this.byEmp, a.employeeId, a);
    }
  }

  /** Brand/process operating calendar (separate from any employee's own schedule). */
  operating(p: Process, d: string): boolean {
    if (p.calendar === 'DAILY_365') return true;
    if (this.holidays.has(d)) return false;
    if (p.calendar === 'NO_SUN_NO_HOLIDAYS') return weekday(d) !== 0;
    return true;
  }

  /** Minimum people required on a date (0 when the process is closed). */
  required(p: Process, d: string): number {
    if (!this.operating(p, d)) return 0;
    return p.minStaffByWeekday?.[weekday(d)] ?? p.minStaff;
  }

  /** Employees actually working on this process on this date. */
  working(p: Process, d: string, cells: Cells, overrides: CoverOverride[] = [], exclude?: string): Set<string> {
    const s = new Set<string>();
    for (const a of this.byProcess.get(p.id) ?? [])
      if (a.employeeId !== exclude && cells[a.employeeId]?.[d] === 'W') s.add(a.employeeId);
    for (const o of overrides)
      if (o.processId === p.id && o.date === d && o.employeeId !== exclude && cells[o.employeeId]?.[d] === 'W') s.add(o.employeeId);
    return s;
  }
}