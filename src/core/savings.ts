import type { Account, Operation, Cents } from './types.ts';
import { indicators } from './ledger.ts';
import { addMonths, monthOf, roundC } from './money.ts';
/** Moyenne des mois complets (3 au plus) depuis la première opération */
export function averageSaving(accounts: readonly Account[], ops: readonly Operation[], current: string): Cents | null {
  const first = ops.map(o => monthOf(o.date)).sort()[0];
  const months = [-3, -2, -1].map(i => addMonths(current, i)).filter(m => first && m >= first);
  return months.length ? roundC(indicators(accounts, ops, months).epargne / months.length) : null;
}
export const monthsToReach = (now: Cents, target: Cents, perMonth: Cents): number | null =>
  target <= now ? 0 : perMonth > 0 ? Math.ceil((target - now) / perMonth) : null;
export interface Goal { objectif: Cents; affecte: Cents; echeance?: string }
export const progress = (p: Goal): number => p.objectif > 0 ? Math.min(1, p.affecte / p.objectif) : 0;
export function monthlyNeeded(p: Goal, today: string): Cents | null {
  if (!p.echeance || p.affecte >= p.objectif) return null;
  const [y = 0, m = 0] = today.split('-').map(Number), [ey = 0, em = 0] = p.echeance.split('-').map(Number);
  return Math.ceil((p.objectif - p.affecte) / Math.max(1, (ey - y) * 12 + em - m));
}
