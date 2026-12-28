import {el,card,button,field,select,action,status} from '../ui/components.js';
import {euro} from '../domain/money.js';
import {iso,day} from '../domain/dates.js';
import {parseAmount,validDate} from '../domain/validation.js';
import {pending,toOp} from '../domain/recurrence.js';
const FREQ=[[1,'Chaque mois'],[3,'Chaque trimestre'],[6,'Chaque semestre'],[12,'Chaque année']];
export function charges(store,cats,n,redraw,draft,setDraft){
  const recs=store.all('recurrence'),accounts=store.all('compte').filter(a=>!a.archive),due=pending(recs,iso(new Date()),id=>store.get(id));
  const out=[],o=status();
  if(due.length)out.push(card('Échéances à enregistrer',...due.slice(0,12).map(d=>el('div',{},el('span',{textContent:`${day(d.date)} · ${d.rec.libelle} · ${euro(d.rec.montant)} `}),
    action('Enregistrer',o,async()=>{await store.save(d.id,toOp(d));redraw()}),
    button('Ignorer',async()=>{if(!confirm('Ne pas enregistrer cette échéance ?'))return;await store.save(d.id,{...toOp(d),supprime:true});redraw()}))),o));
  for(const r of recs)out.push(card(r.libelle,el('p',{textContent:`${r.type==='revenu'?'+ ':'- '}${euro(r.montant)} · ${FREQ.find(f=>f[0]===r.frequence)[1].toLowerCase()} depuis le ${day(r.debut)}`}),
    button('Modifier',()=>setDraft(r)),button('Arrêter',async()=>{if(!confirm('Supprimer cette récurrence ? Les opérations déjà enregistrées restent.'))return;await store.save(r.id,{...r,supprime:true});redraw()})));
  const d=draft||{},err=status();
  const type=select('Type',[['depense','Charge ou abonnement'],['revenu','Revenu régulier']],d.type);
  const label=field('Nom (loyer, salaire…)','text'),amount=field('Montant en euros','text'),start=field('Première date','date');
  label.input.value=d.libelle||'';amount.input.value=d.montant?String(d.montant/100).replace('.',','):'';start.input.value=d.debut||iso(new Date());amount.input.inputMode='decimal';
  const account=select('Compte',accounts.map(a=>[a.id,a.nom]),d.compte),freq=select('Fréquence',FREQ,d.frequence||1);
  const names=[...new Set([...cats.depense,...cats.revenu,d.categorie].filter(Boolean))];
  const cat=select('Catégorie',names.map(c=>[c,c]),d.categorie||'Logement');
  const who=select('Pour qui / revenu de',[['F','Nous deux'],['P1',n.P1],['P2',n.P2]],d.benef||(d.de==='C'?'F':d.de)||'F');
  out.push(card(d.id?'Modifier la récurrence':'Nouvelle récurrence',type.node,label.node,amount.node,start.node,freq.node,account.node,cat.node,who.node,
    action('Enregistrer la récurrence',err,async()=>{
      const libelle=label.input.value.trim().slice(0,60);
      if(!libelle)throw Error('Donnez un nom.');
      if(!account.input.value)throw Error('Créez d’abord un compte.');
      const t=type.input.value,p=who.input.value;
      await store.save(d.id||crypto.randomUUID(),{kind:'recurrence',type:t,libelle,montant:parseAmount(amount.input.value),debut:validDate(start.input.value),frequence:+freq.input.value,compte:account.input.value,categorie:cat.input.value,
        ...(t==='depense'?{benef:p,fixe:true}:{de:p==='F'?'C':p})});
      setDraft(null);
    }),err));
  return out;
}
