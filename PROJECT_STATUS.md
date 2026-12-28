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
