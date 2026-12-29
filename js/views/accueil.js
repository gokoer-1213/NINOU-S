import {el,card,status} from '../ui/components.js';
import {calendar} from '../ui/calendar.js';
import {iso} from '../domain/dates.js';
import {agenda} from '../domain/events.js';
import {shrink} from './animaux.js';
import * as bio from '../core/bio.js';
export function home(store,db){
  const box=el('div'),state={month:iso(new Date()).slice(0,7),day:null},promo=el('div');
  const draw=()=>{
    const photo=store.get('photo')?.data,out=status();
    const input=el('input',{type:'file',accept:'image/*',className:'hidden-input'});
    input.onchange=async()=>{try{await store.save('photo',{kind:'photo',data:await shrink(input.files[0])});draw()}catch{out.textContent='Photo non lisible.'}};
    box.replaceChildren(promo,
      el('div',{className:'couple'},...(photo?.startsWith('data:image/jpeg;')?[el('img',{src:photo,alt:'Notre photo'})]:[]),
        el('label',{className:'button'},photo?'Changer la photo':'📷 Ajouter notre photo',input)),out,
      card('Notre calendrier',calendar(state,m=>agenda(store,m),draw)));
  };
  draw();
  Promise.all([db.meta('bio'),store.vaultId()]).then(([entry,vault])=>{
    if(bio.supported()&&entry?.vault!==vault)promo.append(card('Ouvrir avec Face ID ou Touch ID',el('p',{textContent:'Activez-le une fois pour ne plus saisir la phrase sur cet appareil.'}),el('a',{className:'button',href:'#/parametres',textContent:'Activer'})));
  });
  return box;
}
