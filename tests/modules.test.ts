import { test, expect } from 'vitest';
// @ts-ignore
import { indicators as v1ind } from './v1-reference/domain/accounts.js';
// @ts-ignore
import * as s1 from './v1-reference/domain/savings.js';
// @ts-ignore
import * as g1 from './v1-reference/domain/goals.js';
// @ts-ignore
import * as r1 from './v1-reference/domain/recipes.js';
// @ts-ignore
import { suggest as v1suggest } from './v1-reference/domain/suggest.js';
// @ts-ignore
import { parseStatement as v1parse } from './v1-reference/domain/statement.js';
// @ts-ignore
import { insights as v1insights } from './v1-reference/domain/insights.js';
// @ts-ignore
import * as v1v from './v1-reference/domain/validation.js';
// @ts-ignore
import v1catalogue from './v1-reference/data/catalogue.js';
// @ts-ignore
import { euro } from './v1-reference/domain/money.js';
import { byCategory } from '../src/core/ledger.ts';
import * as s2 from '../src/core/savings.ts';
import * as meals from '../src/core/meals.ts';
import { parseStatement } from '../src/core/statement.ts';
import { insights } from '../src/core/insights.ts';
import { parseAmount, validDate } from '../src/core/validation.ts';
import catalogue from '../src/data/catalogue.ts';
import type { Account, Operation } from '../src/core/types.ts';

let seed = 7;
const rand = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
const accounts: Account[] = [{ id: 'c', kind: 'compte', nom: 'c', titulaire: 'C', nature: 'courant', initial: 0 }, { id: 'e', kind: 'compte', nom: 'e', titulaire: 'C', nature: 'epargne', initial: 0 }];
const ops = (): Operation[] => Array.from({ length: rand(80) }, (_, i) => ({ id: String(i), kind: 'op' as const, type: (['revenu', 'depense', 'avoir', 'transfert'] as const)[rand(4)]!,
  montant: 1 + rand(100000), date: `2026-${String(1 + rand(12)).padStart(2, '0')}-10`, compte: 'c', vers: 'e', categorie: ['x', 'y', 'z'][rand(3)]! }));
const outcome = (f: () => unknown) => { try { return f(); } catch (e) { return (e as Error).message; } };

test('catégories, épargne et conseils : mêmes chiffres que la V1', () => {
  for (let n = 0; n < 300; n++) {
    const list = ops(), month = `2026-${String(1 + rand(12)).padStart(2, '0')}`, budgets = { x: 1 + rand(200000), y: 1 + rand(200000) };
    const recurrences = [{ type: 'depense', categorie: 'Abonnements', libelle: 'a', montant: 999, frequence: 1 + rand(3) }];
    expect(byCategory(list, [month])).toEqual(v1ind(accounts, list, [month]).categories);
    expect(s2.averageSaving(accounts, list, month)).toBe(s1.averageSaving(accounts, list, month));
    const a = insights({ accounts, ops: list, budgets, recurrences, current: month }), b = v1insights({ accounts, ops: list, budgets, recurrences, current: month });
    expect(a.length).toBe(b.length);
    // Même conseil, même catégorie et mêmes montants, dans le même ordre
    a.forEach((x, i) => {
      const text = b[i].titre + ' ' + b[i].pourquoi;
      if ('categorie' in x) { expect(text).toContain(`« ${x.categorie} »`); expect(text).toContain(euro(x.type === 'depasse' ? x.depense - x.budget : x.depense)); }
      else expect(text).toContain(euro(x.type === 'abonnements' ? x.parAn : x.montant));
    });
    const goal = { objectif: rand(1e6), affecte: rand(1e6), echeance: '2027-05-01' };
    expect(s2.monthlyNeeded(goal, '2026-12-30')).toBe(g1.monthlyNeeded(goal, '2026-12-30'));
    expect(s2.progress(goal)).toBe(g1.progress(goal));
    const [now, target, perMonth] = [rand(1000), rand(1000), rand(5) * 100];
    expect(s2.monthsToReach(now, target, perMonth)).toBe(s1.monthsToReach(now, target, perMonth));
  }
});
test('recettes, ingrédients et idées identiques', () => {
  expect(catalogue).toEqual(v1catalogue);
  const recipes = catalogue.map(r => ({ portions: 2, ingredients: r[6].split('|').map(l => meals.parseIngredient(l)!) }));
  for (const r of catalogue) for (const l of r[6].split('|')) expect(meals.parseIngredient(l)).toEqual(r1.parseIngredient(l));
  for (let n = 0; n < 200; n++) {
    const entries = [recipes[rand(14)]!, recipes[rand(14)]!].map(recette => ({ recette, personnes: 1 + rand(6) }));
    expect(meals.combine(entries)).toEqual(r1.combine(entries));
    const o = { maxMinutes: 15 + rand(20), month: 1 + rand(12), seed: rand(1000), recent: ['dahl'], exclude: ['chili'] };
    expect(meals.suggest(catalogue, 1 + rand(7), o).map(r => r[0]).length).toBeLessThanOrEqual(7);
    expect(meals.suggest(catalogue, 5, o)).toEqual(v1suggest(v1catalogue, 5, o));
  }
});
test('relevés et saisies : mêmes résultats et mêmes refus', () => {
  const files = ['<STMTTRN><DTPOSTED>20261203<TRNAMT>-42.50<FITID>A1<NAME>A &amp; B</STMTTRN>', 'dateOp;label;amount\n2026-12-03;"X; Y";-1 042,50\n2026-12-03;CAFE;-2,00\n2026-12-03;CAFE;-2,00',
    'Date Opération;Libellé;Solde;Solde\n03/12/2026;VIR;300,00;999.00', 'date;label;solde\n2026-12-03;X;500', 'n’importe quoi'];
  for (const f of files) expect(outcome(() => parseStatement(f))).toEqual(outcome(() => v1parse(f)));
  for (const t of ['42,50', '1 234,5', '-3', '0', '1,234', 'abc', '0,29', '']) expect(outcome(() => parseAmount(t))).toEqual(outcome(() => v1v.parseAmount(t)));
  for (const d of ['2028-02-29', '2026-02-29', '2026-13-01', 'x']) expect(outcome(() => validDate(d))).toEqual(outcome(() => v1v.validDate(d)));
});
