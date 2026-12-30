/** Lit une sauvegarde .ourlife (versions 1 et 2) sans jamais la modifier */
import type { Other } from '../core/types.ts';
const enc = new TextEncoder(), dec = new TextDecoder();
const unb64 = (s: string) => Uint8Array.from(atob(s), c => c.charCodeAt(0));
type Box = { iv: string; data: string };
interface Header { format: string; v: number; vault: string; salt: string; iterations: number; rsalt: string; pass: Box; rec: Box }
const open = async (key: CryptoKey, box: Box, aad: string) =>
  new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv), additionalData: enc.encode(aad) }, key, unb64(box.data)));
const derive = async (secret: string, algo: 'PBKDF2' | 'HKDF', params: Pbkdf2Params | HkdfParams) =>
  crypto.subtle.deriveKey(params, await crypto.subtle.importKey('raw', enc.encode(secret), algo, false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
export async function readBackup(text: string, secret: string): Promise<{ vault: string; records: Other[]; raw: Uint8Array<ArrayBuffer> }> {
  let file: { header?: Header; body?: Box };
  try { file = JSON.parse(text); } catch { throw new Error('Ce n’est pas une sauvegarde Our Life.'); }
  const h = file.header;
  if (!h || !file.body || h.format !== 'ourlife' || ![1, 2].includes(h.v) || !(h.iterations >= 600000 && h.iterations <= 5e6)) throw new Error('Format non reconnu.');
  const aad = `ourlife|1|${h.vault}`;
  let raw: Uint8Array<ArrayBuffer> | undefined;
  for (const attempt of [
    async () => open(await derive(secret.normalize('NFC').trim(), 'PBKDF2', { name: 'PBKDF2', hash: 'SHA-256', salt: unb64(h.salt), iterations: h.iterations }), h.pass, aad),
    async () => open(await derive(secret.toUpperCase().replace(/[^A-Z0-9]/g, ''), 'HKDF', { name: 'HKDF', hash: 'SHA-256', salt: unb64(h.rsalt), info: enc.encode('ourlife-recovery') }), h.rec, aad)
  ]) { try { raw = await attempt(); break; } catch { /* essai suivant */ } }
  if (!raw) throw new Error('Phrase secrète ou clé de secours incorrecte.');
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
  const body = JSON.parse(dec.decode(await open(key, file.body, JSON.stringify(h)))) as { records: (Box & { id: string })[] };
  const records: Other[] = [];
  for (const r of body.records) records.push(JSON.parse(dec.decode(await open(key, r, `${aad}|${r.id}`))));
  return { vault: h.vault, records, raw };
}
