import {el,card,button} from '../ui/components.js';
import {editor} from '../ui/crud.js';
import {euro} from '../domain/money.js';
import {iso,day,addMonths,monthName} from '../domain/dates.js';
const TYPES=['Sortie','Restaurant','Activité','Voyage','Destination souhaitée'].map(t=>[t,t]);
const FIELDS=[['nom','Nom ou destination','text'],['type','Type','select',TYPES],['date','Date (vide : simple idée)','date'],['fin','Date de fin','date'],['budget','Budget estimé (€)','money'],['reel','Budget réel (€)','money'],['reservation','Réservation (référence, horaires)','text'],['lien','Lien utile (https://…)','text'],['notes','Notes','area']];
export function outings(store){
  const box=el('div');
  let edit=null,mode='liste',month=iso(new Date()).slice(0,7);
  const item=s=>card(s.nom,el('p',{textContent:[s.type,s.date?day(s.date)+(s.fin?' → '+day(s.fin):''):'idée',s.budget?'estimé '+euro(s.budget):'',s.reel?'réel '+euro(s.reel):'',s.reservation].filter(Boolean).join(' · ')}),
    ...(s.notes?[el('p',{textContent:s.notes})]:[]),...(/^https:\/\//.test(s.lien||'')?[el('a',{className:'button',href:s.lien,target:'_blank',rel:'noopener noreferrer',textContent:'Ouvrir le lien'})]:[]),button('Modifier',()=>{edit=s;draw()}));
  const draw=()=>{
    box.replaceChildren();
    if(edit)return box.append(editor(store,'sortie',FIELDS,edit,()=>{edit=null;draw()}));
    const all=store.all('sortie'),today=iso(new Date());
    box.append(button('+ Ajouter',()=>{edit={};draw()}),button(mode==='liste'?'Vue calendrier':'Vue liste',()=>{mode=mode==='liste'?'cal':'liste';draw()}));
    if(mode==='cal'){
      const [y,m]=month.split('-').map(Number),offset=(new Date(y,m-1,1).getDay()+6)%7,n=new Date(y,m,0).getDate();
      const on=d=>all.filter(s=>s.date&&s.date<=d&&d<=(s.fin||s.date));
      const cells=[...['L','M','M','J','V','S','D'].map(x=>el('b',{textContent:x})),...Array.from({length:offset},()=>el('span')),
        ...Array.from({length:n},(_,i)=>{const d=`${month}-${String(i+1).padStart(2,'0')}`;return el('span',{className:on(d).length?'busy':'',textContent:i+1,title:on(d).map(s=>s.nom).join(', ')})})];
      box.append(el('div',{className:'pager'},button('‹',()=>{month=addMonths(month,-1);draw()}),el('h2',{textContent:monthName(month,{month:'long',year:'numeric'})}),button('›',()=>{month=addMonths(month,1);draw()})),
        el('div',{className:'calendar'},...cells),...all.filter(s=>s.date&&s.date.slice(0,7)<=month&&(s.fin||s.date).slice(0,7)>=month).map(item));
      return;
    }
    for(const [title,list] of [['À venir',all.filter(s=>s.date&&(s.fin||s.date)>=today).sort((a,b)=>a.date.localeCompare(b.date))],['Idées et envies',all.filter(s=>!s.date)],['Historique',all.filter(s=>s.date&&(s.fin||s.date)<today).sort((a,b)=>b.date.localeCompare(a.date))]])
      box.append(el('h2',{textContent:title}),...(list.length?list.map(item):[el('p',{textContent:'Rien pour l’instant.'})]));
  };
  draw();
  return box;
}
