import { Coverage, Data, Issue, Roster, Status } from './types';
import { Ctx } from './rules';
import { DAY, monthDates, weekday, weeksOf } from './dates';

const LABEL: Record<Status, string> = { W: 'working', WO: 'weekly off', H: 'closed/holiday', L: 'on leave', C: 'comp-off' };

export function validate(data: Data, roster: Roster): Issue[] {
  const ctx = new Ctx(data);
  const dates = monthDates(roster.month);
  const { cells, overrides } = roster;
  const issues: Issue[] = [];
  let n = 0;
  const id = () => `i${n++}`;

  // MANDATORY: coverage per process per required day
  for (const p of data.processes) {
    const brand = ctx.brandById.get(p.brandId);
    const asg = ctx.byProcess.get(p.id) ?? [];
    if (!asg.length) {
      issues.push({ id: id(), severity: 'ERROR', type: 'UNASSIGNED_PROCESS', processId: p.id, brandId: p.brandId,
        message: `${brand?.name} · ${p.name} has no employee assigned.` });
      continue;
    }
    for (const d of dates) {
      const req = ctx.required(p, d);
      if (!req) continue;
      const have = ctx.working(p, d, cells, overrides).size;
      if (have >= req) continue;
      const who = asg.map(a => `${ctx.empById.get(a.employeeId)?.name} (${LABEL[cells[a.employeeId]?.[d] ?? 'W']})`).join(', ');
      issues.push({ id: id(), severity: 'ERROR', type: 'COVERAGE_GAP', date: d, processId: p.id, brandId: p.brandId,
        message: `${brand?.name} · ${p.name} needs ${req} on ${DAY[weekday(d)]} ${d} but only ${have} working. Assigned: ${who}.` });
    }
  }

  // Weekly rest + PREFERENCES (soft)
  const weeks = weeksOf(dates);
  for (const e of data.employees) {
    for (const w of weeks) {
      if (w.length >= 6 && w.every(d => cells[e.id]?.[d] === 'W'))
        issues.push({ id: id(), severity: 'WARNING', type: 'MISSING_OFF', employeeId: e.id, date: w[0],
          message: `${e.name} has no rest day in the week of ${w[0]}.` });
      if (e.preferredOff.length)
        for (const d of w)
          if (cells[e.id]?.[d] === 'WO' && !e.preferredOff.includes(weekday(d)))
            issues.push({ id: id(), severity: 'WARNING', type: 'PREFERENCE', employeeId: e.id, date: d,
              message: `${e.name}'s weekly off on ${DAY[weekday(d)]} ${d} is not a preferred day.` });
    }
  }

  // Overload: one person is the only cover for 3+ processes on the same day
  for (const d of dates) {
    for (const e of data.employees) {
      if (cells[e.id]?.[d] !== 'W') continue;
      let critical = 0;
      for (const a of ctx.byEmp.get(e.id) ?? []) {
        const p = ctx.procById.get(a.processId)!;
        const req = ctx.required(p, d);
        if (req && ctx.working(p, d, cells, overrides).size <= req) critical++;
      }
      if (critical >= 3)
        issues.push({ id: id(), severity: 'WARNING', type: 'OVERLOAD', employeeId: e.id, date: d,
          message: `${e.name} is the only cover for ${critical} processes on ${d}.` });
    }
  }
  return issues;
}

export function coverage(data: Data, roster: Roster): Coverage {
  const ctx = new Ctx(data);
  const out: Coverage = {};
  for (const p of data.processes) {
    out[p.id] = {};
    for (const d of monthDates(roster.month))
      out[p.id][d] = { have: ctx.working(p, d, roster.cells, roster.overrides).size, req: ctx.required(p, d) };
  }
  return out;
}