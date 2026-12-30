import * as C from './crypto.js';
const keyAad=h=>'ourlife|1|'+h.vault;
const recAad=(h,id)=>keyAad(h)+'|'+id;
export function checkPhrase(p){
  if(p.trim().split(/[\s-]+/).length<5||p.trim().length<20)throw Error('Choisissez au moins 5 mots (20 caractères au minimum).');
}
function checkHeader(h){
  if(h?.format!=='ourlife'||![1,2].includes(h.v)||!h.vault||!(h.iterations>=C.ITER&&h.iterations<=5e6))throw Error('Format non reconnu ou plus récent : mettez l’application à jour.');
}
async function rawKey(h,secret){
  for(const kind of ['pass','rec']){
    try{
      const key=kind==='pass'?await C.passKey(secret,C.unb64(h.salt),h.iterations):await C.recoveryKey(secret,C.unb64(h.rsalt));
      return {raw:await C.open(key,h[kind],keyAad(h)),kind};
    }catch{}
  }
  throw Error('Phrase secrète ou clé de secours incorrecte.');
}
async function wrapPhrase(h,raw,phrase){
  const salt=C.random(16);
  return {...h,salt:C.b64(salt),iterations:C.ITER,pass:await C.seal(await C.passKey(phrase,salt),raw,keyAad(h))};
}
export function createStore(db){
  let key=null,idKey=null,header=null,data=new Map(),epoch=0;
  const lockListeners=[];
  // Identifiant d'import opaque : ni date, ni montant, ni libellé lisibles dans la base
  const deriveIdKey=async raw=>{
    const base=await crypto.subtle.importKey('raw',raw,'HKDF',false,['deriveKey']);
    return crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:new Uint8Array(),info:new TextEncoder().encode('ourlife-ids')},base,{name:'HMAC',hash:'SHA-256',length:256},false,['sign']);
  };
  const importId=async(account,line,k=idKey)=>`imp:${account}:h.`+Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',k,new TextEncoder().encode(line))).slice(0,16),b=>b.toString(16).padStart(2,'0')).join('');
  const opaque=async(value,k)=>{
    const m=/^imp:([^:]+):(?!h\.[0-9a-f]{32}$)([\s\S]+)$/.exec(value.id);
    return m?{...value,id:await importId(m[1],m[2],k)}:value;
  };
  const load=async(h,records,k)=>{
    const map=new Map();
    for(const r of records){
      const value=await C.openJson(k,r,recAad(h,r.id)),clean=idKey?await opaque(value,idKey):value;
      map.set(clean.id,clean);
    }
    return map;
  };
  // Ouverture : convertit aussi les anciens identifiants déjà enregistrés
  const openVault=async(h,raw,k)=>{
    idKey=await deriveIdKey(raw);raw.fill(0);
    const records=await db.records(),map=new Map(),old=[],fresh=[];
    for(const r of records){
      const value=await C.openJson(k,r,recAad(h,r.id)),clean=await opaque(value,idKey);
      if(clean.id!==r.id){old.push(r.id);fresh.push({id:clean.id,...await C.sealJson(k,clean,recAad(h,clean.id))})}
      map.set(clean.id,clean);
    }
    if(old.length)await db.swap(old,fresh);
    data=map;key=k;header=h;
  };
  // Les écritures passent une par une : une réception ne peut pas écraser une saisie en cours
  let queue=Promise.resolve();
  const serial=fn=>{const run=queue.then(fn);queue=run.catch(()=>{});return run};
  const writeAll=async list=>{
    const boxes=await Promise.all(list.map(async r=>({id:r.id,...await C.sealJson(key,r,recAad(header,r.id))})));
    await db.putMany(boxes);list.forEach(r=>data.set(r.id,r));
  };
  const api={
    async sealLocal(name,value){await db.setMeta(name,await C.sealJson(key,value,'local|'+name))},
    async openLocal(name){const box=await db.meta(name);if(!box||!key)return null;try{return await C.openJson(key,box,'local|'+name)}catch{return null}},
    async readPeer(text){
      const file=JSON.parse(text);checkHeader(file.header);
      if(file.header.vault!==header.vault)throw Error('Un fichier du dépôt vient d’un autre coffre.');
      return [...(await load(file.header,(await C.openJson(key,file.body,JSON.stringify(file.header))).records,key)).values()];
    },
    mergePlan:plan=>serial(async()=>{
      if(!key)throw Error('Coffre verrouillé.');
      const p=plan([...data.values()]),list=[...p.add,...p.update,...p.converge];
      if(list.length)await writeAll(list);
      return {applied:list.length,conflicts:p.conflicts};
    }),
    exists:async()=>!!await db.meta('header'),
    isOpen:()=>!!key,
    get:id=>data.get(id),
    all:kind=>[...data.values()].filter(r=>r.kind===kind&&!r.supprime),
    lock(){key=null;idKey=null;header=null;data=new Map();epoch++;lockListeners.forEach(fn=>fn())},
    onLock:fn=>lockListeners.push(fn),
    epoch:()=>epoch,
    importId:(account,line)=>importId(account,line),
    async create(phrase,code){
      checkPhrase(phrase);
      if(await api.exists())throw Error('Un coffre existe déjà sur cet appareil.');
      const raw=C.random(32),rsalt=C.random(16);
      let h={format:'ourlife',v:1,vault:crypto.randomUUID(),rsalt:C.b64(rsalt)};
      h=await wrapPhrase(h,raw,phrase);
      h.rec=await C.seal(await C.recoveryKey(code,rsalt),raw,keyAad(h));
      await db.replaceAll(h,[]);
      key=await C.dataKey(raw);idKey=await deriveIdKey(raw);header=h;raw.fill(0);
    },
    async unlock(secret){
      const h=await db.meta('header');checkHeader(h);
      const fail=await db.meta('echecs')||{n:0,t:0},wait=fail.n<5?0:Math.min(300,2**(fail.n-4))*1000-(Date.now()-fail.t);
      if(wait>0)throw Error(`Trop d’essais. Réessayez dans ${Math.ceil(wait/1000)} secondes.`);
      let found;try{found=await rawKey(h,secret)}catch(e){await db.setMeta('echecs',{n:fail.n+1,t:Date.now()});throw e}
      await db.setMeta('echecs',null);
      const {raw,kind}=found,k=await C.dataKey(raw);
      await openVault(h,raw,k);
      return kind;
    },
    records:()=>[...data.values()],
    // Tout est chiffré avant d'ouvrir une seule transaction : tout ou rien
    applyMerge:list=>serial(async()=>{
      if(!key)throw Error('Coffre verrouillé.');
      await writeAll(list);
    }),
    vaultId:async()=>(await db.meta('header'))?.vault,
    async rawKeyFrom(secret){return (await rawKey(await db.meta('header'),secret)).raw},
    async unlockRaw(raw){
      const h=await db.meta('header');checkHeader(h);
      await openVault(h,raw,await C.dataKey(raw));
    },
    save:(id,value)=>serial(async()=>{
      if(!key)throw Error('Coffre verrouillé.');
      const record={...value,id,modifieLe:new Date().toISOString(),rev:crypto.randomUUID(),ancetres:[...(data.get(id)?.ancetres||[]),data.get(id)?.rev].filter(Boolean).slice(-50)};
      await db.put({id,...await C.sealJson(key,record,recAad(header,id))});
      data.set(id,record);
    }),
    async changePhrase(secret,phrase){
      checkPhrase(phrase);
      const h=await db.meta('header'),{raw}=await rawKey(h,secret),next=await wrapPhrase(h,raw,phrase);
      raw.fill(0);await db.setMeta('header',next);if(key)header=next;
    },
    async backup(){
      if(!key)throw Error('Coffre verrouillé.');
      const h={...await db.meta('header'),v:2};
      const body=await C.sealJson(key,{date:new Date().toISOString(),records:await db.records()},JSON.stringify(h));
      return JSON.stringify({header:h,body});
    },
    async readBackup(text,secret){
      let file;try{file=JSON.parse(text)}catch{throw Error('Ce fichier n’est pas une sauvegarde Our Life.')}
      const h=file.header;checkHeader(h);
      const {raw}=await rawKey(h,secret),k=await C.dataKey(raw);raw.fill(0);
      let body;try{body=await C.openJson(k,file.body,JSON.stringify(h))}catch{throw Error('Sauvegarde abîmée ou modifiée.')}
      const items=[...(await load(h,body.records,k)).values()];
      return {header:h,records:body.records,items,date:body.date};
    },
    async restore(b){await db.replaceAll(b.header,b.records);await db.setMeta('sync',null);await db.setMeta('avantFusion',null);await db.setMeta('journal',[]);api.lock()}
  };
  return api;
}
