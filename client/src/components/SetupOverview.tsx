import { useState } from 'react';
import { CalendarType, Data, Process } from '../types';

const CAL: Record<CalendarType, string> = {
  DAILY_365: '365 days',
  NO_PUBLIC_HOLIDAYS: 'Holidays off',
  NO_SUN_NO_HOLIDAYS: 'Sun + holidays off',
};

export default function SetupOverview({ data, view }: { data: Data; view: 'teams' | 'brands' }) {
  const [q, setQ] = useState('');
  const has = (...text: string[]) => text.join(' ').toLowerCase().includes(q.trim().toLowerCase());

  const brandName = (p: Process) => data.brands.find(b => b.id === p.brandId)?.name ?? '';
  const work = (employeeId: string) => data.assignments
    .filter(a => a.employeeId === employeeId)
    .flatMap(a => {
      const p = data.processes.find(x => x.id === a.processId);
      return p ? [{ id: a.id, label: `${brandName(p)} ${p.name}`, cal: p.calendar, backup: a.role === 'BACKUP' }] : [];
    });
  const people = (processId: string) => data.assignments
    .filter(a => a.processId === processId)
    .map(a => ({ id: a.id, backup: a.role === 'BACKUP', name: data.employees.find(e => e.id === a.employeeId)?.name ?? '' }));

  const teams = [...data.pods, { id: '', name: 'No pod', leadId: null }].map(pod => ({
    pod,
    members: data.employees
      .filter(e => (e.podId ?? '') === pod.id)
      .filter(e => has(e.name, pod.name, ...work(e.id).map(w => w.label)))
      .sort((a, b) => Number(b.id === pod.leadId) - Number(a.id === pod.leadId)),
  })).filter(t => t.members.length);

  const brands = data.brands
    .map(b => ({ b, procs: data.processes.filter(p => p.brandId === b.id) }))
    .filter(({ b, procs }) => has(b.name, ...procs.flatMap(p => [p.name, ...people(p.id).map(x => x.name)])));

  return (
    <>
      <div className="find">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search a person, brand or process" />
        <span className="key c-DAILY_365">365 days</span>
        <span className="key c-NO_PUBLIC_HOLIDAYS">Holidays off</span>
        <span className="key c-NO_SUN_NO_HOLIDAYS">Sun + holidays off</span>
        <span className="key backup">Backup</span>
      </div>

      {view === 'teams' && (
        <div className="board">
          {teams.map(({ pod, members }) => (
            <section className="lane" key={pod.id}>
              <h3>{pod.name}<small>{members.length} people</small></h3>
              {members.map(e => (
                <div className="person" key={e.id}>
                  <strong>{e.name}</strong>
                  {e.id === pod.leadId && <span className="lead">Lead</span>}
                  <div>
                    {work(e.id).map(w => (
                      <span key={w.id} className={`key c-${w.cal}${w.backup ? ' backup' : ''}`}>{w.label}</span>
                    ))}
                    {!work(e.id).length && <small>No fixed process</small>}
                  </div>
                </div>
              ))}
            </section>
          ))}
        </div>
      )}

      {view === 'brands' && (
        <div className="brands">
          {brands.map(({ b, procs }) => (
            <section className="brand" key={b.id}>
              <h3>{b.name}</h3>
              {procs.map(p => (
                <div className="proc" key={p.id}>
                  <div>
                    <strong>{p.name}</strong>
                    <span className={`key c-${p.calendar}`}>{CAL[p.calendar]}</span>
                    <small>Needs {p.minStaff}</small>
                  </div>
                  <div>
                    {people(p.id).map(x => <span key={x.id} className={`key${x.backup ? ' backup' : ''}`}>{x.name}</span>)}
                    {!people(p.id).length && <span className="key empty">Nobody assigned</span>}
                  </div>
                </div>
              ))}
            </section>
          ))}
        </div>
      )}
    </>
  );
}