import {SPACES,resolve} from './router.js';
import {el,card} from './ui/components.js';
import {diagnostic} from './diagnostic.js';
import {startPwa} from './pwa.js';
const view=document.querySelector('#view'),nav=document.querySelector('#nav');
const PHONE=['accueil','finances','courses'];
const link=(id,icon,label,className='')=>el('a',{href:'#/'+id,className},el('span',{textContent:icon,ariaHidden:'true'}),label);
function render(){
  const id=resolve(location.hash);
  const [,,label,text]=SPACES.find(s=>s[0]===id)||[0,0,'Plus','Les autres espaces.'];
  document.body.dataset.space=id;
  document.title=label+', Our Life';
  nav.replaceChildren(...SPACES.map(([i,icon,name])=>link(i,icon,name,PHONE.includes(i)?'':'wide')),link('plus','⋯','Plus','narrow'));
  nav.querySelectorAll('a').forEach(a=>{
    const target=a.hash.slice(2);
    if(target===id||(target==='plus'&&!PHONE.includes(id)))a.setAttribute('aria-current','page');
  });
  view.replaceChildren(el('h1',{textContent:label}));
  if(id==='plus')view.append(el('div',{className:'links'},...SPACES.filter(s=>!PHONE.includes(s[0])).map(([i,icon,name])=>link(i,icon+' ',name))));
  else if(id==='accueil')view.append(el('div',{className:'hero'},el('h2',{textContent:'Bienvenue chez vous deux'}),el('p',{textContent:text})),
    card('Avant de commencer',el('p',{textContent:'Ne saisissez rien de réel pour l’instant. Testez d’abord cet appareil dans les Paramètres.'})));
  else view.append(card('Bientôt ici',el('p',{textContent:text})));
  if(id==='parametres')view.append(diagnostic());
  view.focus({preventScroll:true});scrollTo(0,0);
}
if(window.top!==window.self)view.textContent='Ouvrez Our Life directement, pas à l’intérieur d’une autre page.';
else{addEventListener('hashchange',render);render();startPwa().catch(()=>view.append(el('p',{textContent:'Mode hors ligne indisponible sur cette adresse.'})))}
