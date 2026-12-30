# Our Life V2 : état technique (30/12/2026)

## Fait (phase 3, première partie)
- `src/core/` : types, montants et répartition (plus de deux parts possibles), soldes et indicateurs, ratios et balance à deux, échéances.
- `src/migration/` : lecture d'une sauvegarde V1 (phrase ou clé de secours), conversion, contrôles. N'écrit rien.
- `tests/` : comparaison avec la V1 sur 500 foyers aléatoires ; migration d'une sauvegarde créée par le code de stockage V1.

## Ajouté (phase 3, seconde partie)
Ventilation par catégorie, épargne, projections et objectifs, recettes, quantités et idées, lecture des relevés, validation, conseils de l'assistant (le cœur renvoie des faits, l'interface écrira les phrases).

## Commandes (facultatives, avec Node)
`npm ci` puis `npm test`.

## Reste pour la phase 4
Base locale chiffrée, écriture de la migration, doublons à l'import, calendrier, écrans Galerie. La synchronisation est en phase 5.

## Migration
Les fiches « catégories » et « budgets » sont découpées (une par élément). Les autres fiches et les identifiants sont conservés ; les anciens identifiants d'import sont rendus opaques. La migration s'arrête si un chiffre de contrôle diffère.
