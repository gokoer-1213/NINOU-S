import type { Account, Operation, Cents } from './types.ts';
import { indicators, byCategory } from './ledger.ts';
import { addMonths, roundC } from './money.ts';
/** Le cœur renvoie des faits chiffrés ; les phrases sont écrites par l'interface */
export type Insight =
  | { type: 'depasse' | 'proche'; categorie: string; depense: Cents; budget: Cents }
  | { type: 'hausse'; categorie: string; depense: Cents; moyenne: Cents; mois: number }
  | { type: 'deficit' | 'epargne-possible'; montant: Cents }
  | { type: 'abonnements'; parAn: Cents; noms: string[] };
export function insights({ accounts, ops, budgets, recurrences, current }: {
  accounts: readonly Account[]; ops: readonly Operation[]; budgets: Record<string, Cents>; current: string;
  recurrences: readonly { type: string; categorie: string; libelle: string; montant: Cents; frequence: number }[];
}): Insight[] {
  const now = indicators(accounts, ops, [current]), spentNow = byCategory(ops, [current]), out: Insight[] = [];
  const past = [-3, -2, -1].map(i => addMonths(current, i)).filter(m => indicators(accounts, ops, [m]).depenses > 0).map(m => byCategory(ops, [m]));
  for (const [categorie, budget] of Object.entries(budgets)) {
    const depense = spentNow[categorie] ?? 0;
    if (depense > budget) out.push({ type: 'depasse', categorie, depense, budget });
    else if (depense >= budget * 0.8) out.push({ type: 'proche', categorie, depense, budget });
  }
  if (past.length) for (const [categorie, depense] of Object.entries(spentNow)) {
    const moyenne = roundC(past.reduce((t, k) => t + (k[categorie] ?? 0), 0) / past.length);
    if (depense > moyenne * 1.25 && depense - moyenne > 2000) out.push({ type: 'hausse', categorie, depense, moyenne, mois: past.length });
  }
  const capacite = now.revenus - now.depenses;
  if (now.revenus && capacite < 0) out.push({ type: 'deficit', montant: -capacite });
  else if (now.revenus && capacite - now.epargne > 10000) out.push({ type: 'epargne-possible', montant: capacite - now.epargne });
  const subs = recurrences.filter(r => r.type === 'depense' && /abonnement|internet/i.test(r.categorie));
  const parAn = subs.reduce((t, r) => t + r.montant * 12 / r.frequence, 0);
  if (parAn) out.push({ type: 'abonnements', parAn, noms: subs.map(r => r.libelle) });
  return out;
}
