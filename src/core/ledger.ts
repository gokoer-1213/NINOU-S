import type { Account, Operation, Cents } from './types.ts';
import { sum, monthOf } from './money.ts';
export function accountBalance(a: Account, ops: readonly Operation[], until: string): Cents {
  return a.initial + sum(ops, o => {
    if (monthOf(o.date) > until) return 0;
    if (o.type === 'transfert') return (o.vers === a.id ? o.montant : 0) - (o.compte === a.id ? o.montant : 0);
    if (o.compte !== a.id) return 0;
    return o.type === 'depense' ? -o.montant : o.montant;
  });
}
const spent = (o: Operation): Cents => o.type === 'depense' ? o.montant : o.type === 'avoir' ? -o.montant : 0;
export function indicators(accounts: readonly Account[], ops: readonly Operation[], months: readonly string[]) {
  const list = ops.filter(o => months.includes(monthOf(o.date)));
  const saving = (id?: string) => accounts.some(a => a.id === id && a.nature === 'epargne');
  const revenus = sum(list, o => o.type === 'revenu' ? o.montant : 0), depenses = sum(list, spent);
  const fixes = sum(list, o => o.fixe ? spent(o) : 0), exceptionnelles = sum(list, o => !o.fixe && o.exceptionnel ? spent(o) : 0);
  const epargne = sum(list, o => o.type !== 'transfert' ? 0 : (saving(o.vers) ? o.montant : 0) - (saving(o.compte) ? o.montant : 0));
  return { revenus, depenses, fixes, exceptionnelles, variables: depenses - fixes - exceptionnelles, epargne };
}
export function byCategory(ops: readonly Operation[], months: readonly string[]): Record<string, Cents> {
  const out: Record<string, Cents> = {};
  for (const o of ops) if (months.includes(monthOf(o.date)) && spent(o)) {
    const c = o.categorie ?? 'Autres';
    out[c] = (out[c] ?? 0) + spent(o);
  }
  return out;
}
