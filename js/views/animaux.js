import {el,card,button,action,status} from '../ui/components.js';
import {editor} from '../ui/crud.js';
import {euro} from '../domain/money.js';
import {iso,day,addMonths} from '../domain/dates.js';
import {indicators} from '../domain/accounts.js';
const PET=[['nom','Nom','text'],['naissance','Date de naissance','date'],['alimentation','Alimentation','area'],['accessoires','Accessoires','area'],['budget','Budget mensuel (€)','money']];
export const nextDate=(date,months)=>{const m=addMonths(date.slice(0,7),months),[y,mm]=m.split('-').map(Number);return `${m}-${String(Math.min(+date.slice(8),new Date(y,mm,0).getDate())).padStart(2,'0')}`};
// Photo réduite à 480 px : le réencodage retire les métadonnées (dont le lieu)
export async function shrink(file){
  const img=await createImageBitmap(file),k=Math.min(1,480/Math.max(img.width,img.height)),c=el('canvas',{width:img.width*k,height:img.height*k});
  c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.8);
}
export function pets(store){
  const box=el('div');
  let edit=null;
  const draw=()=>{
    box.replaceChildren();
    const animals=store.all('animal'),close=()=>{edit=null;draw()};
    if(edit){
      const soin=[['objet','Objet (vaccin, rendez-vous, traitement…)','text'],['animal','Animal','select',animals.map(a=>[a.id,a.nom])],['date','Date','date'],['repeat','Répéter','select',[['0','Non'],['1','Tous les mois'],['3','Tous les 3 mois'],['12','Tous les ans']]],['note','Note','area'],['fait','Déjà fait','check']];
      return box.append(editor(store,edit.kind,edit.kind==='soin'?soin:PET,edit,close));
    }
    const current=iso(new Date()).slice(0,7),spent=indicators(store.all('compte'),store.all('op'),[current]).categories.Animaux||0,budget=animals.reduce((t,a)=>t+(a.budget||0),0);
    box.append(button('+ Ajouter un animal',()=>{edit={kind:'animal'};draw()}),...(animals.length?[button('+ Soin ou rappel',()=>{edit={kind:'soin',date:iso(new Date())};draw()})]:[]),
      card('Dépenses du mois',el('p',{textContent:`${euro(spent)}${budget?' sur '+euro(budget):''} (catégorie « Animaux », tous les animaux)`})));
    for(const a of animals){
      const out=status(),file=el('input',{type:'file',accept:'image/*',ariaLabel:'Photo de '+a.nom});
      file.onchange=async()=>{try{await store.save(a.id,{...a,photo:await shrink(file.files[0])});draw()}catch{out.textContent='Photo non lisible.'}};
      const care=store.all('soin').filter(s=>s.animal===a.id).sort((x,y)=>x.fait-y.fait||x.date.localeCompare(y.date));
      box.append(card(a.nom,...(a.photo?.startsWith('data:image/jpeg;')?[el('img',{className:'pet',src:a.photo,alt:a.nom})]:[]),
        el('p',{textContent:[a.naissance?'Né(e) le '+day(a.naissance):'',a.alimentation,a.accessoires].filter(Boolean).join(' · ')}),file,
        ...care.slice(0,10).map(s=>el('div',{className:'item'+(s.fait?' done':'')},el('span',{textContent:`${day(s.date)} · ${s.objet}`}),
          ...(s.fait?[]:[action('Fait',out,async()=>{
            await store.save(s.id,{...s,fait:true});
            if(+s.repeat)await store.save(`${s.id}:${s.date}`,{...s,id:undefined,rev:undefined,ancetres:[],fait:false,date:nextDate(s.date,+s.repeat)});
            draw();
          })]),button('✎',()=>{edit=s;draw()}))),button('Modifier la fiche',()=>{edit=a;draw()}),out));
    }
  };
  draw();
  return box;
}
