import { db, save, uid } from '../store';
import { HttpError } from '../middleware/errorHandler';
import { Leave, Roster } from '../types';

export const COLLECTIONS = ['pods', 'employees', 'brands', 'processes', 'assignments', 'leaves', 'holidays'];

const coll = (c: string) => (db.data as any)[c] as any[];

function normalize(c: string, b: any) {
  if (c === 'processes') { b.minStaff = Number(b.minStaff) || 1; b.minStaffByWeekday = b.minStaffByWeekday ?? {}; }
  if (c === 'employees') { b.preferredOff = b.preferredOff ?? []; b.podId = b.podId || null; }
  return b;
}

/** A leave added/changed/removed after generation is reflected in that month's roster immediately. */
function syncLeave(l: Leave, removed = false) {
  const r: Roster | undefined = db.rosters[l.date.slice(0, 7)];
  if (!r) return;
  (r.cells[l.employeeId] ??= {})[l.date] = removed ? 'W' : l.type === 'LEAVE' ? 'L' : 'C';
}

function cascade(c: string, id: string) {
  const d = db.data;
  if (c === 'employees') {
    d.assignments = d.assignments.filter(a => a.employeeId !== id);
    d.leaves = d.leaves.filter(l => l.employeeId !== id);
    d.pods.forEach(p => { if (p.leadId === id) p.leadId = null; });
    Object.values(db.rosters).forEach(r => { delete r.cells[id]; r.overrides = r.overrides.filter(o => o.employeeId !== id); });
  }
  if (c === 'processes') {
    d.assignments = d.assignments.filter(a => a.processId !== id);
    Object.values(db.rosters).forEach(r => { r.overrides = r.overrides.filter(o => o.processId !== id); });
  }
  if (c === 'brands') {
    d.processes.filter(p => p.brandId === id).forEach(p => cascade('processes', p.id));
    d.processes = d.processes.filter(p => p.brandId !== id);
  }
  if (c === 'pods') d.employees.forEach(e => { if (e.podId === id) e.podId = null; });
}

export function createItem(c: string, body: any) {
  const item = normalize(c, { ...body, id: uid() });
  if (c === 'assignments' && coll(c).some(a => a.employeeId === item.employeeId && a.processId === item.processId))
    throw new HttpError(409, 'Employee already assigned to this process');
  if (c === 'leaves') {
    const old = coll(c).find(l => l.employeeId === item.employeeId && l.date === item.date);
    if (old) db.data.leaves = db.data.leaves.filter(l => l.id !== old.id);
    syncLeave(item);
  }
  coll(c).push(item);
  save();
  return item;
}

export function updateItem(c: string, id: string, body: any) {
  const i = coll(c).findIndex(x => x.id === id);
  if (i < 0) throw new HttpError(404, 'Not found');
  const item = normalize(c, { ...coll(c)[i], ...body, id });
  coll(c)[i] = item;
  if (c === 'leaves') syncLeave(item);
  save();
  return item;
}

export function removeItem(c: string, id: string) {
  const item = coll(c).find(x => x.id === id);
  if (!item) throw new HttpError(404, 'Not found');
  cascade(c, id);
  (db.data as any)[c] = coll(c).filter(x => x.id !== id);
  if (c === 'leaves') syncLeave(item, true);
  save();
}