import { Data, RosterPayload, Status, Suggestion } from './types';

async function j<T>(r: Response): Promise<T> {
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}
const send = (method: string, url: string, body?: unknown) =>
  fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });

export const api = {
  data: () => fetch('/api/data').then(r => j<Data>(r)),
  create: (c: string, b: unknown) => send('POST', `/api/${c}`, b).then(r => j<any>(r)),
  update: (c: string, id: string, b: unknown) => send('PUT', `/api/${c}/${id}`, b).then(r => j<any>(r)),
  remove: (c: string, id: string) => send('DELETE', `/api/${c}/${id}`).then(r => j<any>(r)),
  roster: (m: string) => fetch(`/api/roster/${m}`).then(r => j<RosterPayload>(r)),
  generate: (month: string) => send('POST', '/api/roster/generate', { month }).then(r => j<RosterPayload>(r)),
  setCell: (m: string, employeeId: string, date: string, status: Status) =>
    send('PUT', `/api/roster/${m}/cell`, { employeeId, date, status }).then(r => j<RosterPayload>(r)),
  suggestions: (m: string, processId: string, date: string) =>
    fetch(`/api/roster/${m}/suggestions?processId=${processId}&date=${date}`).then(r => j<Suggestion[]>(r)),
  apply: (m: string, s: Suggestion) => send('POST', `/api/roster/${m}/apply`, s).then(r => j<RosterPayload>(r)),
  reset: () => send('POST', '/api/reset').then(r => j<any>(r)),
};