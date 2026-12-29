import {SPACES,resolve} from './router.js';
import {el,card,button} from './ui/components.js';
import {openDb} from './core/db.js';
import {createStore} from './core/store.js';
import {watchSession} from './core/session.js';
import {lockScreen} from './views/lock.js';
import {dashboard,resetDashboard} from './views/dashboard.js';
import {courses} from './views/courses.js';
import {projects} from './views/projets.js';
import {outings} from './views/sorties.js';
import {pets} from './views/animaux.js';
import {assistant} from './views/assistant.js';
import {home} from './views/accueil.js';
import {createSync} from './core/sync.js';
import {syncCard} from './views/sync-ui.js';
import {finances} from './views/finances.js';
import {parametres} from './views/parametres.js';
import {startPwa} from './pwa.js';
const view=document.querySelector('#view'),nav=document.querySelector('#nav');
const link=(id,icon,label,className='')=>el('a',{href:'#/'+id,className},el('span',{textContent:icon,ariaHidden:'true'}),label);
let store,db,sync;
// On n'écrase jamais un formulaire ouvert : un bandeau propose d'afficher les nouveautés
function notify(received,conflicts){
  document.querySelector('#news')?.remove();
  document.body.append(el('div',{id:'news',className:'banner bottom'},conflicts?`${conflicts} conflit(s) à trancher `:'Nouveautés reçues ',
    button(conflicts?'Voir':'Afficher',()=>{document.querySelector('#news').remove();if(conflicts&&location.hash!=='#/parametres')location.hash='#/parametres';else render()})));
}
async function render(){
  if(!store.isOpen()){resetDashboard();nav.hidden=true;document.title='Our Life';return lockScreen(view,store,render,db)}
  nav.hidden=false;
  sync.cycle();
  const id=resolve(location.hash);
  const [,,label,text]=SPACES.find(s=>s[0]===id)||[0,0,'Plus','Les autres espaces.'];
  document.body.dataset.space=id;
  document.title=label+', Our Life';
  const current=SPACES.find(s=>s[0]===id)||SPACES[0];
  const links=()=>SPACES.map(([i,icon,name])=>{const a=link(i,icon,name);if(i===id)a.setAttribute('aria-current','page');return a});
  nav.replaceChildren(...links(),el('details',{className:'menu'},el('summary',{textContent:'☰  '+current[1]+' '+current[2]}),el('div',{},...links())));
  view.replaceChildren(el('h1',{textContent:label}),button('🔒 Verrouiller',()=>{store.lock();render()}));
  if(id==='plus')view.append(el('div',{className:'links'},...SPACES.map(([i,icon,name])=>link(i,icon+' ',name))));
  else if(id==='accueil')view.append(home(store,db),dashboard(store));
  else if(id==='finances')view.append(finances(store));
  else if(id==='courses')view.append(courses(store));
  else if(id==='projets')view.append(projects(store));
  else if(id==='sorties')view.append(outings(store));
  else if(id==='animaux')view.append(pets(store));
  else if(id==='assistant')view.append(assistant(store));
  else if(id!=='parametres')view.append(card('Bientôt ici',el('p',{textContent:text})));
  if(id==='parametres')view.append(syncCard(sync,render),...parametres(store,db,render));
  if(id==='accueil'){const t=await db.meta('lastBackup');if(!t||Date.now()-t>6048e5)view.append(card('Sauvegarde à faire',el('p',{textContent:'Aucune sauvegarde depuis 7 jours. Allez dans les Paramètres.'})))}
  view.focus({preventScroll:true});scrollTo(0,0);
}
if(window.top!==window.self)view.textContent='Ouvrez Our Life directement, pas à l’intérieur d’une autre page.';
else{
  startPwa().catch(()=>{});
  try{db=await openDb();store=createStore(db);watchSession(store,render);sync=createSync(store,db,notify);sync.start();addEventListener('hashchange',render);await render()}
  catch{view.textContent='Impossible d’ouvrir la base sur cet appareil (navigation privée ?).'}
}
