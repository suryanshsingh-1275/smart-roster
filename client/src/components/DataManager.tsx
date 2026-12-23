import { useState } from 'react';
import Section, { Opt } from './Section';
import SetupOverview from './SetupOverview';
import { Data } from '../types';

const CAL: Opt[] = [
  { v: 'DAILY_365', l: '365 days' },
  { v: 'NO_PUBLIC_HOLIDAYS', l: 'Daily, holidays off' },
  { v: 'NO_SUN_NO_HOLIDAYS', l: 'Sundays + holidays off' },
];

export default function DataManager({ data, refresh }: { data: Data; refresh: () => void }) {
  const [view, setView] = useState<'teams' | 'brands' | 'edit'>('teams');
  const emp: Opt[] = data.employees.map(e => ({ v: e.id, l: e.name }));
  const pod: Opt[] = data.pods.map(p => ({ v: p.id, l: p.name }));
  const brand: Opt[] = data.brands.map(b => ({ v: b.id, l: b.name }));
  const proc: Opt[] = data.processes.map(p => ({ v: p.id, l: `${data.brands.find(b => b.id === p.brandId)?.name} · ${p.name}` }));

  return (
    <main className="setup">
      <div className="tabs">
        {([['teams', 'Teams'], ['brands', 'Brands'], ['edit', 'Edit data']] as const).map(([v, label]) => (
          <button key={v} className={view === v ? 'on' : ''} onClick={() => setView(v)}>{label}</button>
        ))}
      </div>
      {view !== 'edit' && <SetupOverview data={data} view={view} />}
      {view === 'edit' && (<>
      <Section title="Pods" coll="pods" rows={data.pods} refresh={refresh}
        cols={[{ key: 'name', label: 'Name' }, { key: 'leadId', label: 'Pod lead', type: 'select', options: emp }]} />
      <Section title="Employees" coll="employees" rows={data.employees} refresh={refresh} hint="preferred off: weekday numbers, 0=Sun"
        cols={[{ key: 'name', label: 'Name' }, { key: 'podId', label: 'Pod', type: 'select', options: pod },
          { key: 'preferredOff', label: 'Preferred off', type: 'list' }]} />
      <Section title="Brands" coll="brands" rows={data.brands} refresh={refresh} cols={[{ key: 'name', label: 'Name' }]} />
      <Section title="Processes" coll="processes" rows={data.processes} refresh={refresh} hint="day overrides: e.g. 0:1,6:2 = min staff by weekday"
        cols={[{ key: 'brandId', label: 'Brand', type: 'select', options: brand }, { key: 'name', label: 'Process' },
          { key: 'calendar', label: 'Operating calendar', type: 'select', options: CAL },
          { key: 'minStaff', label: 'Min staff', type: 'number' },
          { key: 'minStaffByWeekday', label: 'Day overrides', type: 'overrides' }]} />
      <Section title="Assignments" coll="assignments" rows={data.assignments} refresh={refresh}
        cols={[{ key: 'employeeId', label: 'Employee', type: 'select', options: emp },
          { key: 'processId', label: 'Process', type: 'select', options: proc },
          { key: 'role', label: 'Role', type: 'select', options: [{ v: 'PRIMARY', l: 'Primary' }, { v: 'BACKUP', l: 'Backup' }] }]} />
      <Section title="Public holidays" coll="holidays" rows={data.holidays} refresh={refresh}
        cols={[{ key: 'date', label: 'Date', type: 'date' }, { key: 'name', label: 'Name' }]} />
      <Section title="Leaves & comp-offs" coll="leaves" rows={data.leaves} refresh={refresh}
        cols={[{ key: 'employeeId', label: 'Employee', type: 'select', options: emp },
          { key: 'date', label: 'Date', type: 'date' },
          { key: 'type', label: 'Type', type: 'select', options: [{ v: 'LEAVE', l: 'Leave' }, { v: 'COMP_OFF', l: 'Comp-off' }] }]} />
      </>)}
    </main>
  );
}