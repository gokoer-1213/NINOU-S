import {sum} from './money.js';
// Montants en centimes, toujours positifs sauf « ajustement »
export function balanceOf(account,ops,until){
  return account.initial+sum(ops,o=>{
    if(o.date.slice(0,7)>until)return 0;
    if(o.type==='transfert')return (o.vers===account.id?o.montant:0)-(o.compte===account.id?o.montant:0);
    if(o.compte!==account.id)return 0;
    return o.type==='depense'?-o.montant:o.montant;
  });
}
export function indicators(accounts,ops,months){
  const byId=new Map(accounts.map(a=>[a.id,a])),list=ops.filter(o=>months.includes(o.date.slice(0,7)));
  const spent=o=>o.type==='depense'?o.montant:o.type==='avoir'?-o.montant:0;
  const saving=id=>byId.get(id)?.nature==='epargne';
  const revenus=sum(list,o=>o.type==='revenu'?o.montant:0),depenses=sum(list,spent);
  const fixes=sum(list,o=>o.fixe?spent(o):0),exceptionnelles=sum(list,o=>!o.fixe&&o.exceptionnel?spent(o):0);
  const epargne=sum(list,o=>o.type!=='transfert'?0:(saving(o.vers)?o.montant:0)-(saving(o.compte)?o.montant:0));
  const categories={};
  for(const o of list)if(spent(o))categories[o.categorie]=(categories[o.categorie]||0)+spent(o);
  return {revenus,depenses,fixes,exceptionnelles,variables:depenses-fixes-exceptionnelles,resteAVivre:revenus-fixes,capacite:revenus-depenses,
    epargne,taux:revenus>0?epargne/revenus:null,categories};
}
