# Installer Our Life (phase 2a)

## A. Publier (une seule fois, sur Mac ou Windows)
1. Créez un compte dédié sur github.com et activez la double authentification (Settings, Password and authentication).
2. « New repository », nom `our-life`, visibilité **Public**, puis « Create repository ».
3. Décompressez `our-life-phase2a.zip` (double-clic sur Mac ; clic droit, « Extraire tout » sur Windows).
4. Sur la page du dépôt : « uploading an existing file ». Ouvrez le dossier `our-life`, sélectionnez **son contenu** (pas le dossier lui-même) et glissez-le dans la page. « Commit changes ».
5. Settings, Pages : Source « Deploy from a branch », Branch `main`, dossier `/ (root)`, « Save ».
6. Patientez quelques minutes, puis ouvrez `https://VOTRE-COMPTE.github.io/our-life/`.

Le fichier `.nojekyll` est caché sur Mac ; son absence ne gêne pas cette version.

## B. Installer
- iPhone : ouvrez l'adresse dans **Safari**, bouton Partager, « Sur l'écran d'accueil ». Ouvrez ensuite par l'icône.
- Mac : Safari, menu Fichier, « Ajouter au Dock » (ou Chrome, icône d'installation dans la barre d'adresse).
- Windows : Edge ou Chrome, icône d'installation dans la barre d'adresse.

## C. Vérifier
Ouvrez `.../our-life/tests/tests.html` (4 coches), puis suivez `tests/MOBILE.md`.
Console sur PC : touche F12. Sur Mac avec Chrome : Option + Cmd + I.

## D. Tester une mise à jour (test 6)
Sur GitHub, ouvrez `sw.js`, crayon, remplacez `ourlife-v1` par `ourlife-v2`, « Commit changes ». Attendez quelques minutes, rouvrez l'application : « Mettre à jour » doit apparaître.
