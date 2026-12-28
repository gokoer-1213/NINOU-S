const LIMIT=5*60*1000;
export function watchSession(store,onLock){
  let last=Date.now();
  const check=()=>{if(store.isOpen()&&Date.now()-last>LIMIT){store.lock();onLock()}};
  const touch=()=>{check();last=Date.now()};
  ['pointerdown','keydown','input','scroll'].forEach(e=>addEventListener(e,touch,{passive:true,capture:true}));
  document.addEventListener('visibilitychange',check);
  setInterval(check,10000);
}
