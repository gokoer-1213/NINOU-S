import type { Cents } from './types.ts';
export const roundC = (n: number): Cents => Math.sign(n) * Math.round(Math.abs(n));
export const sum = <T>(list: readonly T[], of: (x: T) => number): number => list.reduce((t, x) => t + of(x), 0);
/** Parts selon des poids. Le dernier reçoit le reste : aucun centime perdu, même résultat que la V1 à deux. */
export function split(total: Cents, weights: readonly number[]): Cents[] {
  const all = sum(weights, w => w), n = weights.length;
  const parts = weights.slice(0, -1).map(w => roundC(total * (all > 0 ? w / all : 1 / n)));
  return [...parts, total - sum(parts, x => x)];
}
export const addMonths = (month: string, n: number): string => {
  const [y = 0, m = 1] = month.split('-').map(Number), d = new Date(Date.UTC(y, m - 1 + n, 1));
  return d.toISOString().slice(0, 7);
};
export const monthOf = (date: string): string => date.slice(0, 7);
