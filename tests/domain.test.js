import {share,ratio,partnerBalance} from '../js/domain/balance.js';
import {balanceOf,indicators} from '../js/domain/accounts.js';
import {parseAmount,validDate,motifFor} from '../js/domain/validation.js';
import {dueDates,pending} from '../js/domain/recurrence.js';
import {close,ratios,closingError} from '../js/domain/closure.js';
import {parseStatement,looksLike} from '../js/domain/statement.js';
import {planMerge,resolve} from '../js/domain/merge.js';
import {toCsv} from '../js/domain/export.js';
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
  await test('relevé OFX',()=>{const [x]=parseStatement('<STMTTRN><DTPOSTED>20261203<TRNAMT>-42.50<FITID>A1<NAME>CARTE TEST</STMTTRN>');return x.date==='2026-12-03'&&x.montant===-4250&&x.key==='A1|1'});
  await test('relevé CSV, deux formats',()=>{const a=parseStatement('dateOp;dateVal;label;category;amount\n2026-12-03;2026-12-03;"CARTE; TEST";x;-1 042,50')[0];
    const b=parseStatement('Date Opération;Libellé;Solde;Solde\n03/12/2026;VIR;300,00;999.00')[0];return a.montant===-104250&&a.libelle==='CARTE; TEST'&&b.montant===30000&&b.date==='2026-12-03'});
  await test('deux achats identiques restent distincts',()=>{const l=parseStatement('date;label;amount\n2026-12-03;CAFE;-2,00\n2026-12-03;CAFE;-2,00');return l[0].key!==l[1].key});
  await test('saisie manuelle reconnue comme doublon',()=>!!looksLike({date:'2026-01-11',montant:30000},'c',[tr(30000,'a','c')]));
  const v=(rev,ancetres,montant,extra)=>({id:'x',kind:'op',rev,ancetres,montant,...extra});
  await test('fusion : ajout, mise à jour, version plus ancienne',()=>planMerge([],[v('1',[],1)]).add.length===1&&planMerge([v('1',[],1)],[v('2',['1'],2)]).update.length===1&&Object.values(planMerge([v('2',['1'],2)],[v('1',[],1)])).every(l=>!l.length));
  await test('fusion : modifications ou suppression concurrentes = conflit',()=>planMerge([v('2',['1'],2)],[v('3',['1'],3)]).conflicts.length===1&&planMerge([v('2',['1'],2)],[v('3',['1'],2,{supprime:true})]).conflicts.length===1);
  await test('fusion : même contenu, pas de conflit',()=>planMerge([v('a',[],5)],[v('b',[],5)]).converge[0].rev==='b');
  await test('fusion : un conflit tranché ne revient pas',()=>{const c={local:v('2',['1'],2),remote:v('3',['1'],3)},r=resolve(c,true,'4');return planMerge([c.remote],[r]).update.length===1&&planMerge([r],[c.remote]).conflicts.length===0});
  await test('export CSV : formules neutralisées',()=>toCsv([{date:'2026-01-01',type:'depense',montant:100,libelle:'=1+1'}],[]).includes('"\'=1+1"'));
  await test('périodes',()=>period('2026-05','trimestre').join()==='2026-04,2026-05,2026-06'&&period('2026-05','annee').length===12);
}
