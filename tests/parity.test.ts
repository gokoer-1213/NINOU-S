import { test, expect } from 'vitest';
// @ts-ignore référence V1 figée, en JavaScript
import * as v1a from './v1-reference/domain/accounts.js';
// @ts-ignore
import * as v1b from './v1-reference/domain/balance.js';
// @ts-ignore
import * as v1c from './v1-reference/domain/closure.js';
// @ts-ignore
import { dueDates as v1due } from './v1-reference/domain/recurrence.js';
import { accountBalance, indicators } from '../src/core/ledger.ts';
import { ratios, partnerBalance } from '../src/core/balance.ts';
import { split } from '../src/core/money.ts';
import { dueDates } from '../src/core/recurrence.ts';
import type { Account, Operation, Closure } from '../src/core/types.ts';

let seed = 1;
const rand = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
const pick = <T>(l: readonly T[]) => l[rand(l.length)]!;
const accounts = ([['c', 'C', 'courant'], ['a', 'P1', 'courant'], ['b', 'P2', 'courant'], ['e', 'C', 'epargne'], ['f', 'P1', 'epargne']] as const)
  .map(([id, titulaire, nature]): Account => ({ id, kind: 'compte', nom: id, titulaire, nature, initial: rand(100000) }));
const op = (i: number): Operation => {
  const type = pick(['revenu', 'depense', 'avoir', 'transfert', 'ajustement'] as const);
  return { id: String(i), kind: 'op', type, montant: 1 + rand(300000), date: `2026-${String(1 + rand(12)).padStart(2, '0')}-15`, compte: pick(accounts).id,
    vers: pick(accounts).id, motif: pick(['cadeau', 'remboursement']), categorie: pick(['x', 'y']), benef: pick(['F', 'P1', 'P2'] as const),
    ...(rand(5) === 0 ? { partP1: rand(101) / 100 } : {}), ...(rand(3) === 0 ? { de: pick(['P1', 'P2', 'C'] as const) } : {}), fixe: rand(4) === 0, exceptionnel: rand(6) === 0 };
};

test('500 foyers aléatoires : V2 égale V1 au centime', () => {
  for (let n = 0; n < 500; n++) {
    const ops = Array.from({ length: 1 + rand(60) }, (_, i) => op(i));
    const closures: Closure[] = rand(2) ? [{ id: 'k', kind: 'cloture', mois: '2026-05', r: rand(101) / 100, revenus: { P1: 0, P2: 0 } }] : [];
    const m = `2026-${String(1 + rand(12)).padStart(2, '0')}`, r2 = ratios(accounts, ops, closures), r1 = v1c.ratios(accounts, ops, closures);
    expect(r2(m)).toBe(r1(m));
    expect(partnerBalance(accounts, ops, m, r2)).toBe(v1b.partnerBalance(accounts, ops, m, r1));
    for (const a of accounts) expect(accountBalance(a, ops, m)).toBe(v1a.balanceOf(a, ops, m));
    const { categories, resteAVivre, capacite, taux, ...expected } = v1a.indicators(accounts, ops, [m]);
    expect(indicators(accounts, ops, [m])).toEqual(expected);
  }
});
test('répartition et échéances identiques', () => {
  for (let i = 0; i < 2000; i++) { const t = rand(1e6) - 5e5, r = rand(1001) / 1000; expect(split(t, [r, 1 - r])).toEqual(v1b.share(t, r)); }
  for (const debut of ['2026-01-31', '2028-02-29', '2026-03-05'])
    for (const frequence of [1, 3, 12]) expect(dueDates({ id: 'r', kind: 'recurrence', debut, frequence, montant: 1 }, '2030-12-31')).toEqual(v1due({ debut, frequence }, '2030-12-31'));
  expect(split(100, [1, 1, 1])).toEqual([33, 33, 34]);
});
