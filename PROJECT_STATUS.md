# OUR LIFE : état du projet

Dernière mise à jour : 28/12/2026

## Terminé
- Phase 1 : analyse et architecture
- Audit technique (fusion, chiffrement, hébergement, modèle financier, tests)
- Formule de balance vérifiée sur 9 cas (script d'essai, pas le code de l'application)

## En cours
- Accord pour démarrer la phase 2a

## Restant
- Phases 2a à 11 (voir README.md, section 7)

## Fichiers créés
- README.md
- ARCHITECTURE.md
- SECURITY.md
- COUVERTURE.md
- PROJECT_STATUS.md

## Décisions (principe général validé ; choix recommandés retenus, modifiables)
| Sujet | Proposition | État |
|---|---|---|
| Langage | JavaScript modules + JSDoc, sans compilation | retenu |
| Hébergement | GitHub Pages (code seul), compte dédié avec double authentification | retenu |
| Plusieurs appareils | Fichiers chiffrés avec fusion | retenu |
| Phrase secrète | Une phrase commune + clé de secours imprimée | retenu |
| Base de répartition | Moyenne des revenus des 3 derniers mois, figée à la clôture | retenu |
| Import Excel | Plus tard, CSV d'abord | retenu |
| Comptes d'épargne | Ajoutés comme type de compte | retenu |

## Problèmes connus / limites
- Pas de notification fiable quand l'application est fermée.
- Pas de synchronisation automatique.
- Aucun code de l'application écrit ; aucun test sur appareil.
- Export de fichiers sur téléphone à vérifier en phase 2a (test 11).

## Prochaine étape
Phase 2a : structure, thème, navigation, installation, 12 tests (ARCHITECTURE §8).

## Corrections de l'audit
- Fusion : conflit à trancher au lieu de « la plus récente gagne ».
- Balance : avoirs et parts particulières pris en compte.
- accounts.js avancé en phase 3 (le Dashboard en dépend).

## Interprétations à confirmer avant la phase 4
- Le ratio du mois M inclut les revenus de M.
- Les primes comptent dans la répartition (réglable par revenu).

## Phase 2a (code livré, à valider sur appareils)
Appareils : 2 iPhone, Mac, Windows. Les tests Android ne s'appliquent pas.
Fichiers : voir le zip (dont js/diagnostic.js, ajouté pour les tests 11 et 12, et INSTALLATION.md).
Vérifié ici : syntaxe JavaScript et manifeste seulement. Les 12 tests sont à faire.

## Validation 2a (28/12/2026)
- Publiée : https://gokoer-1213.github.io/NINOU-S/ (17 fichiers vérifiés présents).
- Le couple indique que tout fonctionne sur les 2 iPhone, le Mac et le PC.
- Incident résolu : dossiers perdus à l'envoi par le web ; utiliser GitHub Desktop.
- sw.js en ligne : ourlife-v2 (ou plus). Toute nouvelle livraison devra augmenter ce numéro.

## Prochaine étape
Phase 2b : chiffrement, base locale, verrouillage, sauvegarde et restauration.

## Phase 2b (code livré, à valider sur appareils)
Fait : coffre chiffré, phrase et clé de secours, verrouillage, sauvegarde, restauration, prénoms.
Testé dans Chromium : 16 tests automatiques et une restauration vers un second profil. Safari et iPhone : à tester.
Écarts avec ARCHITECTURE.md : sauvegarde intégrée à core/store.js ; views/lock.js et views/backup-ui.js ajoutés ; diagnostic.js retiré.
Reporté en phase 3 : money.js, dates.js, validation.js, forms.js, migrations.js, export CSV de secours (4c).
Pas encore : attente croissante après essais ratés ; réglage du délai de verrouillage.

## Phase 2b : validée par le couple (« tout est ok », fichiers vérifiés en ligne)

## Phase 3 (code livré, à valider)
Fait : modèle comptes et opérations, balance, tableau de bord, graphiques, filtres, démonstration.
Testé dans Chromium (360 px) : 22 tests verts, démonstration affichée puis effacée.
Écarts : la démonstration reste en mémoire (rien n'est enregistré) au lieu d'une base séparée ; échéances, objectifs et sorties sont des exemples jusqu'aux phases 4, 6 et 7 ; ratio calculé en direct jusqu'à la clôture (4b).
Reporté en 4a : saisie, validation, formulaires. Cache en ligne : ourlife-3.

## Prochaine étape
Phase 4a : comptes, opérations, catégories, revenus. Données réelles seulement après la phase 4.

## Phase 3 : validée par le couple (iPhone et ordinateur)

## Phase 4a (code livré, à valider)
Fait : comptes, soldes, opérations (ajout, modification, suppression, rétablissement), catégories (ajout, retrait), revenus, tableau de bord sur données réelles.
Testé dans Chromium : 24 tests verts et un parcours de saisie complet. iPhone : à tester.
Précisions : la nature d'une fiche est notée « kind » (le champ « type » désigne le type d'opération).
Pas encore : renommer une catégorie, date de débit différé, avoir lié à une dépense précise, corbeille durable (annulation juste après suppression seulement).
Cache en ligne : ourlife-4a. Saisie sur un seul appareil jusqu'à la fusion (4c).

## Prochaine étape
Phase 4b : charges récurrentes, répartition, balance détaillée, clôture mensuelle.

## Ajout demandé avant la 4b : Face ID (code livré, à tester sur iPhone)
Testé dans Chromium avec un capteur simulé. Fichiers : core/bio.js, views/bio-ui.js. Cache : ourlife-4a-faceid.

## Demande à trancher : accès aux banques
Contraire à l'exigence initiale « aucune connexion bancaire automatique ». Proposition : import des relevés (CSV/OFX), sans connexion. En attente de votre choix et du nom de vos banques.

## Banques : import de relevés retenu (pas de connexion). Noms des banques à fournir.

## Phase 4b (code livré, à valider)
Fait : récurrences avec échéances à confirmer, répartition, balance détaillée, clôture avec ratio figé, réouverture du dernier mois clos, historique.
Testé dans Chromium : 27 tests verts et un parcours (saisie, échéance, clôture). iPhone : à tester.
Précisions : avant clôture, le ratio provisoire est celui de la dernière clôture ; sans clôture, moyenne en direct.
Pas encore : budgets par catégorie (à faire en 4c).
Cache en ligne : ourlife-4b.

## Prochaine étape
Phase 4c : épargne et projections, import CSV/OFX, export, fusion entre appareils, budgets par catégorie.

## Banques : BoursoBank (compte commun). Comptes personnels : à fournir.

## Phase 4c, partie 1 : import CSV/OFX (code livré, à valider)
Testé avec des fichiers fictifs seulement ; aucun vrai export BoursoBank essayé. Cache : ourlife-4c1.
Reste de la 4c : export, fusion entre appareils, épargne et projections, budgets par catégorie.

## Phase 4c, partie 2 : fusion et export CSV (code livré, à valider)
Testé dans Chromium : 36 tests verts, fusion dans les deux sens entre deux profils, annulation. iPhone : à tester.
Écarts avec ARCHITECTURE.md §6 : tous les conflits doivent être tranchés avant d'écrire ; journal et instantané propres à chaque appareil ; annulation sur la dernière fusion seulement.
Export : opérations en CSV. Cache : ourlife-4c2.
Reste de la 4c : épargne et projections, budgets par catégorie.

## Phase 4 terminée côté code (à valider) : épargne, projections, budgets par catégorie
## Phase 5 (code livré, à valider)
Fait : liste de courses (ajout, modification, suppression, cochage, historique, copie, export), lien Drive, recettes avec recherche, planning hebdomadaire, génération de liste adaptée aux personnes, budget alimentaire.
Testé dans Chromium : 39 tests verts et un parcours complet. iPhone : à tester.
Limites : une course terminée n'ajoute pas de dépense (saisie ou import bancaire, pour éviter le double) ; le total estimé dépend des prix saisis ; intégration Drive officielle non faite.
Cache : ourlife-5.

## Prochaine étape
Phase 6 : projets et objectifs.

## Phase 6 (code livré, à valider) : projets, affectations d'épargne, progression sur le tableau de bord
## Courses : idées de dîners (14 recettes locales, pas d'IA générative) et suivi manuel de la commande Leclerc
Pas de remplissage automatique du panier : pas d'API publique. Cache : ourlife-6.
Testé dans Chromium uniquement.

## Prochaine étape
Phase 7 : voyages et sorties.

## Phases 7 à 11 (version 1.0 livrée, à valider sur iPhone, Mac et Windows)
7 sorties (liste, calendrier, liens) · 8 animaux (fiches, photo, soins et rappels) · 9 assistant local · 10 attente après essais ratés, instantané de fusion effacé à la restauration, recherche de code à risque · 11 GUIDE.md.
Testé dans Chromium : 44 tests verts et parcours par module. Aucun audit de sécurité indépendant.

## À affiner (demandé au cahier des charges, pas encore fait)
- Choix de la devise et du premier jour de la semaine
- Renommer une catégorie ; date de débit différé ; avoir relié à une dépense
- Budget réel des sorties et dépenses par animal reliés aux opérations
- Prévisions de dépenses et bilans trimestriels ou annuels dans l'assistant
- Réglage du délai de verrouillage ; renouvellement de la clé de données
- Import Excel direct ; mise à jour de COUVERTURE.md et ARCHITECTURE.md

## Version 1.1 (à valider)
Face ID proposé dès l'ouverture, menu déroulant sur téléphone, photo et calendrier sur l'accueil, calendrier des prélèvements dans Finances. Cache : ourlife-1.1.

## En attente d'accord : synchronisation et sauvegarde automatiques
Proposition : dépôt GitHub privé recevant uniquement des fichiers chiffrés. Contraire à l'exigence initiale (pas de synchronisation cloud avant audit) : à confirmer.

## Version 1.2 : synchronisation chiffrée par dépôt GitHub privé (désactivée par défaut)
Testée dans Chromium avec un GitHub simulé : réception, absence de texte en clair, conflit tranché. Jamais essayée avec le vrai GitHub ni sur iPhone.
Limites : application ouverte requise ; décalage d'environ 20 s à 1 min ; le dépôt grossit à chaque envoi.

## Version 1.3 (à valider sur iPhone)
Défauts 1 à 5, 7 et 8 de l'audit corrigés (5 : de façon partielle, la synchro est désactivée à la restauration).
Testé dans Chromium : 47 tests, mise à niveau d'une base 1.2, synchronisation simulée. Restent ouverts : défauts 6, 9, 10.

## Décisions V2 (29/12/2026)
Tout gratuit ; tout partagé entre les deux, protégé de l'extérieur. V2 non commencée.
