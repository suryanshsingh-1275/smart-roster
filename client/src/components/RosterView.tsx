import { useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import { Data, Issue, RosterPayload, Status, Suggestion } from '../types';
import { View, downloadCsv, monthDates, viewOptions, viewScope } from '../lib/roster';
import Toolbar from './roster/Toolbar';
import Overview from './roster/Overview';
import QuickLeave from './roster/QuickLeave';
import RosterGrid from './roster/RosterGrid';
import IssuesPanel from './roster/IssuesPanel';
import SuggestionsPanel from './roster/SuggestionsPanel';

export default function RosterView({ data, refresh }: { data: Data; refresh: () => void }) {
  const [month, setMonth] = useState('2026-12');
  const [view, setView] = useState<View>('company');
  const [entity, setEntity] = useState('');
  const [payload, setPayload] = useState<RosterPayload | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [gap, setGap] = useState<{ processId: string; date: string } | null>(null);
  const [sugs, setSugs] = useState<Suggestion[]>([]);

  const run = async (fn: () => Promise<RosterPayload>) => {
    try { setPayload(await fn()); setErr(''); } catch (e: any) { setErr(e.message); }
  };
  useEffect(() => { run(() => api.roster(month)); setGap(null); }, [month, data]);

  const generate = async () => {
    setBusy(true);
    setGap(null); setSugs([]);
    await run(() => api.generate(month));
    setBusy(false);
  };

  const dates = useMemo(() => monthDates(month), [month]);
  const options = viewOptions(data, view);
  useEffect(() => setEntity(options[0]?.id ?? ''), [view]);
  const { empIds, procIds } = useMemo(() => viewScope(data, view, entity), [data, view, entity]);

  const roster = payload?.roster;
  const issues = payload?.issues ?? [];
  const errors = issues.filter(i => i.severity === 'ERROR');
  const warnings = issues.length - errors.length;

  const openGap = async (processId: string, date: string) => {
    setGap({ processId, date });
    setSugs(await api.suggestions(month, processId, date));
  };
  const apply = async (s: Suggestion) => {
    await run(() => api.apply(month, s));
    setSugs(await api.suggestions(month, s.processId, s.date));
  };
  const pickIssue = (i: Issue) => { if (i.processId && i.date) openGap(i.processId, i.date); };

  return (
    <main>
      <Toolbar month={month} setMonth={setMonth} hasRoster={!!roster} busy={busy} onGenerate={generate}
        view={view} setView={setView} entity={entity} setEntity={setEntity} options={options}
        onExport={() => roster && downloadCsv(data, roster, month, dates)} />
      <QuickLeave data={data} refresh={refresh} onError={setErr} />

      {err && <div className="err">{err}</div>}
      {!roster && <p>No roster for {month} yet. Click “Generate roster”.</p>}

      {roster && payload && (
        <>
          <Overview employees={data.employees.length} processes={data.processes.length}
            errors={errors.length} warnings={warnings} />
          <div className={'summary ' + (errors.length ? 'bad' : 'good')}>
            {errors.length ? `${errors.length} coverage error(s) must be resolved before publishing` : 'All mandatory coverage requirements are met'}
            {' · '}{warnings} warning(s)
            <span style={{ float: 'right', fontWeight: 400 }}>
              Last generated: {new Date(roster.generatedAt).toLocaleTimeString()}
            </span>
          </div>
          <div className="legend">
            <span>W working</span><span>WO weekly off</span><span>H closed/holiday</span><span>L leave</span><span>C comp-off</span>
            <span>· click a red coverage cell for fixes · change any cell via its dropdown</span>
          </div>

          <RosterGrid data={data} roster={roster} coverage={payload.coverage} dates={dates} view={view}
            empIds={empIds} procIds={procIds}
            errCount={d => errors.filter(i => i.date === d).length}
            onCell={(id, d, st: Status) => run(() => api.setCell(month, id, d, st))}
            onGap={openGap} />

          <div className="cols">
            <IssuesPanel issues={issues} onPick={pickIssue} />
            <SuggestionsPanel data={data} gap={gap} suggestions={sugs} onApply={apply} />
          </div>
        </>
      )}
    </main>
  );
}