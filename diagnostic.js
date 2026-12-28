import {el,card,button} from './ui/components.js';
const NAME='test-ourlife.ourlife';
const makeFile=()=>new File([JSON.stringify({format:'ourlife-test',date:new Date().toISOString()})],NAME,{type:'application/octet-stream'});
export function diagnostic(){
  const out=el('p',{className:'status',role:'status'});
  const say=text=>{out.textContent=text};
  const download=()=>{
    const a=el('a',{href:URL.createObjectURL(makeFile()),download:NAME});
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
    say('Téléchargement demandé. Vérifiez dans Fichiers ou Téléchargements.');
  };
  const share=async()=>{
    const files=[makeFile()];
    if(!navigator.canShare?.({files}))return say('Partage non disponible ici : utilisez « Télécharger ».');
    try{await navigator.share({files});say('Partage terminé.')}catch(e){say('Partage annulé ou refusé ('+e.name+').')}
  };
  const input=el('input',{type:'file',ariaLabel:'Relire le fichier factice'});
  input.onchange=async()=>{
    try{const data=JSON.parse(await input.files[0].text());
      if(data.format!=='ourlife-test')throw 0;
      say('Fichier relu correctement, créé le '+new Date(data.date).toLocaleString('fr-FR')+'.');
    }catch{say('Ce n’est pas le fichier factice. Choisissez '+NAME+'.')}
    input.value='';
  };
  const persist=async()=>{
    try{const ok=await navigator.storage.persist();say(ok?'Stockage persistant accordé.':'Stockage persistant non accordé par ce navigateur.')}
    catch{say('Ce navigateur ne permet pas la demande.')}
  };
  return card('Tests de cet appareil (aucune donnée réelle)',
    button('Partager un fichier factice',share),button('Télécharger',download),
    el('p',{textContent:'Puis relisez-le :'}),input,
    button('Demander le stockage persistant',persist),out);
}
