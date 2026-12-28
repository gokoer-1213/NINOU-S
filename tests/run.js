import {SPACES,resolve} from '../js/router.js';
const out=document.querySelector('#out');
const test=async(name,fn)=>{let ok=false;try{ok=await fn()}catch{}
  out.append(Object.assign(document.createElement('li'),{textContent:(ok?'✅ ':'❌ ')+name}))};
const get=async path=>{const r=await fetch('../'+path,{cache:'no-store'});if(!r.ok)throw 0;return r.text()};
await test('8 espaces',()=>SPACES.length===8);
await test('adresse inconnue renvoyée à l’accueil',()=>resolve('#/xyz')==='accueil'&&resolve('#/courses')==='courses');
await test('tous les fichiers hors ligne existent',async()=>{
  const list=(await get('sw.js')).match(/FILES=\[([\s\S]*?)\]/)[1].match(/'[^']+'/g);
  await Promise.all(list.map(f=>get(f.slice(3,-1))));return true});
await test('aucun chemin commençant par /',async()=>!/(href|src)="\//.test(await get('index.html'))&&!/"(src|start_url|scope)":"\//.test(await get('manifest.webmanifest')));
await import('./crypto.test.js').then(m=>m.run(test));
await import('./domain.test.js').then(m=>m.run(test));
out.append(Object.assign(document.createElement('li'),{textContent:'Terminé'}));
