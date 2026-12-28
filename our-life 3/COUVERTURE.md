# OUR LIFE : couverture du cahier des charges

**P** = prévu (rien n'est encore développé). **L** = prévu avec une limite. **R** = reporté.

| § | Fonctionnalités | État | Phase | Fichiers principaux | Remarque |
|---|---|---|---|---|---|
| 2 | PWA, hors ligne, modulaire, sans API payante | P | 2a | sw.js, manifest | |
| 3 | 13 exigences de sécurité | P | 2b, 10 | core/ | voir SECURITY.md |
| 3 | synchronisation chiffrée future | R | hors plan | merge.js prépare le format | désactivée |
| 4 | identité visuelle, 8 espaces, mobile | P | 2a | css/, router.js | |
| 5 | revenus, dépenses, fixes, variables, reste à vivre, épargne | P | 3, 4 | domain/ | |
| 5 | soldes, balance, objectifs, budget alimentaire | P | 4 à 6 | dashboard.js | cartes activées avec chaque module |
| 5 | échéances, événements, dernières dépenses, vacances | P | 4, 7 | recurrence.js | |
| 5 | 5 graphiques, filtres mois/trimestre/année | P | 3, 4 | charts.js | |
| 6.1 | 3 comptes, solde initial et calculé, opérations, catégories | P | 4a | accounts.js | plus comptes d'épargne |
| 6.2 | salaires, primes, autres, récurrents et ponctuels | P | 4a, 4b | recurrence.js | |
| 6.3 | charges et abonnements, fréquence, compte payeur | P | 4b | recurrence.js | |
| 6.4 | dépenses variables détaillées, commun ou personnel | P | 4a | forms.js | |
| 6.5 | répartition, revenus variables ou nuls | P | 4b | split.js | |
| 6.6 | balance synthétique et détaillée, sans doublon | P | 4b | balance.js | part modifiable par dépense |
| 6.7 | capacité, taux, dépenses exceptionnelles, projections | P | 4c | savings.js | |
| 7 | liste : ajout, modification, suppression, cochage, prix, total, budget, historique | P | 5 | courses.js | |
| 7 | Drive : ouvrir, copier, exporter, sans identifiants | P | 5 | courses.js | |
| 7 | intégration officielle du Drive | R | à étudier | | dépend de l'enseigne |
| 7 | planning, recettes, portions, liste automatique, recherche | P | 5 | recipes.js | |
| 7 | budget, restant, moyenne hebdomadaire, évolution | P | 5 | budget.js | |
| 8 | projets communs et individuels, priorité, statut, progression | P | 6 | goals.js | |
| 9 | destinations, idées, budgets, notes, liens, réservations, historique, calendrier et liste | P | 7 | calendar.js | |
| 10 | fiches, âge, photo, alimentation, dépenses, vaccins, vétérinaire, traitements, accessoires, budget | P | 8 | animaux.js, media.js | |
| 10 | rappels | L | 8 | recurrence.js | visibles à l'ouverture de l'application |
| 11 | économies, alertes, analyses, prévisions, épargne, repas, sorties, rappels, bilans | P | 9 | insights.js | règles expliquées |
| 11 | interface conversationnelle (facultative) | L | 9 | assistant.js | questions guidées |
| 12 | CSV, export des données, sauvegarde et restauration | P | 2b, 4c | csv.js, backup.js | |
| 12 | import Excel | R | après 4c | | passer par CSV |
| 13 | prénoms, revenus, comptes, catégories, budgets, objectifs, dates, sécurité, devise, début de semaine | P | 2b puis chaque module | parametres.js | devise d'affichage, sans conversion |
| 13 | français, euro, dates françaises | P | 2a | money.js, dates.js | |
| 14 | validation, erreurs, confirmations, états vides, doublons | P | toutes | validation.js, components.js | |
| 14 | tests calculs, sauvegarde, mobile | P | 2b à 10 | tests/ | mobile : contrôle manuel par vous |
| 14 | données fictives effaçables | P | 3 | demo-data.js | base séparée, bandeau « Démonstration » |
| 15, 16 | phases, README, état, instructions pas à pas | P | toutes | | |

## Ajouts de l'audit
| Besoin | Phase | Référence |
|---|---|---|
| fusion, conflits, doublons, suppressions, historique | 2b (format), 4c (écrans) | ARCHITECTURE §6 |
| avoirs, ajustements, motifs de transfert | 3, 4 | ARCHITECTURE §5 |
| moyenne 3 mois figée et historique | 4b | closure.js |
| tests de la phase 2a | 2a | ARCHITECTURE §8 |
| tests de chiffrement et restauration | 2b | SECURITY §11 |

## Bilan
Chaque section fonctionnelle a une phase prévue. Reportés : synchronisation, intégration officielle du Drive, import Excel direct. Limités : rappels et conversation.
