import * as C from '../js/core/crypto.js';
import {openDb} from '../js/core/db.js';
import {createStore} from '../js/core/store.js';
const hex=u=>Array.from(u,b=>b.toString(16).padStart(2,'0')).join('');
const fails=async p=>{try{await p;return false}catch{return true}};
export async function run(test){
  const t=new TextEncoder();
  await test('vecteur PBKDF2 (RFC 7914)',async()=>{
    const k=await crypto.subtle.importKey('raw',t.encode('passwd'),'PBKDF2',false,['deriveBits']);
    return hex(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:t.encode('salt'),iterations:1},k,256)))==='55ac046e56e3089fec1691c22544b605f94185216dde0465e68b9d57c20dacbc'});
  await test('vecteur AES-256-GCM',async()=>{
    const k=await C.dataKey(new Uint8Array(32));
    return hex(new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:new Uint8Array(12)},k,new Uint8Array())))==='530f8afbc74536b9a963b4f1c4cb738b'});
  const db=await openDb('ourlife-test'),s=createStore(db);
  await db.replaceAll(null,[]);
  const phrase='été pommier lanterne rivière cactus',next='violon nuage biscuit phare tortue',code=C.newRecoveryCode();
  let file;
  await test('création et enregistrement',async()=>{await s.create(phrase,code);await s.save('a',{nom:'SECRET-TEST'});await s.save('b',{nom:'autre'});return s.get('a').nom==='SECRET-TEST'});
  await test('rien en clair dans la base',async()=>!JSON.stringify(await db.records()).includes('SECRET-TEST'));
  await test('mauvaise phrase refusée',()=>{s.lock();return fails(s.unlock(next))});
  await test('accents saisis autrement acceptés',async()=>await s.unlock(phrase.normalize('NFD'))==='pass'&&s.get('a').nom==='SECRET-TEST');
  await test('clé de secours acceptée',async()=>await s.unlock(code.toLowerCase())==='rec');
  await test('sauvegarde relue',async()=>{file=await s.backup();return (await s.readBackup(file,phrase)).records.length===2});
  await test('sauvegarde modifiée ou tronquée refusée',async()=>{
    const f=JSON.parse(file);f.body.data=(f.body.data[0]==='A'?'B':'A')+f.body.data.slice(1);
    return await fails(s.readBackup(JSON.stringify(f),phrase))&&await fails(s.readBackup(file.slice(0,-20),phrase))&&(await db.records()).length===2});
  await test('restauration identique',async()=>{
    const b=await s.readBackup(file,code);await db.replaceAll(null,[]);await s.restore(b);await s.unlock(phrase);return s.get('a').nom==='SECRET-TEST'&&s.get('b').nom==='autre'});
  await test('changement de phrase',async()=>{await s.changePhrase(phrase,next);s.lock();return await fails(s.unlock(phrase))&&await s.unlock(next)==='pass'});
  await test('anciens identifiants d’import rendus opaques',async()=>{
    await s.save('imp:acc:2026-12-03|-4250|BOUTIQUE|1',{kind:'op'});s.lock();await s.unlock(next);
    const ids=(await db.records()).map(r=>r.id);return !ids.join().includes('BOUTIQUE')&&ids.includes(await s.importId('acc','2026-12-03|-4250|BOUTIQUE|1'))});
  await test('sauvegarde marquée version 2 et relue',async()=>{const f=await s.backup();return JSON.parse(f).header.v===2&&!!(await s.readBackup(f,next))});
  await test('verrouillage signalé à la synchronisation',async()=>{let called=false;s.onLock(()=>{called=true});s.lock();await s.unlock(next);return called});
  await db.replaceAll((await db.meta('header')),[]);s.lock();await s.unlock(next);await s.save('a',{nom:'x'});await s.save('b',{nom:'y'});
  await test('bloc déplacé refusé',async()=>{
    const [a,b]=await db.records();await db.put({...a,iv:b.iv,data:b.data});s.lock();return fails(s.unlock(next))});
  await db.replaceAll(null,[]);db.close();
}
