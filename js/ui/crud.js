import {el,card,button,field,select,check,action,status} from './components.js';
import {parseAmount,validDate} from '../domain/validation.js';
// champs : [clé, libellé, type, options]
export function editor(store,kind,fields,item,done){
  const out=status(),controls=fields.map(([key,label,type,options])=>{
    const v=item[key];let c;
    if(type==='select')c=select(label,options,v);
    else if(type==='check')c=check(label,v);
    else if(type==='area'){const t=el('textarea',{rows:3,value:v||''});c={input:t,node:el('label',{className:'field'},label,t)}}
    else{c=field(label,type==='date'?'date':'text');c.input.value=type==='money'?(v?String(v/100).replace('.',','):''):v||''}
    return [key,type,c];
  });
  return card(item.id?'Modifier':'Ajouter',...controls.map(x=>x[2].node),action('Enregistrer',out,async()=>{
    const value={...item,kind};
    for(const [key,type,c] of controls){
      const raw=type==='check'?c.input.checked:c.input.value.trim();
      value[key]=type==='money'?(raw?parseAmount(raw):0):type==='date'&&raw?validDate(raw):raw;
    }
    if(!value[fields[0][0]])throw Error(fields[0][1]+' : champ obligatoire.');
    if(value.lien&&!/^https:\/\/[^\s@]+$/.test(value.lien))throw Error('Le lien doit commencer par https://');
    await store.save(item.id||crypto.randomUUID(),value);done();
  }),button('Fermer',done),...(item.id?[button('Supprimer',async()=>{if(!confirm('Supprimer définitivement de la liste ?'))return;await store.save(item.id,{...store.get(item.id),supprime:true});done()})]:[]),out);
}
