import type { Cents } from './types.ts';
import { parseAmount, validDate } from './validation.ts';
export interface Line { date: string; montant: Cents; libelle: string; ref: string; key: string }
type Raw = Omit<Line, 'key'>;
export function decode(buffer: ArrayBuffer): string {
  try { return new TextDecoder('utf-8', { fatal: true }).decode(buffer); } catch { return new TextDecoder('windows-1252').decode(buffer); }
}
const amount = (t: string) => parseAmount(t.replace(/^\+/, ''), { signed: true });
const isoDate = (t: string) => { const s = t.trim(), fr = s.match(/^(\d{2})\/(\d{2})\/(\d{4})/); return validDate(fr ? `${fr[3]}-${fr[2]}-${fr[1]}` : s.slice(0, 10)); };
function ofx(text: string): Raw[] {
  return text.split(/<STMTTRN>/i).slice(1).map(block => {
    const get = (tag: string) => (block.match(new RegExp(`<${tag}>([^<\\r\\n]*)`, 'i'))?.[1] ?? '').trim();
    const d = get('DTPOSTED');
    return { date: validDate(`${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`), montant: amount(get('TRNAMT')), libelle: (get('NAME') || get('MEMO')).replace(/&amp;/g, '&'), ref: get('FITID') };
  });
}
function rows(text: string): string[][] {
  const out: string[][] = [[]];
  let cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c !== '"') cell += c; else if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; }
    else if (c === '"') quoted = true;
    else if (c === ';') { out.at(-1)!.push(cell); cell = ''; }
    else if (c === '\n') { out.at(-1)!.push(cell.replace(/\r$/, '')); cell = ''; out.push([]); }
    else cell += c;
  }
  if (cell) out.at(-1)!.push(cell);
  return out.filter(r => r.length > 1);
}
function csv(text: string): Raw[] {
  const [head, ...lines] = rows(text.replace(/^\uFEFF/, ''));
  const names = (head ?? []).map(h => h.normalize('NFD').replace(/[^a-z]/gi, '').toLowerCase());
  const find = (...w: string[]) => names.findIndex(n => w.includes(n));
  const d = find('dateop', 'dateoperation', 'date'), l = find('label', 'libelle', 'libellesuggere');
  let a = find('amount', 'montant');
  if (a < 0 && names.filter(n => n === 'solde').length === 2) a = find('solde');
  if (d < 0 || l < 0 || a < 0) throw new Error('Colonnes non reconnues. Essayez le format OFX.');
  return lines.map(r => ({ date: isoDate(r[d] ?? ''), montant: amount(r[a] ?? ''), libelle: (r[l] ?? '').trim(), ref: '' }));
}
export function parseStatement(text: string): Line[] {
  const list = /<STMTTRN>/i.test(text) ? ofx(text) : csv(text);
  if (!list.length) throw new Error('Aucune opération dans ce fichier.');
  const seen: Record<string, number> = {};
  return list.filter(x => x.montant).map(x => {
    const base = x.ref || `${x.date}|${x.montant}|${x.libelle}`;
    seen[base] = (seen[base] ?? 0) + 1;
    return { ...x, key: `${base}|${seen[base]}` };
  });
}
