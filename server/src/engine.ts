import { Cells, CoverOverride, Data, Employee, Leave, Roster } from './types';
import { Ctx } from './rules';
import { monthDates, weekday, weeksOf } from './dates';

/**
 * Cost of making `emp` take a weekly off on date `d` (lower = better).
 *  - 1000 per missing person on any required process  (mandatory coverage dominates everything)
 *  - +3 per colleague on the same process already off   (don't stack offs)
 *  - +2 per employee already off that day               (spread offs across the week = fairness)
 *  - -5 if it matches the employee's preferred day off  (preference, soft)
 */
export function offCost(ctx: Ctx, cells: Cells, emp: Employee, d: string, overrides: CoverOverride[] = []): number {
  let c = 0;
  for (const a of ctx.byEmp.get(emp.id) ?? []) {
    const p = ctx.procById.get(a.processId)!;
    const req = ctx.required(p, d);
    if (!req) continue;
    const have = ctx.working(p, d, cells, overrides, emp.id).size;
    if (have < req) c += 1000 * (req - have);
    for (const b of ctx.byProcess.get(p.id) ?? [])
      if (b.employeeId !== emp.id && cells[b.employeeId]?.[d] === 'WO') c += 3;
  }
  let offs = 0;
  for (const id in cells) if (cells[id][d] === 'WO') offs++;
  c += 2 * offs;
  if (emp.preferredOff.includes(weekday(d))) c -= 5;
  if (weekday(d) === 0) c -= 1;
  return c;
}

export function generateRoster(data: Data, month: string): Roster {
  const ctx = new Ctx(data);
  const dates = monthDates(month);
  const cells: Cells = {};
  const leaveMap = new Map<string, Leave>();
  data.leaves.forEach(l => leaveMap.set(l.employeeId + l.date, l));

  // 1) Base status: leave / comp-off / closed day (all of their processes closed) / working
  for (const e of data.employees) {
    cells[e.id] = {};
    const asg = ctx.byEmp.get(e.id) ?? [];
    for (const d of dates) {
      const l = leaveMap.get(e.id + d);
      if (l) { cells[e.id][d] = l.type === 'LEAVE' ? 'L' : 'C'; continue; }
      const open = asg.length
        ? asg.some(a => ctx.operating(ctx.procById.get(a.processId)!, d))
        : !ctx.holidays.has(d);
      cells[e.id][d] = open ? 'W' : 'H';
    }
  }

  // 2) Weekly offs. Primary owners first, then non-assigned staff, then bench backups
  //    (so backups can dodge the days their primaries are off).
  const rank = (e: Employee) => {
    const a = ctx.byEmp.get(e.id) ?? [];
    if (!a.length) return 1;
    return a.every(x => x.role === 'BACKUP') ? 2 : 0;
  };
  const order = [...data.employees].sort((a, b) => rank(a) - rank(b));
  const weeks = weeksOf(dates);

  for (const e of order) {
    for (const w of weeks) {
      if (w.length < 6) continue;                             // tiny month-edge fragments need no off
      if (w.some(d => cells[e.id][d] !== 'W')) continue;      // already has a rest day (leave/closed day)
      let best = w[0], bestCost = Infinity;
      for (const d of w) {
        const c = offCost(ctx, cells, e, d);
        if (c < bestCost) { bestCost = c; best = d; }
      }
      cells[e.id][best] = 'WO';
    }
  }
  return { month, cells, overrides: [], generatedAt: new Date().toISOString() };
}