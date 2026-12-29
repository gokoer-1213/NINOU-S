const CACHE='ourlife-1.3';
const FILES=['./','./index.html','./manifest.webmanifest','./css/tokens.css','./css/base.css','./css/components.css','./css/views.css',
'./js/app.js','./js/router.js','./js/pwa.js','./js/domain/validation.js','./js/views/finances.js','./js/domain/recurrence.js','./js/domain/closure.js','./js/views/charges.js','./js/views/balance.js','./js/domain/statement.js','./js/views/import.js','./js/domain/merge.js','./js/domain/export.js','./js/views/fusion.js','./js/domain/savings.js','./js/domain/recipes.js','./js/views/epargne.js','./js/views/courses.js','./js/domain/goals.js','./js/domain/suggest.js','./js/data/catalogue.js','./js/views/idees.js','./js/views/projets.js','./js/ui/crud.js','./js/views/sorties.js','./js/views/animaux.js','./js/views/assistant.js','./js/domain/insights.js','./js/ui/calendar.js','./js/domain/events.js','./js/views/accueil.js','./js/views/echeancier.js','./js/core/sync.js','./js/views/sync-ui.js','./js/domain/money.js','./js/domain/dates.js','./js/domain/accounts.js','./js/domain/balance.js','./js/demo/demo-data.js','./js/ui/charts.js','./js/views/dashboard.js','./js/core/crypto.js','./js/core/bio.js','./js/views/bio-ui.js','./js/core/db.js','./js/core/store.js','./js/core/session.js','./js/views/lock.js','./js/views/parametres.js','./js/views/backup-ui.js','./js/ui/components.js',
'./assets/icons/icon-180.png','./assets/icons/icon-192.png','./assets/icons/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('ourlife-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>clients.claim())));
self.addEventListener('message',e=>{if(e.data==='SKIP')skipWaiting()});
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='GET'||url.origin!==location.origin||url.pathname.includes('/tests/'))return;
  e.respondWith(caches.open(CACHE).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||fetch(e.request)));
});
