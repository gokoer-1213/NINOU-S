import {el,button} from './components.js';
import {day,addMonths,monthName} from '../domain/dates.js';
// events(mois) -> [{date,label}] ; onDay(date) facultatif
export function calendar(state,events,redraw,onDay){
  const [y,m]=state.month.split('-').map(Number),offset=(new Date(y,m-1,1).getDay()+6)%7,list=events(state.month);
  const move=n=>{state.month=addMonths(state.month,n);state.day=null;redraw()};
  const cells=Array.from({length:new Date(y,m,0).getDate()},(_,i)=>{
    const date=`${state.month}-${String(i+1).padStart(2,'0')}`,n=list.filter(e=>e.date===date).length;
    const b=el('button',{type:'button',textContent:i+1,className:(n?'busy':'')+(state.day===date?' picked':''),ariaLabel:`${day(date)}${n?', '+n+' événement(s)':''}`,onclick:()=>{state.day=date;redraw();onDay?.(date)}});
    return b;
  });
  const shown=list.filter(e=>!state.day||e.date===state.day).sort((a,b)=>a.date.localeCompare(b.date));
  return el('div',{},
    el('div',{className:'pager'},button('‹',()=>move(-1)),el('h2',{textContent:monthName(state.month,{month:'long',year:'numeric'})}),button('›',()=>move(1))),
    el('div',{className:'calendar'},...['L','M','M','J','V','S','D'].map(x=>el('b',{textContent:x})),...Array.from({length:offset},()=>el('span')),...cells),
    ...(shown.length?shown.map(e=>el('p',{textContent:`${day(e.date)} · ${e.label}`})):[el('p',{textContent:state.day?'Rien ce jour-là.':'Rien ce mois-ci.'})]));
}
