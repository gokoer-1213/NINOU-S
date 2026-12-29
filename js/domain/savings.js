import {addMonths} from './dates.js';
import {indicators} from './accounts.js';
import {roundC} from './money.js';
// Moyenne des mois complets (3 au plus) depuis la première opération
export function averageSaving(accounts,ops,current){
  const first=ops.map(o=>o.date.slice(0,7)).sort()[0];
  const months=[-3,-2,-1].map(i=>addMonths(current,i)).filter(m=>first&&m>=first);
  return months.length?roundC(indicators(accounts,ops,months).epargne/months.length):null;
}
export const monthsToReach=(now,target,perMonth)=>target<=now?0:perMonth>0?Math.ceil((target-now)/perMonth):null;
