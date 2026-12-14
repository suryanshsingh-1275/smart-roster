import { useEffect, useState } from 'react';
import { api } from './api';
import { Data } from './types';
import DataManager from './components/DataManager';
import RosterView from './components/RosterView';

export default function App() {
  const [data, setData] = useState<Data | null>(null);
  const [tab, setTab] = useState<'roster' | 'setup'>('roster');
  const refresh = async () => setData(await api.data());
  useEffect(() => { refresh(); }, []);
  if (!data) return <p className="pad">Loading…</p>;
  return (
    <div>
      <header>
        <h1>Smart Roster</h1>
        <nav>
          <button className={tab === 'roster' ? 'on' : ''} onClick={() => setTab('roster')}>Roster</button>{' '}
          <button className={tab === 'setup' ? 'on' : ''} onClick={() => setTab('setup')}>Setup</button>
        </nav>
        <button className="reset" onClick={async () => { await api.reset(); refresh(); }}>Reset sample data</button>
      </header>
      {tab === 'roster' ? <RosterView data={data} refresh={refresh} /> : <DataManager data={data} refresh={refresh} />}
    </div>
  );
}