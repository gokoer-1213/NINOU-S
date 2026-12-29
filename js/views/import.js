import {el,card,select,action,status} from '../ui/components.js';
import {euro} from '../domain/money.js';
import {day} from '../domain/dates.js';
import {motifFor} from '../domain/validation.js';
import {decode,parseStatement,looksLike} from '../domain/statement.js';
export function importView(store,cats){
  const accounts=store.all('compte').filter(a=>!a.archive),out=status(),preview=el('div');
  const target=select('Compte concerné',accounts.map(a=>[a.id,a.nom]),accounts.find(a=>a.titulaire==='C')?.id);
  const input=el('input',{type:'file',ariaLabel:'Relevé CSV ou OFX'});
  const read=action('Lire le relevé',out,async()=>{
    preview.replaceChildren();
    if(!input.files[0])throw Error('Choisissez un fichier.');
    const id=target.input.value,account=accounts.find(a=>a.id===id),ops=store.all('op');
    const lines=parseStatement(decode(await input.files[0].arrayBuffer()));
    for(const l of lines)l.id=await store.importId(id,l.key);
    const fresh=lines.filter(l=>!store.get(l.id));
    const taken=[],others=accounts.filter(a=>a.id!==id);
    const items=fresh.map(line=>{
      const twin=looksLike(line,id,ops.filter(o=>!taken.includes(o.id)));
      if(twin)taken.push(twin.id);
      const known=ops.find(o=>o.libelle===line.libelle&&o.categorie);
      const options=[['ignorer','Ne pas importer'],...(line.montant<0?[['depense','Dépense']]:[['revenu','Revenu'],['avoir','Remboursement reçu']]),
        ...others.map(a=>['t:'+a.id,(line.montant<0?'Transfert vers ':'Transfert depuis ')+a.nom])];
      if(line.montant>0)options.unshift(['','À préciser…']);
      const kind=select('Nature',options,twin?'ignorer':line.montant<0?'depense':'');
      const cat=select('Catégorie',[...new Set([...(line.montant<0?cats.depense:[...cats.revenu,...cats.depense]),known?.categorie].filter(Boolean))].map(c=>[c,c]),known?.categorie||(line.montant<0?'Autres':cats.revenu[0]));
      preview.append(card(`${day(line.date)} · ${euro(line.montant)}`,el('p',{textContent:line.libelle}),
        ...(twin?[el('p',{textContent:'⚠️ Doublon possible : une saisie de même montant existe. Laissée de côté par défaut.'})]:[]),kind.node,cat.node));
      // Sur le compte commun, il faut dire à qui est le revenu
      const names=store.get('reglages')||{},who=account.titulaire==='C'&&line.montant>0?select('Si revenu : de qui ?',[['','À préciser…'],['P1',names.prenom1||'Partenaire 1'],['P2',names.prenom2||'Partenaire 2'],['C','Le foyer']],''):null;
      if(who)preview.lastChild.append(who.node);
      return {line,kind,cat,who};
    });
    preview.append(action('Importer',out,async()=>{
      if(items.some(i=>!i.kind.input.value))throw Error('Précisez la nature de chaque entrée d’argent.');
      if(items.some(i=>i.kind.input.value==='revenu'&&i.who&&!i.who.input.value))throw Error('Indiquez de qui vient chaque revenu reçu sur le compte commun.');
      let n=0;
      for(const {line,kind,cat,who} of items){
        const v=kind.input.value;if(v==='ignorer')continue;
        const op={kind:'op',date:line.date,montant:Math.abs(line.montant),libelle:line.libelle.slice(0,100),compte:id,origine:'import'};
        if(v.startsWith('t:')){
          const other=accounts.find(a=>a.id===v.slice(2)),[from,to]=line.montant<0?[account,other]:[other,account];
          Object.assign(op,{type:'transfert',compte:from.id,vers:to.id,motif:motifFor(from,to)});
        }else{
          Object.assign(op,{type:v,categorie:cat.input.value});
          if(v==='revenu')op.de=who?who.input.value:account.titulaire;
          else op.benef=account.titulaire==='C'?'F':account.titulaire;
        }
        await store.save(line.id,op);n++;
      }
      preview.replaceChildren();input.value='';
      return `${n} opération(s) importée(s).`;
    }));
    return `${lines.length} ligne(s) lue(s), ${lines.length-fresh.length} déjà importée(s). Rien n’est encore enregistré.`;
  });
  return card('Importer un relevé',el('p',{textContent:'BoursoBank : ouvrez le compte, choisissez la période, puis exportez en OFX (conseillé) ou CSV. Supprimez le fichier après l’import : il n’est pas chiffré.'}),target.node,input,read,out,preview);
}
