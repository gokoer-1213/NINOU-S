import {share,ratio,partnerBalance} from '../js/domain/balance.js';
import {balanceOf,indicators} from '../js/domain/accounts.js';
import {parseAmount,validDate,motifFor} from '../js/domain/validation.js';
import {dueDates,pending} from '../js/domain/recurrence.js';
import {close,ratios,closingError} from '../js/domain/closure.js';
import {period} from '../js/domain/dates.js';
import {demoData} from '../js/demo/demo-data.js';
const A=[['c','C','courant'],['a','P1','courant'],['b','P2','courant'],['e','C','epargne']].map(([id,titulaire,nature])=>({id,titulaire,nature,initial:0}));
const op=(type,montant,compte,extra={})=>({type,montant,compte,date:'2026-01-10',categorie:'x',...extra});
const tr=(x,from,to,motif)=>op('transfert',x,from,{vers:to,motif});
const dep=(x,c,benef='F',partP1)=>op('depense',x,c,{benef,partP1});
export async function run(test){
  await test('répartition 2 000 € à 60/40',()=>{const [x,y]=share(200000,ratio(240000,160000));return x===120000&&y===80000});
  await test('aucun centime perdu, revenus nuls',()=>{const [x,y]=share(101,0.5);return x+y===101&&ratio(0,0)===0.5&&ratio(0,5)===0});
  const cases=[[[tr(120000,'a','c'),tr(60000,'b','c'),dep(10000,'b')],6000],[[tr(10000,'c','a')],-4000],[[dep(10000,'c','P1')],-4000],
    [[dep(5000,'a','P2')],5000],[[dep(5000,'a','P2'),tr(5000,'b','a','remboursement')],0],[[dep(10000,'a','F',.5)],5000],[[dep(10000,'c','F',.5)],1000],
    [[dep(10000,'a','F',.5),{...dep(10000,'a','F',.5),type:'avoir'}],0],[[tr(5000,'a','b','cadeau')],0]];
  await test('balance : 9 cas vérifiés',()=>cases.every(([ops,expected])=>partnerBalance(A,ops,'2026-01',()=>0.6)===expected));
  await test('un transfert n’est ni revenu ni dépense',()=>{const ops=[tr(100,'a','c'),tr(50,'c','e')],k=indicators(A,ops,['2026-01']);
    return k.revenus===0&&k.depenses===0&&k.epargne===50&&A.reduce((t,a)=>t+balanceOf(a,ops,'2026-01'),0)===0});
  await test('soldes = initial + revenus - dépenses (démonstration)',()=>{const d=demoData(new Date(2026,11,29)),months=period('2026-12','annee'),k=indicators(d.accounts,d.ops,months);
    const sumOf=f=>d.accounts.reduce((t,a)=>t+f(a),0);
    return sumOf(a=>balanceOf(a,d.ops,'2026-12'))===sumOf(a=>a.initial)+k.revenus-k.depenses&&k.fixes+k.variables+k.exceptionnelles===k.depenses});
  await test('montants et dates',()=>{const bad=f=>{try{f();return false}catch{return true}};
    return parseAmount('1 234,5')===123450&&parseAmount('0,29')===29&&bad(()=>parseAmount('-3'))&&bad(()=>parseAmount('1,234'))&&bad(()=>validDate('2026-02-30'))});
  await test('motif de transfert',()=>motifFor(A[1],A[0])==='contribution'&&motifFor(A[0],A[2])==='retrait'&&motifFor(A[1],A[2])==='remboursement'&&motifFor(A[0],A[3])==='epargne');
  await test('échéances : fins de mois et fréquence',()=>dueDates({debut:'2026-01-31',frequence:1},'2026-03-31').join()==='2026-01-31,2026-02-28,2026-03-31'&&dueDates({debut:'2026-01-05',frequence:3},'2026-12-31').length===4);
  await test('échéance déjà traitée non reproposée',()=>pending([{id:'r',debut:'2026-01-05',frequence:1}],'2026-02-10',id=>id==='rec:r:2026-01').length===1);
  await test('ratio figé après clôture',()=>{const rev=(m,x,c)=>({type:'revenu',montant:x,compte:c,date:m+'-02'});
    const ops=[rev('2026-01',2400,'a'),rev('2026-01',1600,'b')],c=close(A,ops,'2026-01');
    ops.push(rev('2026-01',9999,'b'));return c.r===0.6&&ratios(A,ops,[c])('2026-01')===0.6&&closingError('2026-03',[...ops,rev('2026-02',1,'a')],[c],'2026-12')!==null});
  await test('périodes',()=>period('2026-05','trimestre').join()==='2026-04,2026-05,2026-06'&&period('2026-05','annee').length===12);
}
