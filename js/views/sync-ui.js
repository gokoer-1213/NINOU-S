import {el,card,field,action,status} from '../ui/components.js';
import {euro} from '../domain/money.js';
const describe=r=>[r.supprime?'SUPPRIMÉ':'',r.libelle||r.nom||r.objet||r.mois||r.texte||r.kind,r.date,r.montant!=null?euro(r.montant):'',r.affecte!=null?euro(r.affecte):'',r.statut,r.modifieLe?'modifié le '+new Date(r.modifieLe).toLocaleString('fr-FR'):''].filter(Boolean).join(' · ');
export function syncCard(sync,rerender){
  const box=el('div'),out=status();
  const draw=async()=>{
    const c=await sync.config();
    if(c){
      box.replaceChildren(el('p',{textContent:`Dépôt ${c.repo}. ${sync.status()}`}),
        ...sync.conflicts().map(x=>el('div',{className:'demo'},el('p',{textContent:'Cet appareil : '+describe(x.local)}),el('p',{textContent:'Autre appareil : '+describe(x.remote)}),
          action('Garder celle-ci',out,async()=>{await sync.settle(x,true);await draw()}),action('Garder l’autre',out,async()=>{await sync.settle(x,false);await draw()}))),
        action('Synchroniser maintenant',out,async()=>{await sync.cycle();await draw()}),
        action('Désactiver',out,async()=>{await sync.disable();await draw()}));
      return;
    }
    const repo=field('Dépôt privé (compte/ourlife-data)','text'),token=field('Clé d’accès GitHub');
    box.replaceChildren(el('p',{textContent:'En activant, une copie chiffrée de vos données (photos comprises) est envoyée à GitHub après chaque changement.'}),repo.node,token.node,
      action('Activer sur cet appareil',out,async()=>{await sync.enable(repo.input.value.trim(),token.input.value.trim());rerender();return ''}));
  };
  draw();
  return card('Synchronisation et sauvegarde automatiques',box,out);
}
