import {SPACES,resolve} from './router.js';
import {el,card,button} from './ui/components.js';
import {openDb} from './core/db.js';
import {createStore} from './core/store.js';
import {watchSession} from './core/session.js';
import {lockScreen} from './views/lock.js';
import {parametres} from './views/parametres.js';
import {startPwa} from './pwa.js';
const view=document.querySelector('#view'),nav=document.querySelector('#nav');
const PHONE=['accueil','finances','courses'];
const link=(id,icon,label,className='')=>el('a',{href:'#/'+id,className},el('span',{textContent:icon,ariaHidden:'true'}),label);
let store,db;
async function render(){
  if(!store.isOpen()){nav.hidden=true;document.title='Our Life';return lockScreen(view,store,render)}
  nav.hidden=false;
  const id=resolve(location.hash);
  const [,,label,text]=SPACES.find(s=>s[0]===id)||[0,0,'Plus','Les autres espaces.'];
  document.body.dataset.space=id;
  document.title=label+', Our Life';
  nav.replaceChildren(...SPACES.map(([i,icon,name])=>link(i,icon,name,PHONE.includes(i)?'':'wide')),link('plus','⋯','Plus','narrow'));
  nav.querySelectorAll('a').forEach(a=>{
    const target=a.hash.slice(2);
    if(target===id||(target==='plus'&&!PHONE.includes(id)))a.setAttribute('aria-current','page');
  });
  view.replaceChildren(el('h1',{textContent:label}),button('🔒 Verrouiller',()=>{store.lock();render()}));
  if(id==='plus')view.append(el('div',{className:'links'},...SPACES.filter(s=>!PHONE.includes(s[0])).map(([i,icon,name])=>link(i,icon+' ',name))));
  else if(id==='accueil')view.append(el('div',{className:'hero'},el('h2',{textContent:['Bienvenue',[store.get('reglages')?.prenom1,store.get('reglages')?.prenom2].filter(Boolean).join(' et ')].join(' ')}),el('p',{textContent:text})),
    card('Avant de commencer',el('p',{textContent:'Ne saisissez pas encore de données financières. Testez d’abord sauvegarde et restauration.'})));
  else view.append(card('Bientôt ici',el('p',{textContent:text})));
  if(id==='parametres')view.append(...parametres(store,db,render));
  if(id==='accueil'){const t=await db.meta('lastBackup');if(!t||Date.now()-t>6048e5)view.append(card('Sauvegarde à faire',el('p',{textContent:'Aucune sauvegarde depuis 7 jours. Allez dans les Paramètres.'})))}
  view.focus({preventScroll:true});scrollTo(0,0);
}
if(window.top!==window.self)view.textContent='Ouvrez Our Life directement, pas à l’intérieur d’une autre page.';
else{
  startPwa().catch(()=>{});
  try{db=await openDb();store=createStore(db);watchSession(store,render);addEventListener('hashchange',render);await render()}
  catch{view.textContent='Impossible d’ouvrir la base sur cet appareil (navigation privée ?).'}
}
