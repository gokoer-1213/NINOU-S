// Aucune décision fondée sur l'horloge : seule la filiation des versions compte
const content=({rev,ancetres,modifieLe,...rest})=>JSON.stringify(Object.keys(rest).sort().map(k=>[k,rest[k]]));
const lineage=(...records)=>[...new Set(records.flatMap(r=>[...(r.ancetres||[]),r.rev]))];
export function planMerge(local,remote){
  const mine=new Map(local.map(r=>[r.id,r])),plan={add:[],update:[],converge:[],conflicts:[]};
  for(const r of remote){
    const l=mine.get(r.id);
    if(!l)plan.add.push(r);
    else if(l.rev===r.rev||l.ancetres?.includes(r.rev))continue;
    else if(r.ancetres?.includes(l.rev))plan.update.push(r);
    else if(content(l)===content(r)){
      // Même contenu créé des deux côtés : les deux appareils retiennent la même version
      const win=l.rev>r.rev?l:r;
      plan.converge.push({...win,ancetres:lineage(l,r).filter(x=>x!==win.rev).slice(-50)});
    }else plan.conflicts.push({local:l,remote:r});
  }
  return plan;
}
export const resolve=({local,remote},keepLocal,rev)=>({...(keepLocal?local:remote),rev,ancetres:lineage(local,remote).slice(-50),modifieLe:new Date().toISOString()});
export const similar=(added,local)=>added.filter(a=>a.kind==='op'&&!a.supprime&&local.some(o=>o.kind==='op'&&!o.supprime&&['type','montant','compte','vers'].every(k=>o[k]===a[k])&&Math.abs(Date.parse(o.date)-Date.parse(a.date))<=2*864e5));
