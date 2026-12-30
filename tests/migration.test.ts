import { test, expect } from 'vitest';
// @ts-ignore vrai code de stockage V1
import { createStore } from './v1-reference/core/store.js';
// @ts-ignore
import { newRecoveryCode } from './v1-reference/core/crypto.js';
import { readBackup } from '../src/migration/read-v1.ts';
import { migrate } from '../src/migration/convert.ts';

const memoryDb = () => {
  const meta = new Map<string, unknown>(), rec = new Map<string, any>();
  return { meta: async (k: string) => meta.get(k), setMeta: async (k: string, v: unknown) => { meta.set(k, v); }, records: async () => [...rec.values()],
    put: async (r: any) => { rec.set(r.id, r); }, putMany: async (l: any[]) => l.forEach(r => rec.set(r.id, r)),
    replaceAll: async (h: unknown, l: any[]) => { meta.set('header', h); rec.clear(); l.forEach(r => rec.set(r.id, r)); },
    swap: async (old: string[], l: any[]) => { old.forEach(i => rec.delete(i)); l.forEach(r => rec.set(r.id, r)); } };
};
const phrase = 'été pommier lanterne rivière cactus';

test('une vraie sauvegarde V1 est lue et convertie sans écart', async () => {
  const store = createStore(memoryDb()), code = newRecoveryCode();
  await store.create(phrase, code);
  await store.save('c', { kind: 'compte', nom: 'Commun', titulaire: 'C', nature: 'courant', initial: 100000 });
  await store.save('imp:c:2026-12-03|-4250|BOUTIQUE|1', { kind: 'op', type: 'depense', montant: 4250, date: '2026-12-03', compte: 'c', benef: 'F', categorie: 'Courses' });
  await store.save('o2', { kind: 'op', type: 'depense', montant: 999, date: '2026-12-04', compte: 'c', benef: 'F', supprime: true });
  await store.save('categories', { kind: 'categories', depense: ['Courses', 'Loisirs'], revenu: ['Salaire'] });
  await store.save('budgets', { kind: 'budgets', montants: { Courses: 45000 } });
  await store.save('x', { kind: 'inconnu', champ: 'gardé' });
  const file: string = await store.backup();

  const { records, raw } = await readBackup(file, phrase);
  const result = await migrate(records, raw);
  expect(result.differences).toEqual([]);
  expect(result.records.map(r => r.id).join()).not.toContain('BOUTIQUE');
  expect(result.records.map(r => r.id)).toContain(await store.importId('c', '2026-12-03|-4250|BOUTIQUE|1'));
  expect(result.records.find(r => r.id === 'o2')?.supprime).toBe(true);
  expect(result.records.filter(r => r.kind === 'categorie')).toHaveLength(3);
  expect(result.records.find(r => r.id === 'x')?.champ).toBe('gardé');
  expect((await readBackup(file, code)).records).toHaveLength(records.length);
  await expect(readBackup(file, 'mauvaise phrase de cinq mots')).rejects.toThrow('incorrecte');
  await expect(readBackup(file.slice(0, -30), phrase)).rejects.toThrow();
});
