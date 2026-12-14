import { db } from '../store';
import { validate, coverage } from '../validate';
import { monthDates } from '../dates';
import { Status } from '../types';

/** Roster + live validation + coverage map. Called after every read or mutation. */
export function buildPayload(month: string) {
  const r = db.rosters[month];
  if (!r) return { roster: null, issues: [], coverage: {} };
  // employees added after generation default to "working" so they show up in the grid
  for (const e of db.data.employees)
    if (!r.cells[e.id]) r.cells[e.id] = Object.fromEntries(monthDates(month).map(d => [d, 'W' as Status]));
  return { roster: r, issues: validate(db.data, r), coverage: coverage(db.data, r) };
}