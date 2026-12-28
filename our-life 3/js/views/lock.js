import {el,card,button,field,action,status} from '../ui/components.js';
import {newRecoveryCode} from '../core/crypto.js';
import {checkPhrase} from '../core/store.js';
import {restoreCard} from './backup-ui.js';
export async function lockScreen(view,store,after){
  const out=status();
  if(await store.exists()){
    const secret=field('Phrase secrète ou clé de secours'),next=el('div');
    const go=action('Déverrouiller',out,async()=>{
      const used=secret.input.value;
      if(await store.unlock(used)==='pass')return after();
      const fresh=field('Nouvelle phrase secrète');
      next.replaceChildren(fresh.node,action('Enregistrer la nouvelle phrase',out,async()=>{await store.changePhrase(used,fresh.input.value);after()}));
      return 'Clé de secours acceptée. Choisissez une nouvelle phrase.';
    });
    secret.input.onkeydown=e=>{if(e.key==='Enter')go.click()};
    view.replaceChildren(el('h1',{textContent:'Our Life est verrouillée'}),card('Ouvrir',secret.node,go,next,out));
    return;
  }
  const a=field('Phrase secrète (5 mots au moins)'),b=field('Répétez la phrase'),step=el('div');
  const start=action('Continuer',out,async()=>{
    const phrase=a.input.value;
    checkPhrase(phrase);
    if(phrase.normalize('NFC')!==b.input.value.normalize('NFC'))throw Error('Les deux phrases sont différentes.');
    const code=newRecoveryCode(),again=field('Recopiez les 4 derniers caractères de la clé','text');
    step.replaceChildren(el('p',{textContent:'Clé de secours, affichée une seule fois. Notez-la sur papier :'}),el('p',{className:'code',textContent:code}),again.node,
      action('Créer le coffre',out,async()=>{
        if(again.input.value.trim().toUpperCase()!==code.slice(-4))throw Error('Ces caractères ne correspondent pas.');
        await store.create(phrase,code);
        await navigator.storage?.persist?.().catch(()=>{});
        after();
      }));
    return '';
  });
  view.replaceChildren(el('h1',{textContent:'Créer votre coffre'}),
    card('Nouveau coffre',el('p',{textContent:'Sans la phrase ni la clé de secours, vos données seront perdues.'}),a.node,b.node,start,step,out),
    el('p',{textContent:'Second appareil ? Ne créez pas de coffre : restaurez la sauvegarde du premier.'}),restoreCard(store,after));
}
