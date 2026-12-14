import { useState } from 'react';
import { api } from '../../api';
import { Data } from '../../types';

export default function QuickLeave({ data, refresh, onError }: { data: Data; refresh: () => void; onError: (m: string) => void }) {
  const [f, setF] = useState({ employeeId: '', date: '', type: 'LEAVE' });
  const add = async () => {
    if (!f.employeeId || !f.date) return onError('Pick an employee and a date');
    try { await api.create('leaves', f); onError(''); refresh(); } catch (e: any) { onError(e.message); }
  };
  return (
    <div className="bar">
      <b>Quick change:</b>
      <select value={f.employeeId} onChange={e => setF({ ...f, employeeId: e.target.value })}>
        <option value="">Employee…</option>
        {data.employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
      </select>
      <input type="date" value={f.date} onChange={e => setF({ ...f, date: e.target.value })} />
      <select value={f.type} onChange={e => setF({ ...f, type: e.target.value })}>
        <option value="LEAVE">Leave</option>
        <option value="COMP_OFF">Comp-off</option>
      </select>
      <button onClick={add}>Add leave &amp; re-validate</button>
    </div>
  );
}