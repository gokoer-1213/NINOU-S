# OUR LIFE : dossier d'architecture (Phase 1)

Statut : **proposition à valider**. Aucun code applicatif n'est encore écrit.

## 1. Analyse du cahier des charges

### Ce qui est au cœur du projet
1. Des calculs financiers justes (comptes, répartition, balance, épargne).
2. La confidentialité : données chiffrées, conservées sur vos appareils.
3. Une saisie rapide sur téléphone. Sans elle, l'application sera vite abandonnée.

### Tensions à connaître avant de commencer
| Demande | Réalité | Réponse proposée |
|---|---|---|
| Deux personnes, plusieurs appareils, pas de cloud | Chaque appareil a sa propre base | Échange de fichiers chiffrés avec fusion |
| Application installable sur téléphone | Il faut une adresse HTTPS | Hébergement statique gratuit du code seul |
| Rappels d'échéances | Sans serveur, pas de notification fiable application fermée | Alertes à l'ouverture, export vers l'agenda (.ics) plus tard |
| Import Excel | Demande une bibliothèque supplémentaire | CSV d'abord (Excel sait enregistrer en CSV) |
| Assistant conversationnel local | Ce ne sera pas une IA libre | Règles explicables et questions guidées |
| Sécurité prévue en phase 10 | Ajouter le chiffrement après coup est risqué | Chiffrement dès la phase 2, audit en phase 10 |

### Manques repérés dans le cahier des charges
- **Comptes d'épargne** (livrets) : sans eux, l'épargne réellement réalisée ne peut pas être mesurée. À ajouter comme type de compte.
- **Carte à débit différé** : date d'achat et date de débit diffèrent.
- **Titres-restaurant** : à gérer comme un moyen de paiement à part.
- **Salaire versé en fin de mois** : prévoir de pouvoir le rattacher au mois suivant.

## 2. Architecture technique

- **PWA** en HTML, CSS et JavaScript (modules ES), types documentés en JSDoc.
- **Pas de TypeScript ni d'étape de compilation** : rien à installer pour modifier un fichier. Contrepartie : moins de vérifications automatiques, compensées par des tests.
- **Aucune dépendance externe** : pas de CDN, graphiques dessinés en SVG.
- **Stockage** : IndexedDB, contenu chiffré.
- **Tests** : une page `tests/tests.html` à ouvrir dans le navigateur.
- **Fichiers courts** (environ 300 lignes au plus) : chaque correction remplace un fichier entier sans risque de troncature.

### Couches
```
views (écrans)  ->  ui (composants, graphiques)
      |
      v
domain (calculs purs, testables)    core (stockage, chiffrement, sauvegarde)
```
Règle : `domain` ne touche ni à l'écran ni à la base.

## 3. Structure des fichiers

Voir **ARCHITECTURE.md** (référence). Couverture des demandes : **COUVERTURE.md**.

## 4. Sécurité et stockage

Voir **SECURITY.md** (référence).

## 5. Règles de calcul

- Montants en **centimes entiers**, dates au format AAAA-MM-JJ.
- Opérations : revenu, dépense, avoir, transfert (avec motif), ajustement. Modèle complet et formule de balance : ARCHITECTURE.md, section 5.
- Un transfert n'est jamais un revenu ni une dépense.
- Ratio : moyenne des revenus sur 3 mois, figée à la clôture.
- Arrondis : la part de P2 est le total moins la part arrondie de P1.
- Revenus nuls : un seul à zéro donne 0 % / 100 % ; les deux donnent 50 / 50 avec une alerte.

Exemple à 60/40 : P1 verse 1 200 € au commun ; P2 verse 600 € et paie 100 € de courses lui-même. Apports : 1 900 €. P1 devait 1 140 €, il a apporté 1 200 € : **P2 doit 60 € à P1**.

Épargne : disponible = revenus - charges fixes - variables - exceptionnelles. Réalisée = versements vers l'épargne - retraits. Taux = réalisée / revenus.

## 6. Maquette fonctionnelle

Style : fond clair ou sombre, cartes arrondies, une couleur par espace (finances en violet, courses en vert, projets en orange, sorties en turquoise, animaux en rose), animations courtes et désactivables.

Navigation mobile : `Accueil | Finances | (+) | Courses | Plus`
« Plus » ouvre Projets, Sorties, Animaux, Assistant et Paramètres. Sur ordinateur, les 8 espaces sont dans un menu latéral.

```
ACCUEIL (mobile)               AJOUT RAPIDE (+)
┌──────────────────────────┐   ┌──────────────────────────┐
│ OUR LIFE   [Mois ▾]  🔒  │   │ Dépense | Revenu | Autre │
├──────────────────────────┤   │        42,50 €           │
│ Reste à vivre    1 240 € │   │ Catégorie  [Courses ▾]   │
│ ████████░░░░  62 %       │   │ Payé par   (P1) (P2)     │
├────────────┬─────────────┤   │ Compte     [Commun ▾]    │
│ Revenus    │ Dépenses    │   │ Pour       (Nous) (Moi)  │
│ 4 000 €    │ 2 760 €     │   │ Date       [Aujourd'hui] │
├────────────┴─────────────┤   │ [     Enregistrer     ]  │
│ Balance : P2 → P1  60 €  │   └──────────────────────────┘
│ Échéances : loyer, J-3   │
│ [graphique dépenses]     │
├──────────────────────────┤
│ 🏠   💶   (+)   🛒   ⋯   │
└──────────────────────────┘
```

| Espace | Écrans | Action principale |
|---|---|---|
| Accueil | indicateurs, graphiques, filtres mois/trimestre/année | ajout rapide |
| Finances | comptes, opérations, charges, balance, épargne | saisir, clôturer le mois |
| Courses et repas | liste, planning, recettes, budget | cocher, générer la liste |
| Projets | cartes avec progression | ajouter un versement |
| Sorties | liste et calendrier | planifier |
| Animaux | fiches, soins, dépenses | ajouter un rappel |
| Assistant | alertes, bilan, questions guidées | voir le détail du calcul |
| Paramètres | prénoms, catégories, sécurité, sauvegardes | sauvegarder |

## 7. Phases de développement

| Phase | Contenu | Terminée quand |
|---|---|---|
| 1 | Analyse et architecture | vous validez ce dossier |
| 2a | Structure, thème, navigation, installation | visible sur vos téléphones |
| 2b | Chiffrement, base, verrouillage, sauvegarde simple | les tests passent |
| 3 | Modèle des comptes et opérations, puis Dashboard avec données fictives | les chiffres suivent les saisies |
| 4a | Comptes, opérations, catégories, revenus | soldes justes |
| 4b | Charges récurrentes, répartition, balance | exemples de calcul vérifiés |
| 4c | Épargne, import/export CSV, fusion entre appareils | aucun doublon à la fusion |
| 5 | Courses, repas, recettes, Drive | liste générée depuis les recettes |
| 6 | Projets et objectifs | progression reliée à l'épargne |
| 7 | Voyages et sorties | liste et calendrier |
| 8 | Animaux | rappels et budget |
| 9 | Assistant local | chaque conseil est expliqué |
| 10 | Audit de sécurité, restauration, tests mobiles | restauration réussie sur un autre appareil |
| 11 | Finalisation et guide | usage quotidien |

Le Dashboard (phase 3) sera complété à mesure que les modules fourniront leurs données.
N'entrez vos vraies données qu'après la phase 4, une fois une restauration testée.

## 8. Reprendre dans une nouvelle conversation

Envoyez : le cahier des charges, les cinq fichiers .md **et les fichiers de code concernés**. Une nouvelle conversation ne voit pas votre ancien code. Gardez une copie datée du dossier à la fin de chaque phase.
