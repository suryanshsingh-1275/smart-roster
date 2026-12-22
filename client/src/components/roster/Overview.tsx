interface Props { employees: number; processes: number; errors: number; warnings: number }

export default function Overview({ employees, processes, errors, warnings }: Props) {
  const stats = [
    { label: 'Employees', value: employees, tone: '' },
    { label: 'Processes', value: processes, tone: '' },
    { label: 'Coverage errors', value: errors, tone: errors ? 'bad' : 'good' },
    { label: 'Warnings', value: warnings, tone: warnings ? 'warn' : 'good' },
  ];
  return (
    <>
      <div className="steps">
        <span><b>1</b> Generate roster</span>
        <span><b>2</b> Check coverage</span>
        <span><b>3</b> Apply a fix</span>
      </div>
      <div className="stats">
        {stats.map(s => (
          <div className={'stat ' + s.tone} key={s.label}>
            <strong>{s.value}</strong>
            <small>{s.label}</small>
          </div>
        ))}
      </div>
    </>
  );
}