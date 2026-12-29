import {el,card,field,select,action,status} from '../ui/components.js';
import {calendar} from '../ui/calendar.js';
import {euro,sum} from '../domain/money.js';
import {day} from '../domain/dates.js';
import {debits} from '../domain/events.js';
import {parseAmount} from '../domain/validation.js';
export function schedule(store,state,redraw){
  const accounts=store.all('compte').filter(a=>!a.archive),total=sum(debits(store.all('recurrence'),state.month),d=>d.montant);
  const out=[card(`Prélèvements du mois : ${euro(total)}`,calendar(state,m=>debits(store.all('recurrence'),m),redraw))];
  if(state.day){
    const name=field('Nom du prélèvement','text'),amount=field('Montant (€)','text'),account=select('Compte',accounts.map(a=>[a.id,a.nom])),msg=status();
    amount.input.inputMode='decimal';
    out.push(card(`Ajouter un prélèvement mensuel le ${+state.day.slice(8)}`,el('p',{textContent:'Première échéance : '+day(state.day)}),name.node,amount.node,account.node,
      action('Ajouter',msg,async()=>{
        const libelle=name.input.value.trim().slice(0,60);
        if(!libelle)throw Error('Donnez un nom.');
        if(!account.input.value)throw Error('Créez d’abord un compte.');
        await store.save(crypto.randomUUID(),{kind:'recurrence',type:'depense',libelle,montant:parseAmount(amount.input.value),debut:state.day,frequence:1,compte:account.input.value,categorie:'Abonnements',benef:'F',fixe:true});
        redraw();
      }),msg));
  }else out.push(el('p',{textContent:'Touchez un jour pour ajouter un prélèvement. Modification et suppression : onglet Récurrences.'}));
  return out;
}
