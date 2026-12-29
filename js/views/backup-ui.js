import {el,card,button,field,action,status} from '../ui/components.js';
export function restoreCard(store,after){
  const out=status(),secret=field('Phrase ou clé de secours du fichier');
  const input=el('input',{type:'file',ariaLabel:'Fichier de sauvegarde'}),confirmBox=el('div');
  const check=action('Vérifier la sauvegarde',out,async()=>{
    confirmBox.replaceChildren();
    if(!input.files[0])throw Error('Choisissez d’abord un fichier.');
    const b=await store.readBackup(await input.files[0].text(),secret.input.value);
    confirmBox.append(el('p',{textContent:`Sauvegarde du ${new Date(b.date).toLocaleString('fr-FR')}, ${b.records.length} fiche(s). Elle remplacera TOUT le contenu de cet appareil et sa phrase secrète sera celle du fichier.`}),
      action('Remplacer les données',out,async()=>{await store.restore(b);after()}));
    return 'Fichier valide. Rien n’a encore été modifié.';
  });
  return card('Restaurer une sauvegarde',el('p',{textContent:'La synchronisation sera désactivée sur cet appareil. En la réactivant, les changements plus récents des autres appareils reviendront.'}),input,secret.node,check,confirmBox,out);
}
export function backupCard(store,db){
  const out=status();
  const make=async()=>new File([await store.backup()],`ourlife-${new Date().toISOString().slice(0,10)}.ourlife`,{type:'application/octet-stream'});
  let file=null;
  const ready=el('div');
  const prepare=action('Préparer la sauvegarde',out,async()=>{
    file=await make();
    const saved=()=>db.setMeta('lastBackup',Date.now());
    const download=button('Télécharger',()=>{const a=el('a',{href:URL.createObjectURL(file),download:file.name});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);saved()});
    ready.replaceChildren(download);
    if(navigator.canShare?.({files:[file]}))ready.append(action('Partager ou enregistrer',out,async()=>{await navigator.share({files:[file]});await saved();return 'Sauvegarde partagée.'}));
    return 'Fichier chiffré prêt. Vérifiez qu’il est bien enregistré.';
  });
  return card('Sauvegarde chiffrée',prepare,ready,out);
}
