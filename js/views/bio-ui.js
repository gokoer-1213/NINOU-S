import {el,card,button,field,action,status} from '../ui/components.js';
import * as bio from '../core/bio.js';
export function bioCard(store,db){
  const out=status(),zone=el('div');
  const draw=async()=>{
    const [entry,vault]=[await db.meta('bio'),await store.vaultId()];
    zone.replaceChildren();
    if(!bio.supported())return zone.append(el('p',{textContent:'Non disponible sur ce navigateur.'}));
    if(entry?.vault===vault)return zone.append(el('p',{textContent:'Activé sur cet appareil.'}),
      action('Désactiver',out,async()=>{await db.setMeta('bio',null);await draw();return 'Désactivé. Vous pouvez aussi supprimer la clé d’accès « Our Life » dans l’app Mots de passe.'}));
    const phrase=field('Phrase secrète');
    zone.append(el('p',{textContent:'Attention : toute personne qui connaît le code de cet appareil peut aussi ouvrir l’application.'}),phrase.node,
      action('1. Vérifier la phrase',out,async()=>{
        const raw=await store.rawKeyFrom(phrase.input.value);phrase.input.value='';
        let made;
        const finish=async secret=>{await db.setMeta('bio',await bio.protect(secret,raw,made,vault));raw.fill(0);await draw();return 'Face ID activé. La phrase reste valable.'};
        zone.replaceChildren(action('2. Activer avec Face ID',out,async()=>{
          made=await bio.register();
          if(made.secret)return finish(made.secret);
          zone.replaceChildren(action('3. Confirmer avec Face ID',out,async()=>finish(await bio.secretFor(made))));
          return 'Encore une confirmation.';
        }));
        return '';
      }));
  };
  draw();
  return card('Face ID / Touch ID',zone,out);
}
