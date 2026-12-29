const BASE={kg:['g',1000],g:['g',1],l:['ml',1000],cl:['ml',10],ml:['ml',1],'':['',1]};
export function parseIngredient(line){
  const m=line.trim().match(/^(\d+(?:[.,]\d+)?)?\s*(?:(kg|g|cl|ml|l)(?=\s))?\s*(.+)$/i);
  return m?{qte:m[1]?Number(m[1].replace(',','.')):0,unite:(m[2]||'').toLowerCase(),nom:m[3].trim()}:null;
}
// Adapte au nombre de personnes et additionne les mêmes ingrédients
export function combine(entries){
  const map=new Map();
  for(const {recette,personnes} of entries)for(const i of recette.ingredients){
    const [unite,f]=BASE[i.unite]||[i.unite,1],key=i.nom.toLowerCase()+'|'+unite;
    const x=map.get(key)||{nom:i.nom,unite,qte:0};
    x.qte+=i.qte*f*personnes/recette.portions;map.set(key,x);
  }
  return [...map.values()].map(x=>({...x,qte:Math.round(x.qte*100)/100}));
}
// Ramène une quantité à l'unité de base (g, ml) pour comparer et additionner
export const normalize=item=>{const [unite,f]=BASE[item.unite||'']||[item.unite,1];return {...item,unite,qte:(item.qte||0)*f}};
export const quantity=({qte,unite})=>!qte?'':qte>=1000&&(unite==='g'||unite==='ml')?`${String(qte/1000).replace('.',',')} ${unite==='g'?'kg':'l'}`:`${String(qte).replace('.',',')} ${unite||''}`.trim();
