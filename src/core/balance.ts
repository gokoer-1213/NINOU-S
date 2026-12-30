import type { Account, Operation, Closure, Holder, Member, Cents } from './types.ts';
import { roundC, sum, addMonths, monthOf } from './money.ts';
export function incomes(accounts: readonly Account[], ops: readonly Operation[], month: string): Record<Member, Cents> {
  const holder = new Map(accounts.map(a => [a.id, a.titulaire])), months = [addMonths(month, -2), addMonths(month, -1), month];
  const of = (p: Member) => sum(ops, o => o.type === 'revenu' && !o.horsRepartition && months.includes(monthOf(o.date)) && (o.de ?? holder.get(o.compte)) === p ? o.montant : 0);
  return { P1: of('P1'), P2: of('P2') };
}
/** Ratio de P1 : clôture du mois ou la précédente, sinon calcul en direct */
export function ratios(accounts: readonly Account[], ops: readonly Operation[], closures: readonly Closure[]) {
  const sorted = [...closures].sort((a, b) => a.mois.localeCompare(b.mois));
  return (month: string): number => {
    const closed = sorted.filter(c => c.mois <= month).at(-1);
    if (closed) return closed.r;
    const { P1, P2 } = incomes(accounts, ops, month);
    return P1 + P2 > 0 ? P1 / (P1 + P2) : 0.5;
  };
}
/** Positif : P2 doit à P1 */
export function partnerBalance(accounts: readonly Account[], ops: readonly Operation[], until: string, ratioOf: (m: string) => number): Cents {
  const holder = new Map<string, Holder>(accounts.map(a => [a.id, a.titulaire]));
  const months = new Map<string, Record<Holder, Cents>>();
  let direct = 0, adjust = 0;
  for (const o of ops) {
    const m = monthOf(o.date);
    if (m > until) continue;
    const A = months.get(m) ?? { P1: 0, P2: 0, C: 0 };
    months.set(m, A);
    const H = holder.get(o.compte), x = o.montant;
    if (!H) throw new Error(`Opération ${o.id} : compte introuvable`);
    if (o.type === 'depense' || o.type === 'avoir') {
      const s = o.type === 'avoir' ? -x : x, benef = o.benef;
      if (benef === 'F') {
        A[H] += s;
        if (o.partP1 != null) adjust += roundC(ratioOf(m) * s) - roundC(o.partP1 * s);
      } else if (benef) {
        if (H === 'C') A[benef] -= s;
        else if (H !== benef) direct += H === 'P1' ? s : -s;
      }
    } else if (o.type === 'revenu') {
      const de = o.de ?? H;
      if (H === 'C') { if (de !== 'C') A[de] += x; }
      else if (de === 'C') A[H] -= x;
      else if (de !== H) direct += H === 'P1' ? -x : x;
    } else if (o.type === 'transfert' && o.motif !== 'cadeau') {
      const V = o.vers ? holder.get(o.vers) : undefined;
      if (V && H !== V) { A[H] += x; A[V] -= x; }
    }
  }
  return sum([...months], ([m, A]) => A.P1 - roundC(ratioOf(m) * (A.P1 + A.P2))) + adjust + direct;
}
