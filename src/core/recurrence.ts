import type { Recurrence } from './types.ts';
import { addMonths } from './money.ts';
export function dueDates(rec: Recurrence, until: string): string[] {
  const out: string[] = [], day = Number(rec.debut.slice(8));
  for (let m = rec.debut.slice(0, 7); m <= until.slice(0, 7) && out.length < 600; m = addMonths(m, rec.frequence)) {
    const [y = 0, mm = 1] = m.split('-').map(Number);
    const d = `${m}-${String(Math.min(day, new Date(Date.UTC(y, mm, 0)).getUTCDate())).padStart(2, '0')}`;
    if (d <= until && (!rec.fin || d <= rec.fin)) out.push(d);
  }
  return out;
}
