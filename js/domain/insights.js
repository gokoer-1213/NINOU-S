import {addMonths} from './dates.js';
import {indicators} from './accounts.js';
import {euro,roundC} from './money.js';
// Chaque conseil donne sa règle de calcul
export function insights({accounts,ops,budgets,recurrences,current}){
  const now=indicators(accounts,ops,[current]),past=[-3,-2,-1].map(i=>indicators(accounts,ops,[addMonths(current,i)])).filter(k=>k.depenses>0),out=[];
  const add=(titre,pourquoi)=>out.push({titre,pourquoi});
  for(const [c,b] of Object.entries(budgets)){
    const v=now.categories[c]||0;
    if(v>b)add(`Budget « ${c} » dépassé de ${euro(v-b)}`,`${euro(v)} dépensés pour ${euro(b)} prévus.`);
    else if(v>=b*0.8)add(`Budget « ${c} » bientôt atteint`,`${euro(v)} sur ${euro(b)} (80 % ou plus).`);
  }
  if(past.length)for(const [c,v] of Object.entries(now.categories)){
    const avg=roundC(past.reduce((t,k)=>t+(k.categories[c]||0),0)/past.length);
    if(v>avg*1.25&&v-avg>2000)add(`« ${c} » en hausse`,`${euro(v)} ce mois-ci contre ${euro(avg)} en moyenne sur ${past.length} mois.`);
  }
  if(now.revenus&&now.capacite<0)add('Les dépenses dépassent les revenus',`Écart : ${euro(-now.capacite)} ce mois-ci.`);
  else if(now.revenus&&now.capacite-now.epargne>10000)add(`Vous pourriez épargner jusqu’à ${euro(now.capacite-now.epargne)} de plus`,'Revenus moins dépenses moins épargne déjà versée. Gardez une marge pour les échéances à venir.');
  const subs=recurrences.filter(r=>r.type==='depense'&&/abonnement|internet/i.test(r.categorie));
  const yearly=subs.reduce((t,r)=>t+r.montant*12/r.frequence,0);
  if(yearly)add(`Abonnements : ${euro(yearly)} par an`,`${subs.map(r=>r.libelle).join(', ')}. Vérifiez qu’ils servent encore.`);
  return out;
}
