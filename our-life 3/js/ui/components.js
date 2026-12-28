export function el(tag,props={},...children){
  const node=Object.assign(document.createElement(tag),props);
  node.append(...children);
  return node;
}
export const card=(title,...content)=>el('section',{className:'card'},el('h2',{textContent:title}),...content);
export const button=(label,onclick)=>el('button',{type:'button',textContent:label,onclick});
export function field(label,type='password'){
  const input=el('input',{type,autocomplete:'off',autocapitalize:'off',spellcheck:false});
  return {input,node:el('label',{className:'field'},label,input)};
}
// Bouton qui affiche l'erreur et empêche le double appui
export function action(label,status,fn){
  const b=button(label,async()=>{
    b.disabled=true;status.textContent='Un instant…';
    try{status.textContent=await fn()||''}catch(e){status.textContent=e.message||'Échec de l’opération.'}
    b.disabled=false;
  });
  return b;
}
export const status=()=>el('p',{className:'status',role:'status'});
