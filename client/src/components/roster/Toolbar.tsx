import { View } from '../../lib/roster';

interface Props {
  month: string; setMonth: (m: string) => void;
  hasRoster: boolean; busy: boolean; onGenerate: () => void;
  view: View; setView: (v: View) => void;
  entity: string; setEntity: (e: string) => void;
  options: { id: string; name: string }[];
  onExport: () => void;
}

export default function Toolbar(p: Props) {
  return (
    <div className="bar">
      <input type="month" value={p.month} onChange={e => p.setMonth(e.target.value)} />
      <button className="primary" onClick={p.onGenerate} disabled={p.busy}>
        {p.busy ? 'Generating…' : p.hasRoster ? 'Regenerate (discards manual edits)' : 'Generate roster'}
      </button>
      <select value={p.view} onChange={e => p.setView(e.target.value as View)}>
        <option value="company">Company view</option>
        <option value="pod">Pod view</option>
        <option value="brand">Brand view</option>
        <option value="process">Process view</option>
        <option value="employee">Employee view</option>
      </select>
      {p.view !== 'company' && (
        <select value={p.entity} onChange={e => p.setEntity(e.target.value)}>
          {p.options.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
        </select>
      )}
      <button onClick={p.onExport} disabled={!p.hasRoster}>Export CSV</button>
    </div>
  );
}