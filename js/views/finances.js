import {el,card,button,field,select,check,action,status} from '../ui/components.js';
import {euro} from '../domain/money.js';
import {iso,day,addMonths,monthName} from '../domain/dates.js';
import {balanceOf} from '../domain/accounts.js';
import {parseAmount,validDate,motifFor,isDuplicate} from '../domain/validation.js';

import {charges} from './charges.js';
import {schedule} from './echeancier.js';
import {epargne} from './epargne.js';
import {importView} from './import.js';
import {balanceView} from './balance.js';
export const DEFAULTS={depense:['Courses','Logement','Énergie','Eau','Internet et téléphone','Assurances','Mutuelle','Abonnements','Impôts','Restaurants','Essence','Loisirs','Animaux','Santé','Shopping','Voyages','Autres'],revenu:['Salaire','Prime','Complémentaire','Autre']};
const TYPES=[['depense','Dépense'],['revenu','Revenu'],['transfert','Transfert'],['avoir','Remboursement reçu (magasin, mutuelle)'],['ajustement','Correction de solde']];
const NATURES=[['courant','Courant'],['epargne','Épargne'],['especes','Espèces'],['titres','Titres-restaurant']];
const text=c=>(c/100).toFixed(2).replace('.',',');

export function finances(store){
  const box=el('div');
  const agendaState={month:iso(new Date()).slice(0,7),day:null};
  let tab='ops',draft=null,month=iso(new Date()).slice(0,7),filter='',undo=null;
  const names=()=>{const r=store.get('reglages')||{};return {C:'Commun',P1:r.prenom1||'Partenaire 1',P2:r.prenom2||'Partenaire 2'}};
  const cats=()=>store.get('categories')||DEFAULTS;
  const draw=()=>{
    const accounts=store.all('compte'),ops=store.all('op'),n=names(),name=id=>accounts.find(a=>a.id===id)?.nom||'?';
    const go=t=>{tab=t;draft=null;draw()};
    box.replaceChildren(el('div',{},...[['ops','Opérations'],['comptes','Comptes'],['calendrier','Calendrier'],['charges','Récurrences'],['balance','Balance'],['epargne','Épargne et budgets'],['import','Import'],['cats','Catégories']].map(([id,l])=>{const b=button(l,()=>go(id));b.ariaPressed=String(tab===id);return b})));
    if(tab==='comptes')return comptes(accounts,ops,n);
    if(tab==='cats')return categories();
    if(tab==='epargne')return box.append(...epargne(store,cats(),draw));
    if(tab==='import')return box.append(importView(store,cats()));
    if(tab==='calendrier')return box.append(...schedule(store,agendaState,draw));
    if(tab==='charges')return box.append(...charges(store,cats(),n,draw,draft,d=>{draft=d;draw()}));
    if(tab==='balance')return box.append(...balanceView(store,n,month,m=>{month=m;draw()},draw));
    if(!accounts.some(a=>!a.archive))return box.append(card('Commencez par vos comptes',button('Créer un compte',()=>go('comptes'))));
    if(draft)return form(accounts,ops,n);
    box.append(button('+ Ajouter une opération',()=>{draft={type:'depense',date:iso(new Date())};draw()}));
    if(undo)box.append(button('Annuler la suppression',async()=>{await store.save(undo.id,{...undo,supprime:false});undo=null;draw()}));
    const list=ops.filter(o=>o.date.startsWith(month)&&(!filter||o.compte===filter||o.vers===filter)).sort((a,b)=>b.date.localeCompare(a.date));
    box.append(el('div',{className:'pager'},button('‹',()=>{month=addMonths(month,-1);draw()}),el('h2',{textContent:monthName(month,{month:'long',year:'numeric'})}),button('›',()=>{month=addMonths(month,1);draw()})),
      select('Compte',[['','Tous les comptes'],...accounts.map(a=>[a.id,a.nom])],filter,v=>{filter=v;draw()}).node);
    if(!list.length)box.append(card('Aucune opération',el('p',{textContent:'Rien sur ce mois.'})));
    for(const o of list){
      const sign=o.type==='depense'?'- ':o.type==='transfert'?'':o.montant<0?'':'+ ';
      const where=o.type==='transfert'?`${name(o.compte)} → ${name(o.vers)}`:name(o.compte);
      box.append(el('button',{type:'button',className:'row',onclick:()=>{draft={...o};draw()}},
        el('span',{textContent:`${day(o.date)} · ${o.libelle||o.categorie||TYPES.find(t=>t[0]===o.type)[1]}`}),el('strong',{textContent:sign+euro(o.montant)}),el('small',{textContent:where})));
    }
  };
  function form(accounts,ops,n){
    const d=draft,t=d.type,out=status(),usable=accounts.filter(a=>!a.archive||a.id===d.compte||a.id===d.vers),list=usable.map(a=>[a.id,a.nom]);
    d.compte||=usable[0].id;
    const holder=accounts.find(a=>a.id===d.compte)?.titulaire;
    const keep=()=>{Object.assign(d,{texte:amount.input.value,date:date.input.value,libelle:note.input.value,compte:account.input.value})};
    const type=select('Type',TYPES,t,v=>{keep();d.type=v;delete d.categorie;draw()});
    const amount=field('Montant en euros','text');amount.input.inputMode=t==='ajustement'?'text':'decimal';amount.input.value=d.texte??(d.montant!=null?text(d.montant):'');
    const date=field('Date','date');date.input.value=d.date;
    const account=select(t==='transfert'?'Depuis le compte':'Compte',list,d.compte,()=>{keep();delete d.de;draw()});
    const note=field('Libellé ou commentaire (facultatif)','text');note.input.value=d.libelle||'';
    const extra={},parts=[];
    const add=(key,control)=>{extra[key]=control;parts.push(control.node)};
    if(t==='transfert'){
      add('vers',select('Vers le compte',list,d.vers||list.find(a=>a[0]!==d.compte)?.[0]));
      add('cadeau',check('C’est un cadeau (entre partenaires)',d.motif==='cadeau'));
    }
    if(['depense','revenu','avoir'].includes(t)){
      const options=cats()[t==='revenu'?'revenu':'depense'];
      add('categorie',select('Catégorie',[...new Set([...options,d.categorie].filter(Boolean))].map(c=>[c,c]),d.categorie||options[0]));
    }
    if(t==='depense'||t==='avoir'){
      add('benef',select('Pour qui',[['F','Nous deux'],['P1',n.P1],['P2',n.P2]],d.benef||(holder==='C'?'F':holder)));
      add('part',field(`Part de ${n.P1} en % (vide : selon les revenus)`,'text'));extra.part.input.value=d.partP1!=null?String(Math.round(d.partP1*100)):'';
      add('fixe',check('Charge fixe',d.fixe));add('exceptionnel',check('Dépense exceptionnelle',d.exceptionnel));
    }
    if(t==='revenu'){
      add('de',select('Revenu de',[['P1',n.P1],['P2',n.P2],['C','Le foyer']],d.de||holder));
      add('hors',check('Ne pas compter dans la répartition',d.horsRepartition));
    }
    const save=action('Enregistrer',out,async()=>{
      const op={kind:'op',type:type.input.value,montant:parseAmount(amount.input.value,{signed:t==='ajustement'}),date:validDate(date.input.value),compte:account.input.value,libelle:note.input.value.trim().slice(0,100)};
      if(t==='transfert'){op.vers=extra.vers.input.value;op.motif=motifFor(accounts.find(a=>a.id===op.compte),accounts.find(a=>a.id===op.vers),extra.cadeau.input.checked)}
      if(extra.categorie)op.categorie=extra.categorie.input.value;
      if(extra.benef){
        Object.assign(op,{benef:extra.benef.input.value,fixe:extra.fixe.input.checked,exceptionnel:extra.exceptionnel.input.checked});
        const p=extra.part.input.value.trim();
        if(p&&op.benef==='F'){if(!/^\d{1,3}$/.test(p)||+p>100)throw Error('La part doit être un nombre entre 0 et 100.');op.partP1=+p/100}
      }
      if(extra.de)Object.assign(op,{de:extra.de.input.value,horsRepartition:extra.hors.input.checked});
      const id=d.id||crypto.randomUUID();
      if(isDuplicate({...op,id},ops)&&!confirm('Une opération identique existe déjà (même montant, date et compte). Enregistrer quand même ?'))return 'Non enregistré.';
      await store.save(id,op);
      month=op.date.slice(0,7);draft=null;undo=null;draw();
    });
    box.append(card(d.id?'Modifier':'Nouvelle opération',type.node,amount.node,date.node,account.node,...parts,note.node,save,button('Fermer',()=>{draft=null;draw()}),
      ...(d.id?[button('Supprimer',async()=>{if(!confirm('Supprimer cette opération ?'))return;const old=store.get(d.id);await store.save(d.id,{...old,supprime:true});undo=old;draft=null;draw()})]:[]),out));
  }
  function comptes(accounts,ops,n){
    const today=iso(new Date()),past=ops.filter(o=>o.date<=today),out=status();
    for(const a of accounts.filter(a=>!a.archive)){
      const used=ops.some(o=>o.compte===a.id||o.vers===a.id);
      box.append(card(a.nom,el('p',{className:'big',textContent:euro(balanceOf(a,past,'9999-12'))}),
        el('p',{textContent:`${n[a.titulaire]} · départ : ${euro(a.initial)}`}),
        button('Historique',()=>{tab='ops';filter=a.id;draw()}),button('Modifier',()=>{draft=a;draw()}),
        button(used?'Archiver':'Supprimer',async()=>{if(!confirm(used?'Archiver ce compte ? Son historique reste.':'Supprimer ce compte ?'))return;await store.save(a.id,{...a,[used?'archive':'supprime']:true});draw()})));
    }
    const a=draft||{},name=field('Nom du compte','text'),initial=field('Solde de départ (avant la première opération saisie)','text');
    const who=select('Titulaire',Object.entries(n),a.titulaire),nature=select('Nature',NATURES,a.nature);
    name.input.value=a.nom||'';initial.input.value=a.id?text(a.initial):'';
    if(a.id&&ops.some(o=>o.compte===a.id||o.vers===a.id))who.input.disabled=nature.input.disabled=true;
    box.append(card(a.id?'Modifier le compte':'Nouveau compte',name.node,who.node,nature.node,initial.node,action('Enregistrer le compte',out,async()=>{
      const nom=name.input.value.trim().slice(0,40);
      if(!nom)throw Error('Donnez un nom au compte.');
      if(accounts.some(x=>x.id!==a.id&&!x.archive&&x.nom.toLowerCase()===nom.toLowerCase()))throw Error('Un compte porte déjà ce nom.');
      await store.save(a.id||crypto.randomUUID(),{kind:'compte',nom,titulaire:who.input.value,nature:nature.input.value,initial:parseAmount(initial.input.value||'0',{signed:true})});
      draft=null;draw();
    }),out));
  }
  function categories(){
    for(const [key,title] of [['depense','Catégories de dépenses'],['revenu','Catégories de revenus']]){
      const out=status(),input=field('Nouvelle catégorie','text'),all=cats();
      const put=list=>store.save('categories',{kind:'categories',...{depense:all.depense,revenu:all.revenu},[key]:list});
      box.append(card(title,...all[key].map(c=>button(c+' ✕',async()=>{if(all[key].length>1&&confirm(`Retirer « ${c} » des choix ? Les opérations passées la gardent.`)){await put(all[key].filter(x=>x!==c));draw()}})),
        input.node,action('Ajouter',out,async()=>{const v=input.input.value.trim().slice(0,30);if(!v||all[key].some(x=>x.toLowerCase()===v.toLowerCase()))throw Error('Nom vide ou déjà utilisé.');await put([...all[key],v]);draw()}),out));
    }
  }
  draw();
  return box;
}
