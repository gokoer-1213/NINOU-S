import {addMonths} from './dates.js';
import {ratio,ratioFor} from './balance.js';
export function incomes(accounts,ops,month){
  const holder=new Map(accounts.map(a=>[a.id,a.titulaire])),months=[addMonths(month,-2),addMonths(month,-1),month];
  const of=p=>ops.reduce((t,o)=>t+(o.type==='revenu'&&!o.horsRepartition&&months.includes(o.date.slice(0,7))&&(o.de||holder.get(o.compte))===p?o.montant:0),0);
  return {P1:of('P1'),P2:of('P2')};
}
// Mois clos : ratio figé. Sinon : ratio de la dernière clôture précédente, à défaut calcul en direct.
export function ratios(accounts,ops,closures){
  const sorted=[...closures].sort((a,b)=>a.mois.localeCompare(b.mois));
  return m=>{const c=sorted.filter(x=>x.mois<=m).at(-1);return c?c.r:ratioFor(accounts,ops,m)};
}
export function closingError(month,ops,closures,current){
  const closed=new Set(closures.map(c=>c.mois));
  if(month>current)return 'Ce mois n’est pas commencé.';
  if(closed.has(month))return 'Ce mois est déjà clôturé.';
  if([...closed].some(m=>m>month))return 'Un mois plus récent est déjà clôturé.';
  const earlier=ops.map(o=>o.date.slice(0,7)).filter(m=>m<month&&!closed.has(m)).sort()[0];
  return earlier?`Clôturez d’abord ${earlier.slice(5)}/${earlier.slice(0,4)}.`:null;
}
export function close(accounts,ops,month,previous){
  const revenus=incomes(accounts,ops,month);
  return {kind:'cloture',mois:month,revenus,r:ratio(revenus.P1,revenus.P2),date:new Date().toISOString(),historique:previous||[]};
}
