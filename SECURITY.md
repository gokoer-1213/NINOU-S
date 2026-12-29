# OUR LIFE : stratégie de sécurité

## 1. Ce que l'on protège, contre quoi

| Menace | Protection | Niveau |
|---|---|---|
| Perte ou vol d'un appareil verrouillé par l'application | données chiffrées | bon si phrase forte |
| Vol d'un fichier de sauvegarde | chiffrement et dérivation lente | bon si phrase forte |
| Fichier modifié ou abîmé | authentification AES-GCM | détecté |
| Texte piégé (saisie, CSV, lien) | affichage en texte, liens http/https seuls, CSP | bon |
| Effacement par le navigateur | stockage persistant, installation, sauvegardes | partiel |
| Appareil infecté, extension malveillante | aucune protection fiable | hors de portée |
| Compte d'hébergement piraté | double authentification, mise à jour confirmée | partiel |

## 2. Algorithmes et clés

| Usage | Choix |
|---|---|
| chiffrement | AES-256-GCM, étiquette de 128 bits |
| dérivation depuis la phrase | PBKDF2-HMAC-SHA-256, 600 000 itérations, sel de 16 octets |
| dérivation depuis la clé de secours | HKDF-SHA-256, sel distinct |
| hasard | `crypto.getRandomValues` |

```
phrase --PBKDF2--> clé d'enveloppe -----\
                                         > enveloppent la clé de données (aléatoire, 256 bits)
clé de secours --HKDF--> clé de secours -/
```

- La phrase est normalisée (Unicode NFC) avant dérivation, pour que les accents donnent le même résultat sur iPhone, Android et ordinateur.
- En usage courant, la clé de données n'est pas exportable. Elle ne le devient que brièvement pour changer la phrase.
- Changer la phrase ré-enveloppe la clé de données. **Les anciennes sauvegardes gardent l'ancienne phrase.** Après une fuite, le renouvellement de la clé de données (phase 10) et la suppression des anciens fichiers sont nécessaires.
- Sur deux appareils, un changement de phrase est à faire sur chacun.

## 3. Clé de secours
- 128 bits aléatoires, affichés en groupes de caractères avec un contrôle de saisie.
- Affichée une fois ; une ressaisie confirme que vous l'avez notée.
- Elle ouvre les données et les sauvegardes créées avec elle, puis impose une nouvelle phrase.
- En générer une nouvelle ne désactive pas l'ancienne pour les anciens fichiers.
- Quiconque la possède avec un fichier peut tout lire.

## 4. Chiffrement des fiches
- Vecteur d'initialisation aléatoire de 96 bits à chaque écriture.
- Identifiant et version du format authentifiés : un bloc déplacé est rejeté.
- Type, montants, dates, libellés et historique des versions sont chiffrés.
- Limite : une ancienne version d'une fiche remise en place par quelqu'un ayant accès à l'appareil ne serait pas détectée.

## 5. Sauvegardes, restauration et fusion

Fichier : en-tête authentifié (format, version, coffre, paramètres de dérivation, clés enveloppées), puis données chiffrées. Des paramètres anormaux sont refusés.

Restauration : contrôle, phrase ou clé de secours, déchiffrement complet sans écrire, résumé, confirmation, sauvegarde préalable proposée, remplacement en une seule transaction. Un fichier d'une version plus récente est refusé avec une demande de mise à jour.

La fusion est décrite dans ARCHITECTURE.md, section 6. Elle ne choisit jamais seule entre deux modifications concurrentes.

## 6. Session

- Verrouillage après 5 minutes d'inactivité, ou après un passage prolongé en arrière-plan.
- Au verrouillage : données et clés retirées de la mémoire, écran vidé.
- Attente croissante après des essais ratés (gêne simple, sans effet sur une copie volée).

## 7. Protection de l'application

- CSP : ressources et connexions limitées à l'application.
- Aucun script externe, aucune statistique, aucun suivi.
- Refus de fonctionner à l'intérieur d'une autre page.
- Le cache hors ligne ne contient que les fichiers de l'application.
- Une nouvelle version s'installe après votre confirmation.
- Les liens vers le Drive ou les réservations ouvrent un site externe, sans transmettre de données de l'application.

## 8. Les 13 exigences

| N° | Exigence | Réponse |
|---|---|---|
| 1 à 3 | pas de banque, d'envoi ni de serveur central | aucune de ces fonctions n'existe |
| 4 | pas de tracking | aucun |
| 5 | IA externe avec consentement | aucune IA externe intégrée |
| 6 | pas d'identifiants bancaires | aucun champ prévu ; ne les écrivez pas dans les notes |
| 7 et 8 | AES-256-GCM, dérivation | sections 2 à 4 |
| 9 et 11 | verrouillage, sessions | section 6 |
| 10 | sauvegardes chiffrées | section 5 |
| 12 | contre les pertes | persistance, rappels, transactions |
| 13 | pas de CDN | aucune dépendance |

## 9. Vos gestes

1. Phrase d'au moins 5 mots au hasard, utilisée nulle part ailleurs.
2. Code de verrouillage sur chaque appareil, système à jour.
3. Clé de secours imprimée, rangée à part.
4. Une sauvegarde par semaine, conservée aussi hors de l'appareil (clé USB).
5. Un essai de restauration avant de saisir de vraies données, puis de temps en temps.

Les exports CSV ne sont pas chiffrés : supprimez-les après usage.

**Sans la phrase ni la clé de secours, les données sont irrécupérables.** Cette application n'aura pas fait l'objet d'un audit indépendant.

## 10. Perte de la phrase secrète
| Vous avez | Résultat |
|---|---|
| la phrase | accès normal |
| la clé de secours seule | accès, puis nouvelle phrase |
| seulement un appareil encore déverrouillé | exportez vos données, puis créez un nouveau coffre |
| ni phrase, ni clé, ni session ouverte | données et sauvegardes perdues définitivement |

Changer la phrase sur une session ouverte demande l'ancienne phrase ou la clé de secours. Sans elles, seul un export CSV (non chiffré, disponible à partir de la phase 4c) permet de récupérer les données depuis une session encore ouverte.

## 11. Tests de la phase 2b
1. Vecteurs de référence publiés pour PBKDF2 et AES-GCM.
2. Chiffrer puis déchiffrer : contenu identique, accents et grands volumes compris.
3. Mauvaise phrase ou mauvaise clé de secours : refus.
4. Un octet modifié (en-tête, données, étiquette) ou fichier tronqué : refus.
5. Bloc déplacé vers une autre fiche : refus.
6. Deux chiffrements identiques : résultats et vecteurs différents.
7. Phrase accentuée saisie sous deux formes Unicode : même clé.
8. Changement de phrase : nouvelle acceptée, ancienne refusée localement.
9. Restauration interrompue ou refusée : données intactes.
10. Sauvegarde, effacement, restauration : fiches identiques.
11. Restauration d'un appareil à l'autre (manuel).
12. Aucune phrase ni donnée en clair dans IndexedDB.

Les tests utilisent une base séparée et ne touchent jamais vos données.

## 12. Face ID / Touch ID (facultatif, par appareil)
- Clé d'accès (WebAuthn) avec extension PRF : elle fournit un secret qui enveloppe la clé de données. Aucune donnée biométrique n'est lue par l'application.
- Le bloc protégé reste sur l'appareil et ne figure pas dans les sauvegardes. La clé d'accès peut être synchronisée par le trousseau iCloud.
- La phrase et la clé de secours restent valables et nécessaires (restauration, nouvel appareil).
- **Risque accru :** une personne qui connaît le code de l'appareil peut ouvrir l'application.
- Changer la phrase ne désactive pas Face ID : désactivez-le dans les Paramètres après une fuite ou le prêt d'un appareil.

## 13. Synchronisation par GitHub (facultative, activée par appareil)
- Dépôt **privé** distinct de l'application. Chaque appareil écrit un seul fichier chiffré (format des sauvegardes).
- La clé d'accès GitHub est chiffrée sur l'appareil et n'est pas incluse dans les sauvegardes.
- GitHub voit les dates, tailles et adresses IP, pas le contenu.
- Une personne ayant le fichier peut tenter de deviner la phrase : elle doit être forte.
- Une personne ayant la clé d'accès peut supprimer ou remettre d'anciens fichiers, pas en fabriquer de lisibles.
- Perte d'un appareil : révoquez sa clé sur GitHub.
- L'historique du dépôt conserve d'anciennes versions, lisibles avec l'ancienne phrase.
- Non audité.

## 14. Correctif 1.3
Jusqu'à la 1.2, un import **CSV** laissait date, montant et libellé lisibles dans la base de l'appareil. La 1.3 convertit ces identifiants au premier déverrouillage. Le navigateur peut conserver un temps des traces des anciennes données sur le disque.
La restauration désactive la synchro sur l'appareil ; elle n'annule pas les changements détenus par les autres appareils.
