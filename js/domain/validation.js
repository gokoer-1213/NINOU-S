export function parseAmount(text,{signed=false}={}){
  const s=String(text).replace(/[\s€]/g,'').replace(',','.');
  if(!/^-?\d{1,9}(\.\d{1,2})?$/.test(s))throw Error('Montant invalide (exemple : 42,50).');
  const c=Math.round(Number(s)*100);
  if(!signed&&c<=0)throw Error('Le montant doit être supérieur à zéro.');
  return c;
}
export function validDate(d){
  const t=new Date(d+'T12:00Z');
  if(!/^20\d\d-\d\d-\d\d$/.test(d)||isNaN(t)||t.toISOString().slice(0,10)!==d)throw Error('Date invalide.');
  return d;
}
export function motifFor(from,to,gift){
  if(!from||!to||from.id===to.id)throw Error('Choisissez deux comptes différents.');
  if(from.titulaire!==to.titulaire){
    if(to.titulaire==='C')return 'contribution';
    if(from.titulaire==='C')return 'retrait';
    return gift?'cadeau':'remboursement';
  }
  return to.nature==='epargne'?'epargne':from.nature==='epargne'?'retrait-epargne':'autre';
}
export const isDuplicate=(op,ops)=>ops.some(o=>o.id!==op.id&&['type','montant','date','compte','vers'].every(k=>o[k]===op[k]));
