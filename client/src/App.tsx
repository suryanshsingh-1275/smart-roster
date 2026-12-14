import { useEffect, useState } from 'react';
import { api } from './api';
import { Data } from './types';
import DataManager from './components/DataManager';

export default function App() {
  const [data, setData] = useState<Data | null>(null);
  const refresh = async () => setData(await api.data());
  useEffect(() => { refresh(); }, []);
  if (!data) return <p className="pad">Loading…</p>;
  return (
    <div>
      <header>
        <h1>Smart Roster</h1>
        <button className="reset" onClick={async () => { await api.reset(); refresh(); }}>Reset sample data</button>
      </header>
      <DataManager data={data} refresh={refresh} />
    </div>
  );
}