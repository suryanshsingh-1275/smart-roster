import { Data, Suggestion } from '../../types';
import { procLabel } from '../../lib/roster';

interface Props {
  data: Data;
  gap: { processId: string; date: string } | null;
  suggestions: Suggestion[];
  onApply: (s: Suggestion) => void;
}

const LABEL: Record<Suggestion['type'], string> = {
  MOVE_OFF: 'Move off',
  REASSIGN: 'Cover',
  CALL_IN: 'Call in',
};

export default function SuggestionsPanel({ data, gap, suggestions, onApply }: Props) {
  return (
    <div className="panel">
      <h4>{gap ? `Fix: ${procLabel(data, gap.processId)} on ${gap.date}` : 'Suggested fixes'}</h4>
      {!gap && <p>Click a red coverage cell or an error to see ranked resolutions.</p>}
      {gap && !suggestions.length && <p>No candidate found. Needs manual action: borrow a resource or change the rule.</p>}
      {suggestions.map((s, i) => (
        <div className="sug" key={i}>
          <span>
            <b className={'tag ' + s.type}>{LABEL[s.type]}</b>
            {i === 0 && <b className="tag best">Best</b>}
            {s.text}
          </span>
          <button className="primary" onClick={() => onApply(s)}>Apply</button>
        </div>
      ))}
    </div>
  );
}