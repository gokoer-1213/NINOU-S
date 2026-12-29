import {el,card,button,field,select,action,status} from '../ui/components.js';
import {euro} from '../domain/money.js';
import {iso,day} from '../domain/dates.js';
import {balanceOf} from '../domain/accounts.js';
import {parseAmount,validDate} from '../domain/validation.js';
import {progress,monthlyNeeded} from '../domain/goals.js';
const PRIO=[[1,'Priorité haute'],[2,'Priorité moyenne'],[3,'Priorité basse']],STATUS=['En préparation','En cours','En pause','Terminé'];
export function projects(store){
  const box=el('div');
  let edit=null;
  const draw=()=>{
    const names=store.get('reglages')||{},who=[['F','Commun'],['P1',names.prenom1||'Partenaire 1'],['P2',names.prenom2||'Partenaire 2']];
    const list=store.all('projet').sort((a,b)=>a.priorite-b.priorite),today=iso(new Date());
    box.replaceChildren();
    if(edit){
      const d=edit,out=status(),money=v=>v?String(v/100).replace('.',','):'';
      const f={nom:field('Nom du projet','text'),description:field('Description','text'),prevu:field('Budget prévisionnel (€)','text'),objectif:field('Objectif à économiser (€)','text'),affecte:field('Déjà économisé (€)','text'),echeance:field('Date cible','date')};
      f.nom.input.value=d.nom||'';f.description.input.value=d.description||'';f.prevu.input.value=money(d.prevu);f.objectif.input.value=money(d.objectif);f.affecte.input.value=money(d.affecte);f.echeance.input.value=d.echeance||'';
      const prio=select('Priorité',PRIO,d.priorite||2),state=select('Statut',STATUS.map(s=>[s,s]),d.statut),owner=select('Pour',who,d.qui);
      box.append(card(d.id?'Modifier le projet':'Nouveau projet',...Object.values(f).map(x=>x.node),prio.node,state.node,owner.node,action('Enregistrer le projet',out,async()=>{
        const nom=f.nom.input.value.trim().slice(0,60);if(!nom)throw Error('Donnez un nom.');
        const amount=k=>f[k].input.value.trim()?parseAmount(f[k].input.value):0;
        const objectif=amount('objectif');if(!objectif)throw Error('Indiquez un objectif.');
        await store.save(d.id||crypto.randomUUID(),{kind:'projet',nom,description:f.description.input.value.trim().slice(0,200),prevu:amount('prevu'),objectif,affecte:amount('affecte'),echeance:f.echeance.input.value?validDate(f.echeance.input.value):'',priorite:+prio.input.value,statut:state.input.value,qui:owner.input.value,mouvements:d.mouvements||[]});
        edit=null;draw();
      }),button('Fermer',()=>{edit=null;draw()}),...(d.id?[button('Supprimer',async()=>{if(!confirm('Supprimer ce projet ?'))return;await store.save(d.id,{...store.get(d.id),supprime:true});edit=null;draw()})]:[]),out));
      return;
    }
    const accounts=store.all('compte'),ops=store.all('op').filter(o=>o.date<=today);
    const saved=accounts.filter(a=>a.nature==='epargne').reduce((t,a)=>t+balanceOf(a,ops,'9999-12'),0),used=list.reduce((t,p)=>t+p.affecte,0);
    box.append(button('+ Nouveau projet',()=>{edit={};draw()}),el('p',{textContent:`Affecté aux projets : ${euro(used)} · sur les livrets : ${euro(saved)}${used>saved?' ⚠️ les projets dépassent l’épargne enregistrée.':''}`}));
    for(const p of list){
      const need=monthlyNeeded(p,today),out=status(),sum=field('Montant à ajouter (négatif pour retirer)','text');
      box.append(card(p.nom,el('p',{textContent:`${who.find(w=>w[0]===p.qui)?.[1]} · ${p.statut} · ${PRIO[p.priorite-1][1].toLowerCase()}${p.echeance?' · pour le '+day(p.echeance):''}`}),...(p.description?[el('p',{textContent:p.description})]:[]),
        el('progress',{max:1,value:progress(p)}),el('p',{textContent:`${euro(p.affecte)} sur ${euro(p.objectif)} (${Math.round(progress(p)*100)} %)${p.prevu?' · budget '+euro(p.prevu):''}${need?` · ${euro(need)} par mois nécessaires`:''}`}),
        sum.node,action('Affecter',out,async()=>{
          const montant=parseAmount(sum.input.value,{signed:true}),affecte=p.affecte+montant;
          if(!montant||affecte<0)throw Error('Montant impossible.');
          await store.save(p.id,{...p,affecte,mouvements:[...(p.mouvements||[]),{date:today,montant}].slice(-100)});draw();
        }),button('Modifier',()=>{edit=p;draw()}),
        ...(p.mouvements?.length?[el('details',{},el('summary',{textContent:'Versements'}),...p.mouvements.slice(-8).reverse().map(m=>el('p',{textContent:`${day(m.date)} : ${euro(m.montant)}`})))]:[]),out));
    }
  };
  draw();
  return box;
}
