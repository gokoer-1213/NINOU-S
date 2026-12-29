import {el,card,button} from '../ui/components.js';
import {chart} from '../ui/charts.js';
import {euro,sum} from '../domain/money.js';
import {iso,addMonths,period,monthName,day} from '../domain/dates.js';
import {balanceOf,indicators} from '../domain/accounts.js';
import {partnerBalance} from '../domain/balance.js';
import {ratios} from '../domain/closure.js';
import {pending} from '../domain/recurrence.js';
import {demoData} from '../demo/demo-data.js';
let demo=null,kind='mois',month=iso(new Date()).slice(0,7);
export const resetDashboard=()=>{demo=null};
export function dashboard(store){
  const box=el('div');
  const draw=()=>{
    box.replaceChildren();
    const names=store.get('reglages')||{},n1=names.prenom1||'Partenaire 1',n2=names.prenom2||'Partenaire 2';
    const accounts0=store.all('compte');
    const data=accounts0.length?{accounts:accounts0,ops:store.all('op'),budgets:store.get('budgets')?.montants||{},goals:store.all('projet').map(p=>[p.nom,p.affecte/100,p.objectif/100]),closures:store.all('cloture'),upcoming:pending(store.all('recurrence'),iso(new Date(Date.now()+30*864e5)),id=>store.get(id)).map(d=>[d.date,`${d.rec.libelle} : ${euro(d.rec.montant)}`]).concat(store.all('soin').filter(s=>!s.fait).map(s=>[s.date,s.objet]),store.all('sortie').filter(s=>s.date>=iso(new Date())).map(s=>[s.date,s.nom])).sort((a,b)=>a[0].localeCompare(b[0])).slice(0,8)}:demo;
    if(!data){
      box.append(card('Aucune donnée pour l’instant',el('p',{textContent:'Créez vos comptes dans Finances, ou explorez d’abord avec des chiffres inventés.'}),
        button('Voir la démonstration',()=>{demo=demoData();draw()})));
      return;
    }
    const {accounts,ops,budgets,goals,upcoming}=data,months=period(month,kind),end=months.at(-1);
    const shown=kind==='mois'?[-5,-4,-3,-2,-1,0].map(i=>addMonths(month,i)):months;
    const k=indicators(accounts,ops,months),series=shown.map(m=>indicators(accounts,ops,[m])),labels=shown.map(m=>monthName(m));
    const total=(m,filter)=>sum(accounts.filter(filter),a=>balanceOf(a,ops,m));
    const owed=partnerBalance(accounts,ops,end,ratios(accounts,ops,data.closures||[]));
    const tile=(label,value)=>el('div',{className:'tile'},el('small',{textContent:label}),el('strong',{textContent:value}));
    const bar=(label,value,max,text)=>el('label',{className:'gauge'},el('span',{textContent:label+' : '+text}),el('progress',{max:max||1,value:Math.max(0,value)}));
    const list=rows=>el('ul',{},...rows.map(t=>el('li',{textContent:t})));
    const food=(budgets.Courses||0)*months.length,left=food-(k.categories.Courses||0);
    const cats=Object.entries(k.categories).sort((a,b)=>b[1]-a[1]);
    const title=kind==='annee'?month.slice(0,4):kind==='trimestre'?`T${Math.ceil(+month.slice(5)/3)} ${month.slice(0,4)}`:monthName(month,{month:'long',year:'numeric'});
    const move=n=>{month=addMonths(month,n*months.length);draw()};
    box.append(
      ...(accounts0.length?[]:[el('div',{className:'demo'},'Démonstration : données fictives ',button('Effacer',()=>{demo=null;draw()}))]),
      el('div',{},...[['mois','Mois'],['trimestre','Trimestre'],['annee','Année']].map(([id,l])=>{const b=button(l,()=>{kind=id;draw()});b.ariaPressed=String(kind===id);return b})),
      el('div',{className:'pager'},button('‹',()=>move(-1)),el('h2',{textContent:title}),button('›',()=>move(1))),
      el('div',{className:'hero'},el('small',{textContent:'Reste à vivre (revenus moins charges fixes)'}),el('p',{className:'big',textContent:euro(k.resteAVivre)})),
      el('div',{className:'tiles'},tile('Revenus',euro(k.revenus)),tile('Dépenses',euro(k.depenses)),tile('Charges fixes',euro(k.fixes)),tile('Variables',euro(k.variables)),
        tile('Capacité d’épargne',euro(k.capacite)),tile('Épargne réalisée',euro(k.epargne)+(k.taux===null?'':` (${Math.round(k.taux*100)} %)`)),
        tile('Compte commun',euro(total(end,a=>a.titulaire==='C'&&a.nature==='courant'))),tile('Balance à fin de période',owed===0?'Équilibre':`${owed>0?n2:n1} doit ${euro(Math.abs(owed))} à ${owed>0?n1:n2}`)),
      ...(food?[card('Budget alimentaire',bar('Restant',left,food,euro(left)))]:[]),
      card('Revenus et dépenses',chart('bars',labels,[['Revenus',series.map(s=>s.revenus)],['Dépenses',series.map(s=>s.depenses)]])),
      card('Répartition des dépenses',...cats.map(([c,v])=>bar(c,v,k.depenses,euro(v)))),
      card('Solde total des comptes',chart('line',labels,[['Solde',shown.map(m=>total(m,()=>true))]])),
      card('Épargne',chart('line',labels,[['Épargne',shown.map(m=>total(m,a=>a.nature==='epargne'))]])),
      ...(Object.keys(budgets).length?[card('Budget prévu et réel',...Object.entries(budgets).map(([c,b])=>bar(c,k.categories[c]||0,b*months.length,`${euro(k.categories[c]||0)} sur ${euro(b*months.length)}`))),
      ]:[]),
      ...(goals.length?[card('Objectifs',...goals.map(([g,has,aim])=>bar(g,has,aim,`${euro(has*100)} sur ${euro(aim*100)}`)))]:[]),
      card('Dernières dépenses',list(ops.filter(o=>o.type==='depense'&&months.includes(o.date.slice(0,7))).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5).map(o=>`${day(o.date)} · ${o.libelle} · ${euro(o.montant)}`))),
      ...(upcoming.length?[card('Échéances, événements et sorties à venir',list(upcoming.map(([d,t])=>`${day(d)} · ${t}`)))]:[]));
  };
  draw();
  return box;
}
