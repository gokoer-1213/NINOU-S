import {el,card,field,select,action,status} from '../ui/components.js';
import {euro} from '../domain/money.js';
import {day} from '../domain/dates.js';
import {balanceOf} from '../domain/accounts.js';
import {planMerge,resolve,similar} from '../domain/merge.js';
import {toCsv} from '../domain/export.js';
const describe=r=>[r.supprime?'SUPPRIMÉ':'',{op:'Opération',compte:'Compte',recurrence:'Récurrence',cloture:'Clôture',categories:'Catégories',reglages:'Prénoms',article:'Produit',recette:'Recette',repas:'Repas',budgets:'Budgets',projet:'Projet',commande:'Commande Drive',sortie:'Sortie',animal:'Animal',soin:'Soin',photo:'Photo',drive:'Drive'}[r.kind]||r.kind,r.date&&r.kind==='op'?day(r.date):r.mois,r.libelle||r.nom||r.objet||r.categorie||r.texte||r.url,r.coche?'coché':'',r.statut,r.affecte!=null?euro(r.affecte):'',r.montant!=null?euro(r.montant):'',r.kind==='reglages'?`${r.prenom1} / ${r.prenom2}`:'',r.kind==='categories'?r.depense.join(', '):''].filter(Boolean).join(' · ');
const stamp=records=>records.map(r=>r.rev).sort().join();
export function fusionCards(store,db){
  const out=status(),preview=el('div'),secret=field('Phrase du fichier reçu');
  const input=el('input',{type:'file',ariaLabel:'Fichier de l’autre appareil'});
  const read=action('Analyser',out,async()=>{
    preview.replaceChildren();
    if(!input.files[0])throw Error('Choisissez un fichier.');
    const file=await store.readBackup(await input.files[0].text(),secret.input.value);
    if(file.header.vault!==await store.vaultId())throw Error('Ce fichier vient d’un autre coffre. Restaurez d’abord ce second appareil depuis le premier.');
    const local=store.records(),before=stamp(local),plan=planMerge(local,file.items);
    const choices=plan.conflicts.map(c=>{
      const s=select('Version à garder',[['','Choisissez…'],['local','Cet appareil : '+describe(c.local)],['remote','Fichier : '+describe(c.remote)]],'');
      return {c,s};
    });
    const sure=[...plan.add,...plan.update,...plan.converge];
    const after=new Map([...local,...sure].map(r=>[r.id,r]));
    const list=(map,kind)=>[...map].filter(r=>r.kind===kind&&!r.supprime);
    const balances=list(after.values(),'compte').map(a=>el('li',{textContent:`${a.nom} : ${euro(balanceOf(a,list(local,'op'),'9999-12'))} → ${euro(balanceOf(a,list(after.values(),'op'),'9999-12'))}`}));
    const doubles=similar(plan.add,local);
    preview.append(el('p',{textContent:`Ajouts : ${plan.add.length}. Mises à jour : ${plan.update.length}, dont suppressions : ${plan.update.filter(r=>r.supprime).length}. Conflits : ${plan.conflicts.length}.`}),
      el('p',{textContent:'Soldes (hors conflits) :'}),el('ul',{},...balances),
      ...(doubles.length?[el('p',{textContent:'⚠️ Doublons possibles (ils seront ajoutés, à vérifier ensuite) :'}),el('ul',{},...doubles.map(r=>el('li',{textContent:describe(r)})))]:[]),
      ...choices.map(x=>x.s.node),
      action('Confirmer la fusion',out,async()=>{
        if(choices.some(x=>!x.s.input.value))throw Error('Tranchez chaque conflit avant de fusionner.');
        if(stamp(store.records())!==before)throw Error('Les données ont changé : relancez l’analyse.');
        const all=[...sure,...choices.map(x=>resolve(x.c,x.s.input.value==='local',crypto.randomUUID()))];
        preview.replaceChildren();
        if(!all.length)return 'Rien de nouveau.';
        const snapshot=await db.records();
        await store.applyMerge(all);
        await db.setMeta('avantFusion',{records:snapshot,apres:stamp(store.records())});
        await db.setMeta('journal',[{date:Date.now(),fichier:file.date,ajouts:plan.add.length,majs:plan.update.length,conflits:choices.length},...(await db.meta('journal')||[])].slice(0,50));
        await history();
        return 'Fusion terminée. Envoyez maintenant une sauvegarde à l’autre appareil.';
      }));
    return 'Rien n’est encore modifié.';
  });
  const past=el('div');
  const history=async()=>{
    const log=await db.meta('journal')||[],snap=await db.meta('avantFusion');
    past.replaceChildren(el('ul',{},...log.slice(0,5).map(j=>el('li',{textContent:`${new Date(j.date).toLocaleString('fr-FR')} : ${j.ajouts} ajout(s), ${j.majs} mise(s) à jour, ${j.conflits} conflit(s)`}))),
      ...(snap?[action('Annuler la dernière fusion',out,async()=>{
        const changed=stamp(store.records())!==snap.apres;
        if(!confirm(changed?'Attention : les saisies faites depuis la fusion seront PERDUES et la synchronisation désactivée. Continuer ?':'Revenir à l’état d’avant la fusion ? La synchronisation sera désactivée.'))return '';
        await db.replaceAll(await db.meta('header'),snap.records);await db.setMeta('avantFusion',null);await db.setMeta('sync',null);
        store.lock();location.reload();
      })]:[]));
  };
  history();
  const csvOut=status();
  return [card('Fusionner avec l’autre appareil',el('p',{textContent:'Ajoute les nouveautés d’une sauvegarde sans rien remplacer. Faites-en ensuite une ici et fusionnez-la sur l’autre appareil.'}),input,secret.node,read,preview,out,past),
    card('Export CSV (non chiffré)',action('Télécharger les opérations',csvOut,async()=>{
      if(!confirm('Ce fichier n’est pas chiffré : toute personne qui l’obtient peut le lire. Continuer ?'))return '';
      const url=URL.createObjectURL(new Blob([toCsv(store.all('op'),store.all('compte'))],{type:'text/csv'}));
      el('a',{href:url,download:'our-life-operations.csv'}).click();setTimeout(()=>URL.revokeObjectURL(url),60000);
      return 'Export demandé. Supprimez le fichier après usage.';
    }),csvOut)];
}
