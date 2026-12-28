import {iso,addMonths} from '../domain/dates.js';
// Données FICTIVES, gardées uniquement en mémoire
export function demoData(today=new Date()){
  const now=iso(today),current=now.slice(0,7),ops=[];
  const accounts=[['c','Commun','C','courant',150000],['p1','Perso 1','P1','courant',80000],['p2','Perso 2','P2','courant',60000],['e','Livret commun','C','epargne',300000]]
    .map(([id,nom,titulaire,nature,initial])=>({id,nom,titulaire,nature,initial}));
  for(let i=11;i>=0;i--){
    const m=addMonths(current,-i),v=(i*37)%11;
    const add=(d,type,euros,compte,extra)=>{const date=`${m}-${String(d).padStart(2,'0')}`;if(date<=now)ops.push({date,type,montant:Math.round(euros*100),compte,...extra})};
    const dep=(d,euros,categorie,compte='c',extra={})=>add(d,'depense',euros,compte,{categorie,libelle:categorie,benef:'F',...extra});
    add(1,'revenu',2400,'p1',{libelle:'Salaire 1'});add(1,'revenu',1600+(i%4?0:200),'p2',{libelle:'Salaire 2'});
    add(2,'transfert',1300,'p1',{vers:'c',motif:'contribution'});add(2,'transfert',850,'p2',{vers:'c',motif:'contribution'});
    add(3,'transfert',200+v*10,'c',{vers:'e',motif:'epargne'});
    dep(5,950,'Logement','c',{fixe:true});dep(8,110,'Énergie','c',{fixe:true});dep(10,45,'Internet et téléphone','c',{fixe:true});
    dep(6,130+v*4,'Courses');dep(17,140+v*5,'Courses','p2');dep(24,95+v*3,'Courses');
    dep(12,60+v*6,'Restaurants','p1');dep(14,70+v,'Essence');dep(19,35+v*2,'Animaux');dep(21,40+v*7,'Loisirs','p1',{benef:'P1'});
  }
  return {accounts,ops,
    budgets:{Logement:95000,'Énergie':11000,'Internet et téléphone':4500,Courses:45000,Restaurants:10000,Essence:8000,Animaux:5000,Loisirs:8000},
    goals:[['Vacances d’été',1800,2500],['Apport immobilier',6200,20000]],
    upcoming:[[`${addMonths(current,1)}-05`,'Loyer (échéance)'],[`${addMonths(current,1)}-14`,'Vétérinaire'],[`${addMonths(current,2)}-20`,'Week-end à deux']]};
}
