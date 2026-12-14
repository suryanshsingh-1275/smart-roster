export const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const pad = (n: number) => String(n).padStart(2, '0');

export function monthDates(month: string): string[] {
  const [y, m] = month.split('-').map(Number);
  const n = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return Array.from({ length: n }, (_, i) => `${month}-${pad(i + 1)}`);
}

export const weekday = (d: string) => new Date(d + 'T00:00:00Z').getUTCDay();

// Monday-start weeks; first/last may be partial
export function weeksOf(dates: string[]): string[][] {
  const weeks: string[][] = [];
  let cur: string[] = [];
  for (const d of dates) {
    if (weekday(d) === 1 && cur.length) { weeks.push(cur); cur = []; }
    cur.push(d);
  }
  if (cur.length) weeks.push(cur);
  return weeks;
}