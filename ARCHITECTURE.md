# OUR LIFE : structure, fichiers et dépendances

Ce fichier fait référence pour la structure du projet. La colonne « Phase » indique quand le fichier est créé.

## 1. Dépendances

| Type | Contenu |
|---|---|
| Bibliothèques dans l'application | **Aucune** |
| Services externes au fonctionnement | **Aucun** |
| Fonctions du navigateur | IndexedDB, Web Crypto, Service Worker, Cache, StorageManager, Canvas, SVG, File/Blob, Clipboard |
| Publication | un compte GitHub gratuit (GitHub Pages) |
| Essai sur ordinateur (facultatif) | Python, avec `python -m http.server 8000` |
| Navigateurs visés | versions récentes de Chrome, Edge, Firefox et Safari |

Si une bibliothèque devenait nécessaire (lecture Excel, Argon2id), elle serait copiée dans le projet, avec version notée, après votre accord.

## 2. Fichiers

### Racine
| Fichier | Rôle | Phase |
|---|---|---|
| index.html | page unique, politique de sécurité | 2a |
| manifest.webmanifest | installation | 2a |
| sw.js | hors ligne et mises à jour | 2a |
| .nojekyll | publication des fichiers sans transformation | 2a |
| assets/icons/ (192, 512, iOS) | icônes d'installation | 2a |
| README, ARCHITECTURE, SECURITY, COUVERTURE, PROJECT_STATUS (.md) | documentation | 1 |

### css/
| Fichier | Rôle | Phase |
|---|---|---|
| tokens.css | couleurs, thème clair/sombre | 2a |
| base.css | mise en page responsive | 2a |
| components.css | cartes, boutons, formulaires, animations | 2a |
| views.css | styles propres aux écrans | 2a, complété ensuite |

### js/ (démarrage) et js/core/
| Fichier | Rôle | Phase |
|---|---|---|
| app.js | démarrage | 2a |
| router.js | navigation | 2a |
| pwa.js | service worker, installation, mises à jour | 2a |
| core/crypto.js | clés, chiffrement | 2b |
| core/db.js | accès IndexedDB | 2b |
| core/store.js | données en mémoire, enregistrement, mise à jour des écrans | 2b |
| core/session.js | verrouillage | 2b |
| core/backup.js | sauvegarde et restauration | 2b |
| core/migrations.js | évolution du format des données | 2b |
| core/merge.js | fusion entre appareils | 4c |
| core/csv.js | import et export CSV | 4c |
| core/media.js | photos réduites, métadonnées supprimées | 8 |

### js/domain/ (calculs purs, testables)
| Fichier | Rôle | Phase |
|---|---|---|
| money.js, dates.js | centimes, dates, début de semaine | 2b |
| validation.js | saisies et doublons | 2b |
| accounts.js | types d'opérations, soldes | 3 |
| closure.js | clôtures, moyenne sur 3 mois, historique | 4b |
| recurrence.js | revenus et charges récurrents, échéances | 4b |
| split.js | répartition proportionnelle | 4b |
| balance.js | qui doit combien | 4b |
| budget.js | budgets, prévu et réel | 4b |
| savings.js | épargne, taux, projections | 4c |
| recipes.js | portions, unités, liste de courses | 5 |
| goals.js | progression des projets | 6 |
| insights.js | alertes, conseils, bilans | 9 |

### js/ui/ et js/views/
| Fichier | Rôle | Phase |
|---|---|---|
| ui/components.js | cartes, fenêtres, confirmations, états vides | 2a |
| ui/forms.js | formulaires | 2b |
| ui/charts.js | graphiques SVG | 3 |
| ui/calendar.js | vue calendrier | 7 |
| views/parametres.js | réglages, sécurité, sauvegardes | 2b |
| views/dashboard.js | accueil | 3 |
| views/finances.js | finances (découpé si plus de 300 lignes) | 4a |
| views/courses.js | courses, repas, recettes | 5 |
| views/projets.js | projets | 6 |
| views/voyages.js | voyages et sorties | 7 |
| views/animaux.js | animaux | 8 |
| views/assistant.js | assistant | 9 |
| views/fusion.js | aperçu, conflits, historique des fusions | 4c |

### Démonstration et tests
| Fichier | Rôle | Phase |
|---|---|---|
| js/demo/demo-data.js | données fictives, complétées à chaque module | 3 |
| tests/tests.html, tests/run.js | lancement des tests | 2a |
| tests/money, crypto, backup (.test.js) | fondations | 2b |
| tests/accounts, split, balance, merge (.test.js) | finances | 4 |
| tests/recipes.test.js | quantités | 5 |
| tests/MOBILE.md | liste de contrôle sur téléphone | 2a |

## 3. Règles de dépendance

| Dossier | Peut utiliser |
|---|---|
| domain | domain |
| core | core, domain |
| ui | ui, domain (formats) |
| views | domain, ui, core |
| app, router | tous |

## 4. Données enregistrées

comptes, opérations, catégories, récurrences, budgets, clôtures, articles et listes de courses, recettes, repas, projets, affectations d'épargne, sorties et voyages, animaux, soins, photos, réglages, journal des fusions, conflits.

Chaque fiche porte : `id`, `type`, `schema`, `rev` (identifiant de version), `ancetres` (50 versions précédentes au plus), `modifieLe`, `appareil`, `supprime`.

## 5. Modèle financier

### Comptes
`titulaire` : P1, P2 ou Foyer. `nature` : courant, épargne, espèces ou titres-restaurant.
Le « payeur » se déduit du titulaire. Sur un compte du foyer, « carte utilisée par » est une simple information.

### Opérations
| Type | Effet sur les soldes | Revenu ou dépense ? |
|---|---|---|
| revenu | + un compte | revenu |
| dépense | - un compte | dépense |
| avoir (remboursement d'un magasin, d'une mutuelle) | + un compte | diminue la dépense liée |
| transfert | - source, + destination | ni l'un ni l'autre |
| ajustement (correction de solde) | + ou - | ni l'un ni l'autre |

Un transfert est une seule fiche, avec un motif : contribution au commun, retrait du commun, remboursement entre partenaires, épargne, retrait d'épargne, cadeau, autre.

Autres champs : `bénéficiaire` (Foyer, P1, P2), `part P1` facultative (dépense commune), date d'achat et date de débit, mois de rattachement, caractère exceptionnel, « compte dans la répartition » (revenus), opération liée (avoir), origine (récurrence, import).

### Une seule source pour chaque montant
- Les dépenses d'animaux, de voyages et de courses sont des opérations étiquetées, jamais des copies.
- Cocher une liste de courses ne crée une dépense que sur demande, une seule fois par liste.
- L'argent d'un projet est une affectation d'une épargne existante, pas un nouveau mouvement. On ne peut pas affecter plus que l'épargne disponible.

### Balance (positif : P2 doit à P1)
Apport de chaque partenaire (« le commun » = comptes du foyer) :

| Situation | Apport |
|---|---|
| transfert de son compte vers le commun | + |
| transfert du commun vers son compte | - |
| remboursement versé à l'autre | + pour le payeur, - pour le receveur |
| dépense du foyer payée avec son compte | + |
| dépense personnelle payée par le commun | - |
| revenu du foyer reçu sur son compte | - |
| son revenu versé sur le commun | + |
| avoir | effet inverse de la dépense liée |

Cadeaux, épargne entre ses propres comptes et mouvements internes au commun : sans effet.

```
balance = somme par mois (apport P1 - ratio P1 du mois x apports des deux)
        + ajustement des parts particulières : (ratio P1 - part P1 choisie) x montant
        + achats personnels de P2 payés par P1
        - achats personnels de P1 payés par P2
```
Hypothèse : l'argent restant sur le commun appartient à chacun selon le ratio du mois où il a été versé.

### Répartition et clôture
- À la clôture du mois M : moyenne des revenus retenus de M-2, M-1 et M, par partenaire. Le ratio obtenu est figé pour M.
- Avant la clôture : ratio provisoire calculé sur les 3 derniers mois clôturés (ou saisi à la main au démarrage).
- Moins de 3 mois disponibles : moyenne des mois existants. Les mois antérieurs à l'usage de l'application ne comptent pas pour zéro.
- L'historique conserve les revenus retenus, le ratio, la date et les totaux du moment.
- Les clôtures se font dans l'ordre. Réouvrir un mois demande un motif, garde l'ancienne version et signale les mois suivants à revoir.
- Une opération ajoutée dans un mois clos modifie les soldes et la balance, pas le ratio ; le mois est marqué « ajusté après clôture ».

## 6. Fusion entre deux appareils

### Mise en place
Le second appareil **restaure** un fichier du premier : même identifiant de coffre, mêmes comptes et catégories. La fusion refuse un fichier d'un autre coffre.

« Fusionner » (ajouter les nouveautés) et « Restaurer » (tout remplacer) sont deux boutons distincts.

### Identifiants et doublons
| Cas | Traitement |
|---|---|
| saisie manuelle | `id` aléatoire unique |
| échéance récurrente | `id` = récurrence + période : les deux appareils créent la même fiche |
| clôture | `id` = mois |
| ligne CSV | empreinte (compte, date, montant, libellé, rang) |
| même achat saisi par les deux | signalé « doublon possible » (même montant et compte, dates à 2 jours près) ; vous décidez |

### Décision pour chaque fiche
| Situation | Résultat |
|---|---|
| même `rev` | rien |
| absente localement | ajoutée |
| la version locale est un ancêtre de celle reçue | mise à jour |
| la version reçue est un ancêtre de la locale | locale conservée |
| aucune des deux | **conflit**, vous choisissez |
| suppression contre modification | **conflit** |

L'horloge ne désigne jamais de gagnant. En cas d'historique trop court, on obtient un conflit, pas un écrasement.

### Suppressions
La fiche reste, marquée supprimée, avec son contenu : elle peut être rétablie. Un compte ou une catégorie déjà utilisés sont archivés, pas supprimés.

### Déroulement
1. Lire, déchiffrer et valider tout le fichier.
2. Afficher ajouts, mises à jour, suppressions, conflits, doublons possibles et soldes avant/après.
3. Attendre votre confirmation.
4. Créer un instantané chiffré de l'état actuel.
5. Écrire en une seule transaction.
6. Inscrire la fusion au journal (date, appareil source, comptes, décisions).

Tant qu'un conflit n'est pas tranché, seule la version locale est comptée (une fois), la version reçue est conservée à part et la clôture du mois est bloquée. La décision crée une version qui descend des deux, pour ne pas être redemandée sur l'autre appareil.

Importer deux fois le même fichier ne change rien. Annuler la dernière fusion restaure l'instantané, avec avertissement si des saisies ont suivi.

**Limite :** une opération présente sur un seul appareil, perdu avant tout export, est perdue.

## 7. GitHub Pages et hors ligne

- Adresse de type `https://compte.github.io/our-life/`. Dépôt public avec l'offre gratuite.
- Chemins **relatifs** partout (`./`), y compris `start_url`, `scope` et l'enregistrement du service worker. Respect des majuscules.
- Navigation par `#/finances` : aucune erreur 404 au rechargement.
- Service worker : liste complète des fichiers mise en cache à l'installation, en contournant le cache HTTP ; nom de cache versionné et préfixé `ourlife-` ; nouvelle version activée après confirmation.
- Android (Chrome) : menu, « Installer l'application ».
- iPhone (Safari) : Partager, « Sur l'écran d'accueil ». **Installer avant de saisir** : l'application installée et Safari ne partagent pas leurs données. Supprimer l'icône peut effacer les données.
- Hors ligne : après un premier chargement complet en ligne.
- Quotidien : aucun CDN, police du système, icônes incluses. Internet ne sert qu'à installer, mettre à jour et, selon votre méthode, transférer les fichiers.
- Ne déposez **jamais** de sauvegarde ni de CSV dans le dépôt public.

## 8. Tests avant de clore la phase 2a

| N° | Test | Réussite | Où |
|---|---|---|---|
| 1 | publication en sous-dossier | aucune erreur 404, console sans erreur | ordinateur |
| 2 | chemins | aucun chemin commençant par `/` | tests.html |
| 3 | 8 espaces, rechargement, bouton retour | bon écran à chaque fois | tous |
| 4 | installation | icône, nom, plein écran | Android, iPhone |
| 5 | mode avion, application fermée puis rouverte | les 8 espaces s'affichent | tous |
| 6 | mise à jour | proposée, appliquée après accord, sans mélange de versions | tous |
| 7 | réseau | aucune requête vers un autre domaine | ordinateur |
| 8 | CSP | aucun blocage des fichiers de l'application | ordinateur |
| 9 | affichage de 360 px à grand écran, portrait et paysage | ni débordement ni bouton masqué | tous |
| 10 | zones tactiles d'au moins 44 px, clavier, thème sombre, animations réduites | lisible et utilisable | tous |
| 11 | export puis relecture d'un fichier **factice** | fichier retrouvé et relu | Android, iPhone |
| 12 | stockage persistant | réponse du navigateur affichée | tous |

La phase est terminée quand les 12 tests passent sur vos appareils. Je ne peux pas tester vos téléphones à votre place.
Le test 11 vérifie tôt un risque : le partage d'une extension inconnue comme `.ourlife` peut être refusé par certains navigateurs ; l'extension sera alors adaptée.
