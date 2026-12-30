import {addMonths} from './dates.js';
// Dates d'échéance jusqu'à « until ». Le 31 devient le dernier jour des mois courts.
export function dueDates(rec,until){
  const out=[],day=+rec.debut.slice(8);
  for(let m=rec.debut.slice(0,7);m<=until.slice(0,7)&&out.length<600;m=addMonths(m,rec.frequence)){
    const [y,mm]=m.split('-').map(Number),d=`${m}-${String(Math.min(day,new Date(y,mm,0).getDate())).padStart(2,'0')}`;
    if(d<=until&&(!rec.fin||d<=rec.fin))out.push(d);
  }
  return out;
}
export const opId=(rec,date)=>`rec:${rec.id}:${date.slice(0,7)}`;
// « exists » voit aussi les opérations supprimées : elles ne sont pas reproposées
export const pending=(recs,until,exists)=>recs.flatMap(rec=>dueDates(rec,until).filter(d=>!exists(opId(rec,d))).map(date=>({rec,date,id:opId(rec,date)}))).sort((a,b)=>a.date.localeCompare(b.date));
export function toOp({rec,date}){
  const {id,kind,debut,fin,frequence,rev,ancetres,modifieLe,supprime,...op}=rec;
  return {...op,kind:'op',date,origine:id};
}
