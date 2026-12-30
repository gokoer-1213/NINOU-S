import type { Recipe } from '../data/catalogue.ts';
export interface Ingredient { nom: string; qte: number; unite: string }
const BASE: Record<string, [string, number]> = { kg: ['g', 1000], g: ['g', 1], l: ['ml', 1000], cl: ['ml', 10], ml: ['ml', 1], '': ['', 1] };
export function parseIngredient(line: string): Ingredient | null {
  const m = line.trim().match(/^(\d+(?:[.,]\d+)?)?\s*(?:(kg|g|cl|ml|l)(?=\s))?\s*(.+)$/i);
  return m ? { qte: m[1] ? Number(m[1].replace(',', '.')) : 0, unite: (m[2] ?? '').toLowerCase(), nom: m[3]!.trim() } : null;
}
export function combine(entries: readonly { recette: { portions: number; ingredients: readonly Ingredient[] }; personnes: number }[]): Ingredient[] {
  const map = new Map<string, Ingredient>();
  for (const { recette, personnes } of entries) for (const i of recette.ingredients) {
    const [unite, f] = BASE[i.unite] ?? [i.unite, 1], key = `${i.nom.toLowerCase()}|${unite}`;
    const x = map.get(key) ?? { nom: i.nom, unite, qte: 0 };
    x.qte += i.qte * f * personnes / recette.portions;
    map.set(key, x);
  }
  return [...map.values()].map(x => ({ ...x, qte: Math.round(x.qte * 100) / 100 }));
}
const season = (month: number) => month >= 5 && month <= 9 ? 'ete' : 'hiver';
const score = (text: string) => [...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 100003, 7);
export interface SuggestOptions { maxMinutes?: number; month: number; recent?: string[]; exclude?: string[]; seed?: number }
/** 2 plats au plus par famille (relâché s'il en manque), les plats récents passent après */
export function suggest(list: readonly Recipe[], n: number, { maxMinutes = 60, month, recent = [], exclude = [], seed = 0 }: SuggestOptions): Recipe[] {
  const pool = list.filter(r => r[3] <= maxMinutes && (!r[5] || r[5] === season(month)) && !exclude.includes(r[0]))
    .sort((a, b) => Number(recent.includes(a[0])) - Number(recent.includes(b[0])) || score(seed + a[0] + seed) - score(seed + b[0] + seed));
  const out: Recipe[] = [], count: Record<string, number> = {};
  for (const limit of [2, 99]) for (const r of pool)
    if (out.length < n && !out.includes(r) && (count[r[2]] ?? 0) < limit) { out.push(r); count[r[2]] = (count[r[2]] ?? 0) + 1; }
  return out;
}
