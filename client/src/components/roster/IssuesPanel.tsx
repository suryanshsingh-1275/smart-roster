import { useState } from 'react';
import { Issue } from '../../types';

export default function IssuesPanel({ issues, onPick }: { issues: Issue[]; onPick: (i: Issue) => void }) {
  const [showWarn, setShowWarn] = useState(false);
  const errors = issues.filter(i => i.severity === 'ERROR');
  const warnings = issues.filter(i => i.severity === 'WARNING');
  return (
    <div className="panel">
      <h4>
        Issues ({errors.length} errors, {warnings.length} warnings)
        <label style={{ float: 'right', fontWeight: 400 }}>
          <input type="checkbox" checked={showWarn} onChange={e => setShowWarn(e.target.checked)} /> show warnings
        </label>
      </h4>
      <ul>
        {(showWarn ? issues : errors).slice(0, 200).map(i => (
          <li key={i.id} className={i.severity} onClick={() => onPick(i)}>{i.message}</li>
        ))}
      </ul>
    </div>
  );
}