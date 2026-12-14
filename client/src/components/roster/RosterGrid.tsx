import { Coverage, Data, Roster, Status } from '../../types';
import { DAY, STATUSES, View, procLabel, wd } from '../../lib/roster';

interface Props {
  data: Data; roster: Roster; coverage: Coverage; dates: string[]; view: View;
  empIds: string[]; procIds: string[];
  errCount: (date: string) => number;
  onCell: (employeeId: string, date: string, status: Status) => void;
  onGap: (processId: string, date: string) => void;
}

export default function RosterGrid({ data, roster, coverage, dates, view, empIds, procIds, errCount, onCell, onGap }: Props) {
  return (
    <div className="scroll">
      <table className="grid">
        <thead>
          <tr>
            <th>{view === 'company' ? 'Employee' : 'Employee / coverage'}</th>
            {dates.map(d => <th key={d} className={wd(d) === 0 ? 'sun' : ''}>{DAY[wd(d)]}<br />{d.slice(8)}</th>)}
          </tr>
        </thead>
        <tbody>
          {view === 'company' && (
            <tr className="cov">
              <td>Coverage errors</td>
              {dates.map(d => <td key={d} className={errCount(d) ? 'bad' : 'ok'}>{errCount(d) || '✓'}</td>)}
            </tr>
          )}

          {procIds.map(pid => (
            <tr key={pid} className="cov">
              <td>{procLabel(data, pid)}</td>
              {dates.map(d => {
                const c = coverage[pid]?.[d];
                if (!c || !c.req) return <td key={d} className="closed">–</td>;
                const bad = c.have < c.req;
                return <td key={d} className={bad ? 'bad' : 'ok'} onClick={() => bad && onGap(pid, d)}>{c.have}/{c.req}</td>;
              })}
            </tr>
          ))}

          {empIds.map(id => {
            const e = data.employees.find(x => x.id === id);
            if (!e) return null;
            return (
              <tr key={id}>
                <td>{e.name} <small>{data.pods.find(p => p.id === e.podId)?.name}</small></td>
                {dates.map(d => {
                  const st = roster.cells[id]?.[d] ?? 'W';
                  return (
                    <td key={d}>
                      <select className={'cell ' + st} value={st} onChange={ev => onCell(id, d, ev.target.value as Status)}>
                        {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}