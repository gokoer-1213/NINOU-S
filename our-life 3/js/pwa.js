export async function startPwa(){
  if(!('serviceWorker' in navigator))return;
  let asked=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(asked)location.reload()});
  const reg=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
  const offer=worker=>{
    if(!worker||!navigator.serviceWorker.controller)return;
    document.querySelector('#update').hidden=false;
    document.querySelector('#apply').onclick=()=>{asked=true;worker.postMessage('SKIP')};
  };
  offer(reg.waiting);
  reg.addEventListener('updatefound',()=>{const w=reg.installing;w.addEventListener('statechange',()=>{if(w.state==='installed')offer(w)})});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)reg.update().catch(()=>{})});
}
