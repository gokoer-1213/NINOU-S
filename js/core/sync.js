// Synchronisation chiffrée par un dépôt GitHub privé. Chaque appareil n'écrit que SON fichier.
import {planMerge,resolve} from '../domain/merge.js';
const stamp=records=>records.map(r=>r.rev).sort().join();
export function createSync(store,db,onChange){
  const peers=new Map();
  let conflicts=[],busy=false,pushed='',mine,message='Désactivée.',timer;
  const config=()=>store.openLocal('sync');
  const forget=()=>{peers.clear();conflicts=[];pushed='';mine=undefined};
  // Au verrouillage, plus aucune donnée déchiffrée ne reste en mémoire
  store.onLock(()=>{forget();message='Verrouillée.';globalThis.document?.querySelector('#news')?.remove()});
  async function api(c,path,options={},raw){
    const r=await fetch(`https://api.github.com/repos/${c.repo}${path}`,{...options,cache:'no-store',headers:{Authorization:'Bearer '+c.token,Accept:raw?'application/vnd.github.raw+json':'application/vnd.github+json'}});
    if(r.status===404&&!options.method)return null;
    if(!r.ok)throw Error(r.status===401?'Clé GitHub refusée ou expirée.':r.status===403?'Accès refusé par GitHub (droits ou quota).':'Erreur GitHub '+r.status+'.');
    return raw?r.text():r.json();
  }
  async function cycle(){
    if(busy||!store.isOpen())return;
    busy=true;
    const started=store.epoch();
    try{
      const c=await config();
      if(!c){message='Désactivée.';return}
      const files=await api(c,'/contents/devices')||[];
      for(const f of files){
        if(f.name===c.device+'.ourlife'){mine=f.sha;continue}
        if(peers.get(f.name)?.sha===f.sha)continue;
        const text=await api(c,'/contents/devices/'+encodeURIComponent(f.name),{},true);
        const items=await store.readPeer(text);
        if(store.epoch()!==started)return;
        peers.set(f.name,{sha:f.sha,items});
      }
      conflicts=[];let received=0;
      for(const peer of peers.values()){
        const plan=await store.mergePlan(local=>planMerge(local,peer.items));
        received+=plan.applied;conflicts.push(...plan.conflicts.filter(x=>!conflicts.some(y=>y.remote.rev===x.remote.rev)));
      }
      const now=stamp(store.records());
      if(now!==pushed||!files.some(f=>f.name===c.device+'.ourlife')){
        const text=await store.backup(),bytes=new TextEncoder().encode(text);let bin='';
        for(let i=0;i<bytes.length;i+=32768)bin+=String.fromCharCode(...bytes.subarray(i,i+32768));
        const res=await api(c,`/contents/devices/${c.device}.ourlife`,{method:'PUT',body:JSON.stringify({message:'synchro',content:btoa(bin),sha:mine})});
        mine=res.content.sha;pushed=now;
      }
      message=`Synchronisé à ${new Date().toLocaleTimeString('fr-FR')}.`+(conflicts.length?` ${conflicts.length} conflit(s) à trancher.`:'');
      if(received||conflicts.length)onChange(received,conflicts.length);
    }catch(e){message=navigator.onLine?e.message:'Hors ligne : synchronisation au retour du réseau.'}
    finally{busy=false}
  }
  return {
    cycle,config,
    cached:()=>peers.size+conflicts.length,
    status:()=>message,
    conflicts:()=>conflicts,
    async enable(repo,token){
      if(!/^[\w.-]+\/[\w.-]+$/.test(repo))throw Error('Dépôt attendu sous la forme compte/nom.');
      const info=await api({repo,token},'');
      if(!info)throw Error('Dépôt introuvable avec cette clé.');
      if(!info.private)throw Error('Ce dépôt est public : choisissez un dépôt privé.');
      let device=await db.meta('deviceId');
      if(!device){device=crypto.randomUUID();await db.setMeta('deviceId',device)}
      await store.sealLocal('sync',{repo,token,device});
      forget();await cycle();
    },
    async disable(){await db.setMeta('sync',null);forget();message='Désactivée.'},
    async settle(conflict,keepLocal){
      await store.applyMerge([resolve(conflict,keepLocal,crypto.randomUUID())]);
      conflicts=conflicts.filter(x=>x!==conflict);await cycle();
    },
    start(){addEventListener('click',()=>setTimeout(cycle,2500),true);clearInterval(timer);timer=setInterval(()=>{if(!document.hidden)cycle()},20000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)cycle()});addEventListener('online',cycle)}
  };
}
