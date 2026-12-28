export const SPACES=[
['accueil','🏠','Accueil','Votre vue d’ensemble arrivera en phase 3.'],
['finances','💶','Finances','Comptes, opérations et balance arriveront en phase 4.'],
['courses','🛒','Courses','Liste, repas et recettes arriveront en phase 5.'],
['projets','🎯','Projets','Vos objectifs arriveront en phase 6.'],
['sorties','🧳','Sorties','Voyages et sorties arriveront en phase 7.'],
['animaux','🐈','Animaux','Les fiches de vos chats arriveront en phase 8.'],
['assistant','💡','Assistant','Les conseils locaux arriveront en phase 9.'],
['parametres','⚙️','Paramètres','Vérifiez ici que cet appareil est prêt.']];
export const resolve=hash=>{const id=hash.replace(/^#\/?/,'');return id==='plus'||SPACES.some(s=>s[0]===id)?id:'accueil'};
