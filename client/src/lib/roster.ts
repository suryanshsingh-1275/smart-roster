import { Data, Roster, Status } from '../types';

export type View = 'company' | 'pod' | 'brand' | 'process' | 'employee';
export const STATUSES: Status[] = ['W', 'WO', 'H', 'L', 'C'];
export const DAY = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export const wd = (d: string) => new Date(d + 'T00:00:00Z').getUTCDay();

export function monthDates(month: string): string[] {
  const [y, m] = month.split('-').map(Number);
  return Array.from({ length: new Date(y, m, 0).getDate() }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`);
}

export function procLabel(data: Data, id: string): string {
  const p = data.processes.find(x => x.id === id);
  return p ? `${data.brands.find(b => b.id === p.brandId)?.name} · ${p.name}` : id;
}

/** Entities that can be picked for a given view. */
export function viewOptions(data: Data, view: View): { id: string; name: string }[] {
  if (view === 'pod') return data.pods.map(p => ({ id: p.id, name: p.name }));
  if (view === 'brand') return data.brands.map(b => ({ id: b.id, name: b.name }));
  if (view === 'process') return data.processes.map(p => ({ id: p.id, name: procLabel(data, p.id) }));
  if (view === 'employee') return data.employees.map(e => ({ id: e.id, name: e.name }));
  return [];
}

/** Which employee rows and which process coverage rows to show for the selected view. */
export function viewScope(data: Data, view: View, entity: string) {
  const asg = data.assignments;
  let empIds = data.employees.map(e => e.id);
  let procIds: string[] = [];
  if (view === 'pod' && entity) {
    empIds = data.employees.filter(e => e.podId === entity).map(e => e.id);
    procIds = [...new Set(asg.filter(a => empIds.includes(a.employeeId)).map(a => a.processId))];
  }
  if (view === 'brand' && entity) {
    procIds = data.processes.filter(p => p.brandId === entity).map(p => p.id);
    empIds = [...new Set(asg.filter(a => procIds.includes(a.processId)).map(a => a.employeeId))];
  }
  if (view === 'process' && entity) {
    procIds = [entity];
    empIds = asg.filter(a => a.processId === entity).map(a => a.employeeId);
  }
  if (view === 'employee' && entity) {
    empIds = [entity];
    procIds = asg.filter(a => a.employeeId === entity).map(a => a.processId);
  }
  return { empIds, procIds };
}

export function downloadCsv(data: Data, roster: Roster, month: string, dates: string[]) {
  const rows = [['Employee', ...dates], ...data.employees.map(e => [e.name, ...dates.map(d => roster.cells[e.id]?.[d] ?? '')])];
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([rows.map(r => r.join(',')).join('\n')], { type: 'text/csv' }));
  a.download = `roster-${month}.csv`;
  a.click();
}