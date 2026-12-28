import {el,card,button,action,status} from '../ui/components.js';
import {euro,sum} from '../domain/money.js';
import {iso,day,addMonths,monthName} from '../domain/dates.js';
import {balanceDetail,share} from '../domain/balance.js';
import {ratios,close,closingError} from '../domain/closure.js';
export function balanceView(store,n,month,setMonth,redraw){
  const accounts=store.all('compte'),ops=store.all('op'),closures=store.all('cloture'),ratioOf=ratios(accounts,ops,closures);
  const d=balanceDetail(accounts,ops,month,ratioOf),r=ratioOf(month),closed=closures.find(c=>c.mois===month),pct=x=>`${n.P1} ${Math.round(x*100)} % / ${n.P2} ${100-Math.round(x*100)} %`;
  const who=t=>t===0?'Équilibre':`${t>0?n.P2:n.P1} doit ${euro(Math.abs(t))} à ${t>0?n.P1:n.P2}`;
  const common=ops.filter(o=>o.date.startsWith(month)&&(o.type==='depense'||o.type==='avoir')&&o.benef==='F');
  const value=o=>o.type==='avoir'?-o.montant:o.montant,total=sum(common,value),[s1,s2]=share(total,r);
  const p=text=>el('p',{textContent:text}),name=id=>accounts.find(a=>a.id===id)?.nom||'?';
  const row=d.rows.find(x=>x.mois===month)||{P1:0,P2:0,ecart:0};
  const table=rows=>el('div',{className:'scroll'},el('table',{},...rows.map(cells=>el('tr',{},...cells.map(c=>el('td',{textContent:c}))))));
  const out=status();
  const actions=closed?[p(`Clôturé le ${day(closed.date.slice(0,10))}. Ratio figé.`),
      ...(closures.every(c=>c.mois<=month)?[action('Réouvrir ce mois',out,async()=>{
        const motif=prompt('Pourquoi réouvrir ce mois ?')?.trim();
        if(!motif)return 'Réouverture annulée.';
        await store.save('cloture:'+month,{...closed,motif,supprime:true});redraw();
      })]:[])]
    :[action('Clôturer ce mois',out,async()=>{
        const err=closingError(month,ops,closures,iso(new Date()).slice(0,7));
        if(err)throw Error(err);
        const old=store.get('cloture:'+month),next=close(accounts,ops,month,old?[...old.historique,{r:old.r,revenus:old.revenus,date:old.date,motif:old.motif}]:[]);
        const warn=next.revenus.P1+next.revenus.P2?'':' Aucun revenu : le partage sera 50/50.';
        if(!confirm(`Tous les revenus sont-ils saisis ? Ratio figé : ${pct(next.r)}.${warn}`))return 'Clôture annulée.';
        next.totaux={communes:total};
        await store.save('cloture:'+month,next);redraw();
      })];
  return [
    el('div',{className:'hero'},el('small',{textContent:`Balance cumulée à fin ${monthName(month,{month:'long'})}`}),el('p',{className:'big',textContent:who(d.total)})),
    el('div',{className:'pager'},button('‹',()=>setMonth(addMonths(month,-1))),el('h2',{textContent:monthName(month,{month:'long',year:'numeric'})}),button('›',()=>setMonth(addMonths(month,1)))),
    card('Répartition du mois',p(pct(r)+(closed?' (figé)':' (provisoire)')),p(`Dépenses communes : ${euro(total)}`),p(`Part théorique : ${n.P1} ${euro(s1)} · ${n.P2} ${euro(s2)}`),
      p(`Apports : ${n.P1} ${euro(row.P1)} · ${n.P2} ${euro(row.P2)}`),p(`Écart du mois sur les apports : ${who(row.ecart)}`),
      ...(closed&&closed.totaux.communes!==total?[p('⚠️ Ajusté après clôture : les dépenses ont changé.')]:[]),...actions,out),
    card('Détail des dépenses communes',common.length?table([['Date','Dépense','Compte',n.P1,n.P2],...common.map(o=>{const [a,b]=share(value(o),o.partP1??r);return [day(o.date),o.libelle||o.categorie,name(o.compte),euro(a),euro(b)]})]):p('Aucune ce mois-ci.')),
    card('Composition de la balance',p(`Écarts d’apports cumulés : ${who(sum(d.rows,x=>x.ecart))}`),p(`Parts particulières : ${who(d.adjust)}`),p(`Avances personnelles : ${who(d.direct)}`),
      p('Pour rembourser : ajoutez un transfert entre vos comptes personnels.')),
    card('Historique des clôtures',closures.length?table([['Mois','Revenus '+n.P1,'Revenus '+n.P2,'Ratio '+n.P1],...[...closures].sort((a,b)=>b.mois.localeCompare(a.mois)).map(c=>[monthName(c.mois,{month:'short',year:'numeric'}),euro(c.revenus.P1),euro(c.revenus.P2),Math.round(c.r*100)+' %'])]):p('Aucun mois clôturé.'),
      p('Revenus retenus : somme du mois et des deux précédents.'))
  ];
}
