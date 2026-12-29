import {el,card,button,field,select,action,status} from '../ui/components.js';
import {euro} from '../domain/money.js';
import {iso} from '../domain/dates.js';
import {suggest} from '../domain/suggest.js';
import {parseIngredient,combine} from '../domain/recipes.js';
import catalogue from '../data/catalogue.js';
export function ideas(store,addItems){
  const out=status(),zone=el('div');
  const count=select('Nombre de dîners',[3,4,5,6,7].map(n=>[n,n]),5),time=select('Temps maximum',[[20,'20 min'],[30,'30 min']],30),people=field('Personnes','number');
  people.input.value=2;
  let shown=[],seed=Date.now()%1000;
  const options=()=>({maxMinutes:+time.input.value,month:new Date().getMonth()+1,recent:store.all('repas').filter(m=>Math.abs(Date.now()-Date.parse(m.id.slice(6,16)))<12096e5).map(m=>m.recette?.replace('cat-','')),seed});
  const render=()=>{
    const boxes=[];
    zone.replaceChildren(...shown.map((r,i)=>{
      const keep=el('input',{type:'checkbox',checked:true});boxes.push([keep,r]);
      return card(r[1],el('p',{textContent:`${r[3]} min · environ ${euro(r[4])} par personne · ${r[2]}`}),el('label',{className:'check'},keep,' Choisir'),
        el('details',{},el('summary',{textContent:'Voir la recette (pour 2)'}),el('p',{textContent:r[6].split('|').join(', ')+'. '+r[7]})),
        button('Changer',()=>{const [other]=suggest(catalogue,1,{...options(),exclude:shown.map(x=>x[0])});if(other){shown[i]=other;render()}}));
    }),action('Planifier et ajouter à la liste',out,async()=>{
      const n=+people.input.value;if(!(n>=1&&n<=20))throw Error('Nombre de personnes invalide.');
      const chosen=boxes.filter(b=>b[0].checked).map(b=>b[1]);if(!chosen.length)throw Error('Choisissez au moins un plat.');
      const day=new Date(),entries=[];
      for(const [key,nom,famille,,cout,,ingredients,etapes] of chosen){
        const recipe={kind:'recette',nom,categorie:famille,portions:2,cout:cout*2,ingredients:ingredients.split('|').map(parseIngredient),etapes};
        const old=store.get('cat-'+key);if(!old||old.supprime)await store.save('cat-'+key,recipe);
        do day.setDate(day.getDate()+1);while(store.get(`repas:${iso(day)}:soir`));
        await store.save(`repas:${iso(day)}:soir`,{kind:'repas',recette:'cat-'+key,texte:'',personnes:n});
        entries.push({recette:store.get('cat-'+key),personnes:n});
      }
      await addItems(combine(entries));shown=[];render();
      return `${chosen.length} dîner(s) planifiés à partir de demain et ingrédients ajoutés à la liste.`;
    }));
    if(!shown.length)zone.replaceChildren();
  };
  return [card('Idées de dîners',count.node,time.node,people.node,button('Proposer',()=>{seed++;shown=suggest(catalogue,+count.input.value,options());out.textContent='';render()}),
    el('p',{textContent:'Propositions locales, variées et de saison. Ce n’est pas un avis diététique ; les coûts sont des estimations.'}),out),zone];
}
