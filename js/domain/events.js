import {dueDates} from './recurrence.js';
import {euro} from './money.js';
export const debits=(recs,month)=>recs.filter(r=>r.type==='depense').flatMap(r=>dueDates(r,month+'-31').filter(d=>d.startsWith(month)).map(date=>({date,label:`${r.libelle} : ${euro(r.montant)}`,montant:r.montant})));
export const agenda=(store,month)=>[...debits(store.all('recurrence'),month),
  ...store.all('soin').filter(s=>s.date.startsWith(month)).map(s=>({date:s.date,label:'🐈 '+s.objet})),
  ...store.all('sortie').filter(s=>s.date?.startsWith(month)).map(s=>({date:s.date,label:'🧳 '+s.nom}))];
