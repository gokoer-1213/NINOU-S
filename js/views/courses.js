import {el,card,button,field,select,action,status} from '../ui/components.js';
import {chart} from '../ui/charts.js';
import {euro,sum} from '../domain/money.js';
import {iso,day,addMonths,monthName} from '../domain/dates.js';
import {indicators} from '../domain/accounts.js';
import {parseAmount} from '../domain/validation.js';
import {parseIngredient,combine,quantity,normalize} from '../domain/recipes.js';
import {ideas} from './idees.js';
const RAYONS=['Fruits et légumes','Frais','Épicerie','Boissons','Surgelés','Hygiène et maison','Animaux','Divers'];
const SLOTS=[['matin','Petit-déjeuner'],['midi','Déjeuner'],['soir','Dîner']];
export function courses(store){
  const box=el('div');
  let tab='liste',edit=null,week=0,search='';
  const p=t=>el('p',{textContent:t});
  const addItems=async items=>{
    for(const i of items.map(normalize)){
      const same=store.all('article').map(normalize).find(a=>!a.achete&&a.nom.toLowerCase()===i.nom.toLowerCase()&&a.unite===i.unite);
      await store.save(same?.id||crypto.randomUUID(),same?{...same,coche:false,qte:same.qte+i.qte,prix:same.prix+(i.prix||0)}:{kind:'article',rayon:'Divers',prix:0,coche:false,...i});
    }
  };
  const draw=()=>{
    box.replaceChildren(el('div',{},...[['liste','Liste'],['idees','Idées'],['repas','Repas'],['recettes','Recettes'],['budget','Budget']].map(([id,l])=>{const b=button(l,()=>{tab=id;edit=null;draw()});b.ariaPressed=String(tab===id);return b})));
    box.append(...({idees:()=>ideas(store,addItems),liste,repas,recettes,budget})[tab]());
  };
  function liste(){
    const items=store.all('article').filter(a=>!a.achete).sort((a,b)=>a.coche-b.coche||RAYONS.indexOf(a.rayon)-RAYONS.indexOf(b.rayon)||a.nom.localeCompare(b.nom));
    const d=edit||{},out=status(),name=field('Produit','text'),qty=field('Quantité (ex. 2, 500 g, 1 l)','text'),price=field('Prix estimé total (€)','text'),aisle=select('Rayon',RAYONS.map(r=>[r,r]),d.rayon||'Divers');
    name.input.value=d.nom||'';qty.input.value=quantity(d.qte?d:{qte:0});price.input.value=d.prix?String(d.prix/100).replace('.',','):'';price.input.inputMode='decimal';
    const save=action(d.id?'Enregistrer':'Ajouter',out,async()=>{
      const nom=name.input.value.trim().slice(0,60),q=qty.input.value.trim()?parseIngredient(qty.input.value.trim()+' x'):{qte:0,unite:''};
      if(!nom)throw Error('Indiquez le produit.');
      if(!q||(qty.input.value.trim()&&q.nom!=='x'))throw Error('Quantité non reconnue.');
      const item={nom,qte:q.qte,unite:q.unite,rayon:aisle.input.value,prix:price.input.value.trim()?parseAmount(price.input.value):0};
      if(d.id)await store.save(d.id,{...d,...item});else await addItems([item]);
      edit=null;draw();
    });
    name.input.onkeydown=e=>{if(e.key==='Enter')save.click()};
    const asText=()=>items.filter(a=>!a.coche).map(a=>`- ${a.nom} ${quantity(a)}`.trim()).join('\n');
    const url=store.get('drive')?.url,drive=field('Adresse du site de votre Drive (https://…)','url'),dOut=status(),cOut=status();drive.input.value=url||'';
    const rows=items.map(a=>el('div',{className:'item'+(a.coche?' done':'')},
      button(a.coche?'☑':'☐',async()=>{await store.save(a.id,{...a,coche:!a.coche});draw()}),
      el('span',{textContent:`${a.nom} ${quantity(a)}${a.prix?' · '+euro(a.prix):''}`}),
      button('✎',()=>{edit=a;draw()}),button('✕',async()=>{await store.save(a.id,{...a,supprime:true});draw()})));
    const history=store.all('article').filter(a=>a.achete),dates=[...new Set(history.map(a=>a.achete))].sort().reverse().slice(0,8);
    const order=store.get('commande')||{},state=select('Statut',['En préparation','Commandée','Retirée'].map(s=>[s,s]),order.statut),slot=field('Retrait prévu','datetime-local'),sOut=status();
    slot.input.value=order.retrait||'';
    const tracking=card('Suivi de la commande Drive',p(order.statut?`${order.statut}${order.retrait?' · retrait le '+new Date(order.retrait).toLocaleString('fr-FR'):''}`:'Aucun suivi.'),state.node,slot.node,
      action('Mettre à jour le suivi',sOut,async()=>{await store.save('commande',{kind:'commande',statut:state.input.value,retrait:slot.input.value});draw()}),p('Cochez chaque produit ajouté au panier Leclerc.'),sOut);
    return [card(d.id?'Modifier':'Ajouter un produit',name.node,qty.node,price.node,aisle.node,save,out),
      card(`À acheter · estimé ${euro(sum(items,a=>a.prix))}`,...(rows.length?rows:[p('La liste est vide.')]),
        action('Terminer les courses',cOut,async()=>{for(const a of items.filter(x=>x.coche))await store.save(a.id,{...a,achete:iso(new Date())});draw()}),
        action('Copier la liste',cOut,async()=>{await navigator.clipboard.writeText(asText());return 'Liste copiée.'}),
        button('Exporter',()=>{const u=URL.createObjectURL(new Blob([asText()],{type:'text/plain'}));el('a',{href:u,download:'courses.txt'}).click();setTimeout(()=>URL.revokeObjectURL(u),60000)}),cOut),
      tracking,
      card('Drive',...(url?[el('a',{className:'button',href:url,target:'_blank',rel:'noopener noreferrer',textContent:'Ouvrir le Drive'})]:[]),drive.node,
        action('Enregistrer l’adresse',dOut,async()=>{const u=drive.input.value.trim();if(u&&!/^https:\/\/[^\s@]+$/.test(u))throw Error('Adresse https sans identifiant attendue.');await store.save('drive',{kind:'drive',url:u});draw()}),dOut),
      card('Historique',...(dates.length?dates.map(t=>p(`${day(t)} : ${history.filter(a=>a.achete===t).map(a=>a.nom).join(', ')}`)):[p('Aucune course terminée.')]))];
  }
  function repas(){
    const start=new Date();start.setDate(start.getDate()-(start.getDay()+6)%7+week*7);
    const days=Array.from({length:7},(_,i)=>{const d=new Date(start);d.setDate(d.getDate()+i);return iso(d)});
    const recipes=store.all('recette'),out=status(),id=(d,s)=>`repas:${d}:${s}`;
    const cards=days.map(d=>card(new Date(d+'T12:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}),...SLOTS.map(([s,label])=>{
      const meal=store.get(id(d,s))||{},current=recipes.find(r=>r.id===meal.recette);
      return el('button',{type:'button',className:'row',onclick:()=>{edit={id:id(d,s),label:`${label}, ${day(d)}`,...meal};draw()}},el('span',{textContent:label}),el('strong',{textContent:current?`${current.nom} (${meal.personnes} p.)`:meal.texte||'+'}));
    })));
    if(edit){
      const d=edit,pick=select('Recette',[['','Aucune (texte libre)'],...recipes.map(r=>[r.id,r.nom])],d.recette||''),text=field('Ou texte libre','text'),n=field('Personnes','number');
      text.input.value=d.texte||'';n.input.value=d.personnes||2;
      return [card(d.label,pick.node,text.node,n.node,action('Enregistrer le repas',out,async()=>{
        const personnes=+n.input.value;if(!(personnes>=1&&personnes<=50))throw Error('Nombre de personnes invalide.');
        await store.save(d.id,{kind:'repas',recette:pick.input.value,texte:text.input.value.trim().slice(0,80),personnes});edit=null;draw();
      }),button('Fermer',()=>{edit=null;draw()}),out)];
    }
    return [el('div',{},button('‹ Semaine',()=>{week--;draw()}),button('Semaine ›',()=>{week++;draw()}),
      action('Ajouter les ingrédients à la liste',out,async()=>{
        const entries=days.flatMap(d=>SLOTS.map(([s])=>store.get(id(d,s)))).filter(Boolean).map(m=>({recette:recipes.find(r=>r.id===m.recette),personnes:m.personnes})).filter(e=>e.recette);
        if(!entries.length)throw Error('Aucune recette planifiée cette semaine.');
        if(!confirm('Ajouter les ingrédients de la semaine ? Une seconde fois doublerait les quantités.'))return '';
        const items=combine(entries);await addItems(items);return `${items.length} ingrédient(s) ajoutés.`;
      }),out),...cards];
  }
  function recettes(){
    const d=edit,out=status();
    if(d){
      const name=field('Nom','text'),cat=field('Catégorie (entrée, plat…)','text'),portions=field('Portions','number'),cost=field('Coût estimé (€)','text');
      const area=(label,value)=>{const t=el('textarea',{rows:6,value});return {input:t,node:el('label',{className:'field'},label,t)}};
      const ing=area('Ingrédients, un par ligne (ex. 200 g farine)',(d.ingredients||[]).map(i=>`${quantity(i)} ${i.nom}`.trim()).join('\n')),steps=area('Préparation',d.etapes||'');
      name.input.value=d.nom||'';cat.input.value=d.categorie||'';portions.input.value=d.portions||2;cost.input.value=d.cout?String(d.cout/100).replace('.',','):'';
      return [card('Recette',name.node,cat.node,portions.node,cost.node,ing.node,steps.node,action('Enregistrer la recette',out,async()=>{
        const nom=name.input.value.trim().slice(0,60),n=+portions.input.value,ingredients=ing.input.value.split('\n').filter(l=>l.trim()).map(parseIngredient);
        if(!nom||!(n>=1&&n<=50))throw Error('Nom et nombre de portions obligatoires.');
        await store.save(d.id||crypto.randomUUID(),{kind:'recette',nom,categorie:cat.input.value.trim(),portions:n,cout:cost.input.value.trim()?parseAmount(cost.input.value):0,ingredients,etapes:steps.input.value});edit=null;draw();
      }),button('Fermer',()=>{edit=null;draw()}),...(d.id?[button('Supprimer',async()=>{if(!confirm('Supprimer cette recette ?'))return;await store.save(d.id,{...store.get(d.id),supprime:true});edit=null;draw()})]:[]),out)];
    }
    const q=field('Rechercher (nom, catégorie, ingrédient)','search'),results=el('div');q.input.value=search;
    const show=()=>{
      search=q.input.value;const s=search.toLowerCase();
      results.replaceChildren(...store.all('recette').filter(r=>[r.nom,r.categorie,...r.ingredients.map(i=>i.nom)].join(' ').toLowerCase().includes(s)).map(r=>card(r.nom,p(`${r.categorie||'Sans catégorie'} · ${r.portions} portions${r.cout?' · '+euro(r.cout):''}`),button('Ouvrir',()=>{edit=r;draw()}),
        action('Vers la liste',out,async()=>{const n=+prompt('Pour combien de personnes ?',r.portions);if(!(n>0&&n<=50))return '';await addItems(combine([{recette:r,personnes:n}]));return `${r.nom} ajoutée à la liste.`}))));
    };
    q.input.oninput=show;show();
    return [button('+ Nouvelle recette',()=>{edit={};draw()}),q.node,out,results];
  }
  function budget(){
    const accounts=store.all('compte'),ops=store.all('op'),now=new Date(),current=iso(now).slice(0,7),limit=store.get('budgets')?.montants?.Courses||0;
    const months=[-5,-4,-3,-2,-1,0].map(i=>addMonths(current,i)),spent=months.map(m=>indicators(accounts,ops,[m]).categories.Courses||0),s=spent.at(-1);
    return [card('Budget alimentaire du mois',p(limit?`Budget : ${euro(limit)} · restant : ${euro(limit-s)}`:'Fixez un budget « Courses » dans Finances, onglet Épargne et budgets.'),p(`Dépensé : ${euro(s)}`),p(`Moyenne par semaine ce mois-ci : ${euro(Math.round(s/Math.max(1,now.getDate()/7)))}`)),
      card('Évolution',chart('bars',months.map(m=>monthName(m)),[['Courses',spent]]))];
  }
  draw();
  return box;
}
