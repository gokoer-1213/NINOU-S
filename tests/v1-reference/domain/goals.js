export const progress=p=>p.objectif>0?Math.min(1,p.affecte/p.objectif):0;
export function monthlyNeeded(p,today){
  if(!p.echeance||p.affecte>=p.objectif)return null;
  const [y,m]=today.split('-').map(Number),[ey,em]=p.echeance.split('-').map(Number);
  return Math.ceil((p.objectif-p.affecte)/Math.max(1,(ey-y)*12+em-m));
}
