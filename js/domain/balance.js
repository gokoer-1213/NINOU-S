import {sum,roundC} from './money.js';
import {addMonths} from './dates.js';
export function ratio(r1,r2){return r1+r2>0?r1/(r1+r2):0.5}
export function share(total,r){const p1=roundC(total*r);return [p1,total-p1]}
// Moyenne des revenus sur M-2, M-1 et M
export function ratioFor(accounts,ops,month){
  const months=[addMonths(month,-2),addMonths(month,-1),month],holder=new Map(accounts.map(a=>[a.id,a.titulaire]));
  const income=p=>sum(ops,o=>o.type==='revenu'&&!o.horsRepartition&&months.includes(o.date.slice(0,7))&&(o.de||holder.get(o.compte))===p?o.montant:0);
  return ratio(income('P1'),income('P2'));
}
// Positif : P2 doit à P1
export const partnerBalance=(...args)=>balanceDetail(...args).total;
export function balanceDetail(accounts,ops,until,ratioOf){
  const holder=new Map(accounts.map(a=>[a.id,a.titulaire])),months={};
  let direct=0,adjust=0;
  for(const o of ops){
    const m=o.date.slice(0,7);
    if(m>until)continue;
    const A=months[m]||(months[m]={P1:0,P2:0,C:0}),H=holder.get(o.compte),x=o.montant;
    if(o.type==='depense'||o.type==='avoir'){
      const s=o.type==='avoir'?-x:x;
      if(o.benef==='F'){
        A[H]+=s;
        if(o.partP1!=null){const r=ratioOf(m);adjust+=roundC(r*s)-roundC(o.partP1*s)}
      }else if(H==='C')A[o.benef]-=s;
      else if(H!==o.benef)direct+=H==='P1'?s:-s;
    }else if(o.type==='revenu'){
      const de=o.de||H;
      if(H==='C'){if(de!=='C')A[de]+=x}
      else if(de==='C')A[H]-=x;
      else if(de!==H)direct+=H==='P1'?-x:x;
    }else if(o.type==='transfert'&&o.motif!=='cadeau'){
      const V=holder.get(o.vers);
      if(H!==V){A[H]+=x;A[V]-=x}
    }
  }
  // A.C est ignoré : seuls les apports des deux partenaires comptent
  const rows=Object.entries(months).sort().map(([mois,A])=>{const r=ratioOf(mois);return {mois,P1:A.P1,P2:A.P2,r,ecart:A.P1-roundC(r*(A.P1+A.P2))}});
  return {rows,adjust,direct,total:sum(rows,x=>x.ecart)+adjust+direct};
}
