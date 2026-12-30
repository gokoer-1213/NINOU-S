export const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const addMonths=(m,n)=>{const [y,mm]=m.split('-').map(Number);return iso(new Date(y,mm-1+n,1)).slice(0,7)};
export function period(month,kind){
  const [y,m]=month.split('-').map(Number);
  const start=kind==='annee'?1:kind==='trimestre'?m-(m-1)%3:m,n=kind==='annee'?12:kind==='trimestre'?3:1;
  return Array.from({length:n},(_,i)=>addMonths(`${y}-${String(start).padStart(2,'0')}`,i));
}
export const monthName=(m,opts={month:'short'})=>new Date(m+'-01T12:00').toLocaleDateString('fr-FR',opts);
export const day=d=>new Date(d+'T12:00').toLocaleDateString('fr-FR');
