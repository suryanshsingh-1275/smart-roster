import { Data, Roster, Suggestion } from './types';
import { Ctx } from './rules';
import { offCost } from './engine';
import { monthDates, weeksOf } from './dates';

/** Ranked ways to fix one coverage gap (process + date). Best (lowest score) first. */
export function suggest(data: Data, roster: Roster, processId: string, date: string): Suggestion[] {
  const ctx = new Ctx(data);
  const p = ctx.procById.get(processId);
  if (!p) return [];
  const { cells, overrides } = roster;
  const assigned = new Map((ctx.byProcess.get(p.id) ?? []).map(a => [a.employeeId, a]));
  const assignedPods = new Set([...assigned.keys()].map(id => ctx.empById.get(id)?.podId));
  const brandName = ctx.brandById.get(p.brandId)?.name;
  const out: Suggestion[] = [];

  for (const e of data.employees) {
    const st = cells[e.id]?.[date];
    if (!st || st === 'L' || st === 'C') continue;
    if (overrides.some(o => o.employeeId === e.id && o.date === date)) continue;
    const base = { employeeId: e.id, processId, date };
    const podBonus = assignedPods.has(e.podId) ? -1 : 0;

    if (assigned.has(e.id)) {
      if (st === 'WO')
        out.push({ ...base, type: 'MOVE_OFF', score: 1 + podBonus,
          text: `Move ${e.name}'s weekly off to another day this week (they are assigned to ${brandName} · ${p.name}).` });
      continue;
    }
    const isBackup = (ctx.byEmp.get(e.id) ?? []).some(a => a.role === 'BACKUP');
    if (st === 'WO' || st === 'H') {
      out.push({ ...base, type: 'CALL_IN', score: 5 + podBonus + (isBackup ? -2 : 0),
        text: `Call in ${e.name} (${st === 'WO' ? 'on weekly off' : 'on a closed day'}) and grant a comp-off later.` });
    } else {
      const spare = (ctx.byEmp.get(e.id) ?? []).every(a => {
        const q = ctx.procById.get(a.processId)!;
        const r = ctx.required(q, date);
        return !r || ctx.working(q, date, cells, overrides).size > r;
      });
      if (spare)
        out.push({ ...base, type: 'REASSIGN', score: 2 + podBonus + (isBackup ? -2 : 0),
          text: `Temporarily cover with ${e.name} - already working and their own processes stay covered.` });
    }
  }
  return out.sort((a, b) => a.score - b.score).slice(0, 5);
}

export function applySuggestion(data: Data, roster: Roster, s: Pick<Suggestion, 'type' | 'employeeId' | 'processId' | 'date'>): Roster {
  const ctx = new Ctx(data);
  const { cells } = roster;
  if (s.type === 'MOVE_OFF') {
    const week = weeksOf(monthDates(roster.month)).find(w => w.includes(s.date))!;
    cells[s.employeeId][s.date] = 'W';
    if (week.every(d => cells[s.employeeId][d] === 'W')) {      // still needs a rest day this week
      const emp = ctx.empById.get(s.employeeId)!;
      let best: string | null = null, bestCost = Infinity;
      for (const d of week) {
        if (d === s.date) continue;
        const c = offCost(ctx, cells, emp, d, roster.overrides);
        if (c < bestCost) { bestCost = c; best = d; }
      }
      if (best) cells[s.employeeId][best] = 'WO';
    }
  } else {
    cells[s.employeeId][s.date] = 'W';
    roster.overrides.push({ employeeId: s.employeeId, processId: s.processId, date: s.date });
  }
  return roster;
}