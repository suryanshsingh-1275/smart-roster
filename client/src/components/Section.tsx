import { useState } from 'react';
import { api } from '../api';

export type Opt = { v: string; l: string };
export type Col = {
  key: string; label: string;
  type?: 'text' | 'number' | 'date' | 'select' | 'list' | 'overrides';
  options?: Opt[];
};

const show = (c: Col, v: any) =>
  c.type === 'list' ? (v ?? []).join(',')
  : c.type === 'overrides' ? Object.entries(v ?? {}).map(([k, x]) => `${k}:${x}`).join(',')
  : v ?? '';

const parse = (c: Col, s: string): any =>
  c.type === 'list' ? s.split(',').map(x => x.trim()).filter(Boolean).map(Number)
  : c.type === 'overrides' ? Object.fromEntries(s.split(',').filter(x => x.includes(':')).map(x => x.split(':').map(Number)))
  : c.type === 'number' ? Number(s) : s;

/** Generic CRUD table: edit cells inline, delete rows, add a new row at the bottom. No code changes needed to manage data. */
export default function Section({ title, coll, rows, cols, refresh, hint }: {
  title: string; coll: string; rows: any[]; cols: Col[]; refresh: () => void; hint?: string;
}) {
  const [form, setForm] = useState<any>({});
  const [err, setErr] = useState('');
  const act = async (fn: () => Promise<unknown>) => {
    try { await fn(); setErr(''); refresh(); } catch (e: any) { setErr(e.message); }
  };

  const input = (c: Col, value: any, onChange: (v: any) => void, live: boolean) =>
    c.type === 'select' ? (
      <select value={value ?? ''} onChange={e => onChange(e.target.value)}>
        <option value="">-</option>
        {c.options!.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
      </select>
    ) : (
      <input type={c.type === 'date' || c.type === 'number' ? c.type : 'text'}
        {...(live
          ? { defaultValue: show(c, value), onBlur: (e: any) => onChange(parse(c, e.target.value)) }
          : { value: show(c, value), onChange: (e: any) => onChange(c.type === 'list' || c.type === 'overrides' ? e.target.value : parse(c, e.target.value)) })} />
    );

  return (
    <section>
      <h3>{title} <small>({rows.length}) {hint}</small></h3>
      {err && <div className="err">{err}</div>}
      <table>
        <thead><tr>{cols.map(c => <th key={c.key}>{c.label}</th>)}<th /></tr></thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.id}>
              {cols.map(c => <td key={c.key}>{input(c, r[c.key], v => act(() => api.update(coll, r.id, { [c.key]: v })), true)}</td>)}
              <td><button onClick={() => act(() => api.remove(coll, r.id))}>✕</button></td>
            </tr>
          ))}
          <tr>
            {cols.map(c => <td key={c.key}>{input(c, form[c.key], v => setForm({ ...form, [c.key]: v }), false)}</td>)}
            <td>
              <button className="primary" onClick={() => act(async () => {
                const body: any = {};
                cols.forEach(c => { body[c.key] = c.type === 'list' || c.type === 'overrides' ? parse(c, form[c.key] ?? '') : form[c.key]; });
                await api.create(coll, body);
                setForm({});
              })}>Add</button>
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  );
}