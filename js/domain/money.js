const f=new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'});
export const euro=c=>f.format(c/100);
export const roundC=n=>Math.sign(n)*Math.round(Math.abs(n));
export const sum=(list,fn=x=>x)=>list.reduce((t,x)=>t+fn(x),0);
