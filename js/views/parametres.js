import {card,field,action,status} from '../ui/components.js';
import {bioCard} from './bio-ui.js';
import {fusionCards} from './fusion.js';
import {backupCard,restoreCard} from './backup-ui.js';
export function parametres(store,db,rerender){
  const p=store.get('reglages')||{},a=field('Prénom 1','text'),b=field('Prénom 2','text'),out=status();
  a.input.value=p.prenom1||'';b.input.value=p.prenom2||'';
  const old=field('Phrase actuelle ou clé de secours'),next=field('Nouvelle phrase'),o2=status();
  return [
    card('Vos prénoms',a.node,b.node,action('Enregistrer',out,async()=>{await store.save('reglages',{type:'reglages',prenom1:a.input.value.trim().slice(0,40),prenom2:b.input.value.trim().slice(0,40)});return 'Enregistré.'}),out),
    bioCard(store,db),backupCard(store,db),...fusionCards(store,db),restoreCard(store,rerender),
    card('Phrase secrète',old.node,next.node,action('Changer la phrase',o2,async()=>{await store.changePhrase(old.input.value,next.input.value);old.input.value=next.input.value='';return 'Phrase changée. Les anciennes sauvegardes gardent l’ancienne.'}),o2)
  ];
}
