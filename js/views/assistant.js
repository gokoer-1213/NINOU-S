import {el,card,button} from '../ui/components.js';
import {euro} from '../domain/money.js';
import {iso,addMonths,monthName} from '../domain/dates.js';
import {indicators} from '../domain/accounts.js';
import {insights} from '../domain/insights.js';
export function assistant(store){
  const current=iso(new Date()).slice(0,7),accounts=store.all('compte'),ops=store.all('op'),budgets=store.get('budgets')?.montants||{};
  const p=t=>el('p',{textContent:t}),k=indicators(accounts,ops,[current]),prev=indicators(accounts,ops,[addMonths(current,-1)]),list=insights({accounts,ops,budgets,recurrences:store.all('recurrence'),current});
  const answer=el('div',{ariaLive:'polite'});
  const top=()=>Object.entries(k.categories).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([c,v])=>`${c} ${euro(v)}`).join(', ')||'aucune dépense ce mois-ci';
  const questions=[
    ['Où part notre argent ?',()=>`Ce mois-ci : ${top()}.`],
    ['Combien pouvons-nous épargner ?',()=>`Revenus ${euro(k.revenus)} moins dépenses ${euro(k.depenses)} : ${euro(k.capacite)} disponibles à ce jour.`],
    ['Quel budget pour une sortie ?',()=>{const b=budgets.Loisirs;return b?`Budget Loisirs restant : ${euro(Math.max(0,b-(k.categories.Loisirs||0)))}.`:'Fixez un budget « Loisirs » pour obtenir une réponse.'}],
    ['Quoi manger sans se ruiner ?',()=>'Courses, onglet Idées : chaque plat affiche son coût estimé par personne.']
  ];
  const ideas=store.all('sortie').filter(s=>!s.date&&s.budget&&budgets.Loisirs&&s.budget<=budgets.Loisirs-(k.categories.Loisirs||0)).slice(0,3);
  return el('div',{},card('Alertes et conseils',...(list.length?list.map(i=>el('details',{},el('summary',{textContent:i.titre}),p(i.pourquoi))):[p('Rien à signaler avec les données actuelles.')])),
    card('Sorties dans votre budget',...(ideas.length?ideas.map(s=>p(`${s.nom} · ${euro(s.budget)}`)):[p('Ajoutez des idées avec un budget, et un budget « Loisirs ».')])),
    card('Questions',...questions.map(([q,f])=>button(q,()=>answer.replaceChildren(p(f())))),answer),
    card(`Bilan de ${monthName(addMonths(current,-1),{month:'long'})}`,p(`Revenus ${euro(prev.revenus)} · dépenses ${euro(prev.depenses)} · épargne ${euro(prev.epargne)}`),p('Analyse faite sur cet appareil. Rien n’est envoyé.')));
}
