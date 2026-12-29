import {el,card,field,action,status} from '../ui/components.js';
import {chart} from '../ui/charts.js';
import {euro} from '../domain/money.js';
import {iso,addMonths,monthName} from '../domain/dates.js';
import {balanceOf,indicators} from '../domain/accounts.js';
import {averageSaving,monthsToReach} from '../domain/savings.js';
import {parseAmount} from '../domain/validation.js';
export function epargne(store,cats,redraw){
  const accounts=store.all('compte'),ops=store.all('op'),current=iso(new Date()).slice(0,7);
  const months=Array.from({length:12},(_,i)=>addMonths(current,i-11)),data=months.map(m=>indicators(accounts,ops,[m])),now=data.at(-1);
  const saved=accounts.filter(a=>a.nature==='epargne').reduce((t,a)=>t+balanceOf(a,ops.filter(o=>o.date<=iso(new Date())),'9999-12'),0);
  const avg=averageSaving(accounts,ops,current),p=t=>el('p',{textContent:t});
  const target=field('Objectif à atteindre (€)','text'),out=status(),budgets=store.get('budgets')?.montants||{},bOut=status();
  const inputs=cats.depense.map(c=>{const f=field(c,'text');f.input.inputMode='decimal';f.input.value=budgets[c]?String(budgets[c]/100).replace('.',','):'';return [c,f]});
  return [
    card('Épargne ce mois-ci',p(`Disponible : ${euro(now.capacite)}`),p(`Réalisée : ${euro(now.epargne)}${now.taux===null?'':` (taux ${Math.round(now.taux*100)} %)`}`),p(`Total sur les livrets : ${euro(saved)}`)),
    card('Épargne sur 12 mois',chart('bars',months.map(m=>monthName(m)),[['Épargne',data.map(d=>d.epargne)]])),
    card('Projections',...(avg===null?[p('Disponible après un premier mois complet d’opérations.')]:[p(`Rythme moyen récent : ${euro(avg)} par mois.`),p(`Dans 6 mois : ${euro(saved+6*avg)} · dans 12 mois : ${euro(saved+12*avg)} (estimation, à rythme constant).`),
      target.node,action('Calculer',out,async()=>{const n=monthsToReach(saved,parseAmount(target.input.value),avg);return n===null?'Inatteignable à ce rythme.':n===0?'Déjà atteint.':`Environ ${n} mois, soit ${monthName(addMonths(current,n),{month:'long',year:'numeric'})}.`}),out])),
    card('Budgets mensuels par catégorie',p('Laissez vide pour ne pas suivre une catégorie.'),...inputs.map(x=>x[1].node),
      action('Enregistrer les budgets',bOut,async()=>{
        const montants={};for(const [c,f] of inputs)if(f.input.value.trim())montants[c]=parseAmount(f.input.value);
        await store.save('budgets',{kind:'budgets',montants});redraw();
      }),bOut)
  ];
}
