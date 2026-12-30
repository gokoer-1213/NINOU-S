export const season=month=>month>=5&&month<=9?'ete':'hiver';
const score=(text)=>[...text].reduce((h,c)=>(h*31+c.charCodeAt(0))%100003,7);
// Varié : 2 plats au plus par famille (relâché s'il en manque), les plats récents passent après
export function suggest(list,n,{maxMinutes=60,month,recent=[],exclude=[],seed=0}){
  const pool=list.filter(r=>r[3]<=maxMinutes&&(!r[5]||r[5]===season(month))&&!exclude.includes(r[0]))
    .sort((a,b)=>recent.includes(a[0])-recent.includes(b[0])||score(seed+a[0]+seed)-score(seed+b[0]+seed));
  const out=[],count={};
  for(const limit of [2,99])for(const r of pool)if(out.length<n&&!out.includes(r)&&(count[r[2]]||0)<limit){out.push(r);count[r[2]]=(count[r[2]]||0)+1}
  return out;
}
