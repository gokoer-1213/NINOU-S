import type { Cents } from './types.ts';
export function parseAmount(text: string, { signed = false } = {}): Cents {
  const s = text.replace(/[\s€]/g, '').replace(',', '.');
  if (!/^-?\d{1,9}(\.\d{1,2})?$/.test(s)) throw new Error('Montant invalide (exemple : 42,50).');
  const c = Math.round(Number(s) * 100);
  if (!signed && c <= 0) throw new Error('Le montant doit être supérieur à zéro.');
  return c;
}
export function validDate(d: string): string {
  const t = new Date(d + 'T12:00Z');
  if (!/^20\d\d-\d\d-\d\d$/.test(d) || isNaN(t.getTime()) || t.toISOString().slice(0, 10) !== d) throw new Error('Date invalide.');
  return d;
}
