import {parseAmount,validDate} from './validation.js';
export function decode(buffer){
  try{return new TextDecoder('utf-8',{fatal:true}).decode(buffer)}catch{return new TextDecoder('windows-1252').decode(buffer)}
}
const amount=t=>parseAmount(String(t).replace(/^\+/,''),{signed:true});
const isoDate=t=>{const s=t.trim(),fr=s.match(/^(\d{2})\/(\d{2})\/(\d{4})/);return validDate(fr?`${fr[3]}-${fr[2]}-${fr[1]}`:s.slice(0,10))};
function ofx(text){
  return text.split(/<STMTTRN>/i).slice(1).map(block=>{
    const get=tag=>(block.match(new RegExp(`<${tag}>([^<\\r\\n]*)`,'i'))?.[1]||'').trim();
    const d=get('DTPOSTED');
    return {date:validDate(`${d.slice(0,4)}-${d.slice(4,6)}-${d.slice(6,8)}`),montant:amount(get('TRNAMT')),libelle:(get('NAME')||get('MEMO')).replace(/&amp;/g,'&'),ref:get('FITID')};
  });
}
function rows(text){
  const out=[[]];let cell='',quoted=false;
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(quoted){if(c!=='"')cell+=c;else if(text[i+1]==='"'){cell+='"';i++}else quoted=false}
    else if(c==='"')quoted=true;
    else if(c===';'){out.at(-1).push(cell);cell=''}
    else if(c==='\n'){out.at(-1).push(cell.replace(/\r$/,''));cell='';out.push([])}
    else cell+=c;
  }
  if(cell)out.at(-1).push(cell);
  return out.filter(r=>r.length>1);
}
function csv(text){
  const [head,...lines]=rows(text.replace(/^\uFEFF/,''));
  const names=(head||[]).map(h=>h.normalize('NFD').replace(/[^a-z]/gi,'').toLowerCase());
  const find=(...w)=>names.findIndex(n=>w.includes(n));
  const d=find('dateop','dateoperation','date'),l=find('label','libelle','libellesuggere');
  let a=find('amount','montant');
  // Format à deux colonnes « Solde » : la première est le montant. Une seule : c'est un solde, on refuse.
  if(a<0&&names.filter(n=>n==='solde').length===2)a=find('solde');
  if(d<0||l<0||a<0)throw Error('Colonnes non reconnues. Essayez le format OFX.');
  return lines.map(r=>({date:isoDate(r[d]),montant:amount(r[a]),libelle:r[l].trim(),ref:''}));
}
export function parseStatement(text){
  const list=/<STMTTRN>/i.test(text)?ofx(text):csv(text);
  if(!list.length)throw Error('Aucune opération dans ce fichier.');
  const seen={};
  return list.filter(x=>x.montant).map(x=>{
    const base=x.ref||`${x.date}|${x.montant}|${x.libelle}`;
    seen[base]=(seen[base]||0)+1;
    return {...x,key:`${base}|${seen[base]}`};
  });
}
// Saisie existante ressemblante : même effet sur le compte, à 2 jours près
export function looksLike(line,account,ops){
  return ops.find(o=>{
    const effect=o.type==='transfert'?(o.vers===account?o.montant:o.compte===account?-o.montant:0):o.compte!==account?0:o.type==='depense'?-o.montant:o.montant;
    return effect===line.montant&&Math.abs(Date.parse(o.date)-Date.parse(line.date))<=2*864e5;
  });
}
