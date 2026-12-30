import type { Account, Operation, Closure, Other } from '../core/types.ts';
import { accountBalance, indicators } from '../core/ledger.ts';
import { ratios, partnerBalance } from '../core/balance.ts';
import { monthOf } from '../core/money.ts';

/** Même calcul que la V1.3, pour que les imports bancaires restent reconnus */
async function opaqueId(id: string, raw: Uint8Array<ArrayBuffer>): Promise<string> {
  const m = /^imp:([^:]+):(?!h\.[0-9a-f]{32}$)([\s\S]+)$/.exec(id);
  if (!m) return id;
  const base = await crypto.subtle.importKey('raw', raw, 'HKDF', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(), info: new TextEncoder().encode('ourlife-ids') }, base, { name: 'HMAC', hash: 'SHA-256', length: 256 }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(m[2]))).slice(0, 16);
  return `imp:${m[1]}:h.${Array.from(mac, b => b.toString(16).padStart(2, '0')).join('')}`;
}

/** Une fiche par catégorie et par budget : les ajouts de chacun ne s'écrasent plus */
export async function convert(source: readonly Other[], raw: Uint8Array<ArrayBuffer>): Promise<Other[]> {
  const out: Other[] = [];
  for (const r of source) {
    const { id, kind, rev, ancetres, modifieLe, supprime } = r, meta = { rev, ancetres, modifieLe, supprime };
    if (kind === 'categories') {
      for (const usage of ['depense', 'revenu'] as const)
        for (const nom of (r[usage] as string[] | undefined) ?? []) out.push({ ...meta, id: `categorie:${usage}:${nom}`, kind: 'categorie', usage, nom });
    } else if (kind === 'budgets') {
      for (const [categorie, montant] of Object.entries((r.montants as Record<string, number> | undefined) ?? {}))
        out.push({ ...meta, id: `budget:${categorie}`, kind: 'budget', categorie, montant });
    } else out.push({ ...r, id: await opaqueId(id, raw) });
  }
  return out;
}

/** Chiffres de contrôle, calculés sur les fiches non supprimées */
export function figures(records: readonly Other[]): Record<string, number> {
  const live = <T>(kind: string) => records.filter(r => r.kind === kind && !r.supprime) as unknown as T[];
  const accounts = live<Account>('compte'), ops = live<Operation>('op'), ratioOf = ratios(accounts, ops, live<Closure>('cloture'));
  const out: Record<string, number> = {};
  for (const month of [...new Set(ops.map(o => monthOf(o.date)))].sort()) {
    for (const a of accounts) out[`${month} solde ${a.nom} (${a.id})`] = accountBalance(a, ops, month);
    for (const [k, v] of Object.entries(indicators(accounts, ops, [month]))) out[`${month} ${k}`] = v;
    out[`${month} ratio P1`] = ratioOf(month);
    out[`${month} balance`] = partnerBalance(accounts, ops, month, ratioOf);
  }
  return out;
}

/** Aucune écriture ici : l'appelant n'enregistre que si le rapport est sans écart et accepté */
export async function migrate(source: readonly Other[], raw: Uint8Array<ArrayBuffer>) {
  const records = await convert(source, raw), before = figures(source), after = figures(records);
  const differences = [...new Set([...Object.keys(before), ...Object.keys(after)])].filter(k => before[k] !== after[k]);
  const count = (list: readonly Other[]) => list.reduce<Record<string, number>>((c, r) => ({ ...c, [r.kind]: (c[r.kind] ?? 0) + 1 }), {});
  if (new Set(records.map(r => r.id)).size !== records.length) differences.push('identifiants en double');
  return { records, differences, report: { avant: count(source), apres: count(records), controles: Object.keys(before).length } };
}
