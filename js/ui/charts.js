import {el} from './components.js';
import {euro} from '../domain/money.js';
const svg=(tag,attrs,text)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const k in attrs)n.setAttribute(k,attrs[k]);if(text)n.textContent=text;return n};
// series : [[nom, valeurs]] ; type : 'bars' ou 'line'
export function chart(type,labels,series){
  const all=series.flatMap(s=>s[1]),min=Math.min(0,...all),max=Math.max(1,...all),span=max-min;
  const W=320,H=150,step=W/labels.length,y=v=>10+(max-v)/span*(H-30);
  const root=svg('svg',{viewBox:`0 0 ${W} ${H}`,class:'chart',role:'img','aria-label':series.map(s=>s[0]).join(' et ')});
  root.append(svg('line',{x1:0,x2:W,y1:y(0),y2:y(0),class:'axis'}));
  series.forEach(([,values],k)=>{
    if(type==='line')root.append(svg('polyline',{class:'line',points:values.map((v,i)=>`${step*(i+.5)},${y(v)}`).join(' ')}));
    values.forEach((v,i)=>{
      const w=step*.7/series.length;
      const mark=type==='line'?svg('circle',{cx:step*(i+.5),cy:y(v),r:3,class:'s0'}):svg('rect',{x:step*(i+.15)+w*k,y:Math.min(y(v),y(0)),width:w,height:Math.abs(y(v)-y(0)),class:'s'+k});
      mark.append(svg('title',{},labels[i]+' : '+euro(v)));root.append(mark);
    });
  });
  labels.forEach((l,i)=>root.append(svg('text',{x:step*(i+.5),y:H-4,'text-anchor':'middle'},labels.length>6?l.slice(0,3):l)));
  const rows=labels.map((l,i)=>el('tr',{},el('th',{textContent:l}),...series.map(s=>el('td',{textContent:euro(s[1][i])}))));
  return el('div',{},root,
    el('p',{className:'legend'},...series.map((s,k)=>el('span',{className:'k'+k,textContent:s[0]}))),
    el('details',{},el('summary',{textContent:'Voir les chiffres'}),el('div',{className:'scroll'},el('table',{},...rows))));
}
