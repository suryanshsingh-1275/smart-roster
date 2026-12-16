import { loadData, getRoster } from './data.service';
import { validate, coverage } from '../validate';
import { monthDates } from '../dates';
import { Status } from '../types';

/** Roster + live validation + coverage map. Called after every read or mutation. */
export async function buildPayload(month: string) {
  const [data, roster] = await Promise.all([loadData(), getRoster(month)]);
  if (!roster) return { roster: null, issues: [], coverage: {} };
  // employees added after generation default to "working" so they show up in the grid
  for (const e of data.employees)
    if (!roster.cells[e.id]) roster.cells[e.id] = Object.fromEntries(monthDates(month).map(d => [d, 'W' as Status]));
  return { roster, issues: validate(data, roster), coverage: coverage(data, roster) };
}