import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, association } from '../cyber-fondamentaux/h.mjs';

const motsDePasse = lecon('stocker-les-mots-de-passe', 'Stocker les mots de passe des utilisateurs', 11, [
  texte(`
Le portail ouvrira bientôt des comptes aux destinataires. Léa doit stocker leurs mots de passe. La règle de base : l'application **ne doit pas pouvoir les retrouver**. Elle doit seulement pouvoir **vérifier** qu'un mot de passe saisi est le bon.

### Ce qu'il ne faut pas faire

| Méthode | Pourquoi c'est insuffisant |
|---|---|
| En clair | Une fuite de la base livre tous les mots de passe, réutilisés ailleurs par beaucoup d'utilisateurs |
| Chiffrés | La clé est sur le serveur : qui vole la base vole souvent la clé |
| Hachés avec MD5, SHA-1 ou même SHA-256 | Ces fonctions sont **rapides** : une carte graphique en essaie des milliards par seconde. Les mots de passe courants tombent en quelques minutes |
| Hachés sans sel | Deux utilisateurs avec le même mot de passe ont la même empreinte, et des tables précalculées suffisent |

### Ce qu'il faut faire

On utilise une fonction de hachage **conçue pour les mots de passe** : volontairement **lente**, et pour les meilleures **gourmande en mémoire**, ce qui rend les essais en masse coûteux, même avec des cartes graphiques.

- **Argon2id** : le premier choix pour un nouveau projet. L'OWASP propose par exemple 19 Mio de mémoire, 2 itérations et 1 fil d'exécution au minimum.
- **scrypt** ou **bcrypt** (coût 10 au moins ; bcrypt ne prend en compte que les 72 premiers octets du mot de passe).
- **PBKDF2** avec SHA-256 et un grand nombre d'itérations (600 000 selon l'OWASP en 2023), quand une conformité l'impose.

Ces fonctions ajoutent automatiquement un **[[sel]]** : une valeur aléatoire, différente pour chaque compte, stockée avec l'empreinte. Deux mots de passe identiques donnent alors deux empreintes différentes, et les tables précalculées ne servent plus à rien. Le résultat stocké ressemble à ceci, paramètres et sel compris :

\`\`\`text

$argon2id$v=19$m=19456,t=2,
p=1$<sel>$<empreinte>
\`\`\`

Les paramètres font partie de l'empreinte : quand on les augmente, on **réhache** chaque mot de passe à la prochaine connexion réussie de l'utilisateur, au moment où on le connaît.

### Quelques compléments

- Un **poivre** (*pepper*) : un secret commun ajouté à tous les mots de passe avant le hachage, rangé **hors de la base** (dans le coffre). Une base volée seule ne suffit plus à attaquer les empreintes.
- La **comparaison** se fait avec la fonction de vérification de la bibliothèque, qui compare en temps constant.
- Le hachage ne protège pas un mot de passe trop courant : on refuse les mots de passe connus pour avoir fuité, et on propose la double authentification (formation « Identités et accès »). Mieux encore : se passer de mot de passe avec les clés d'accès, ou déléguer la connexion à un fournisseur d'identité.`),
  encadre('a_retenir', 'À retenir', `
- On ne stocke ni en clair, ni chiffré, ni avec un hachage rapide.
- Argon2id d'abord ; sinon scrypt, bcrypt ou PBKDF2 bien paramétré.
- Un sel aléatoire par compte, ajouté par la fonction ; un poivre hors de la base en plus.
- Réhacher à la connexion quand on renforce les paramètres.`),
  refs('owasp-mots-de-passe', 'cnil-mots-de-passe'),
]);

const repos = lecon('chiffrer-au-repos', 'Chiffrer les données au repos, et garder les clés', 11, [
  texte(`
### Trois niveaux de chiffrement au repos

| Niveau | Contre quoi il protège | Contre quoi il ne protège pas |
|---|---|---|
| **Disque ou volume** (BitLocker, LUKS, chiffrement des disques chez l'hébergeur) | Le vol du portable ou du disque, un disque mis au rebut | Un attaquant connecté à la machine en marche, l'application compromise |
| **Base de données** (chiffrement transparent des fichiers de la base) | La copie des fichiers ou des sauvegardes de la base | Quiconque peut interroger la base |
| **Applicatif** (l'application chiffre un champ avant de l'écrire) | Un administrateur de la base, une injection SQL qui lit la table, une sauvegarde volée | L'application elle-même compromise, qui détient la clé |

Plus on chiffre haut, plus on protège contre des attaques variées, et plus c'est coûteux : on ne peut plus chercher ni trier sur un champ chiffré. Le chiffrement applicatif se réserve aux données les plus sensibles : coordonnées bancaires, numéros de pièce d'identité, données de santé.

### Le chiffrement par enveloppe

Chiffrer chaque donnée directement avec une clé maîtresse rendrait sa rotation impossible. On utilise deux niveaux :

**Schéma : le chiffrement par enveloppe, qui sépare la clé des données et la clé maîtresse.**

\`\`\`text

 KMS ou HSM
 ┌──────────────────┐
 │ clé maîtresse    │
 │ (ne sort jamais) │
 └────────┬─────────┘
          │ chiffre
          ▼
 clé de données ──► chiffre
 (chiffrée, stockée   les
 avec les données)  données
\`\`\`

Les données sont chiffrées par une **clé de données**, elle-même chiffrée par une **clé maîtresse** qui reste dans un service dédié : un **KMS** (*key management service*, chez le fournisseur de cloud ou dans le coffre), ou un **HSM**, un boîtier matériel dont la clé ne peut pas sortir. Changer la clé maîtresse revient à rechiffrer les petites clés de données, pas toutes les données. Et chaque utilisation de la clé maîtresse est **tracée**.

### Perdre une clé, c'est perdre les données

Le revers du chiffrement : une clé perdue rend les données **définitivement** illisibles. Il faut donc :

- **sauvegarder** les clés, séparément des données qu'elles protègent : des sauvegardes chiffrées dont la clé est dans la même sauvegarde ne protègent rien, et des sauvegardes dont la clé n'existe que sur le serveur détruit ne servent à rien ;
- **tester** la restauration, clés comprises ;
- prévoir un **séquestre** : par exemple, la clé de récupération BitLocker de chaque portable dans l'annuaire, et non sur un post-it.

### Les erreurs fréquentes dans le code

| Erreur | Conséquence | À la place |
|---|---|---|
| Réutiliser un **[[nonce]]** avec la même clé en AES-GCM | Les deux messages peuvent être déchiffrés, et les messages falsifiés | Un nonce aléatoire de 96 bits par message, ou une bibliothèque qui le gère |
| Clé écrite dans le code | Elle est dans le dépôt, l'image et chaque copie | Une clé fournie par le KMS ou le coffre |
| \`Math.random()\` pour un jeton | Jeton prévisible | Un générateur cryptographique |
| Comparer un jeton avec \`==\` | Le temps de réponse révèle les caractères justes | Une comparaison en temps constant |
| Désactiver la vérification TLS | Plus d'authentification du serveur | Ajouter l'autorité interne au magasin de confiance |`),
  encadre('a_retenir', 'À retenir', `
- Disque, base, application : chaque niveau protège contre des attaques différentes.
- Chiffrement par enveloppe : clés de données chiffrées par une clé maîtresse qui ne sort pas du KMS ou du HSM.
- Une clé perdue, ce sont des données perdues : sauvegarder les clés à part, tester, séquestrer.
- Nonces jamais réutilisés, aucune clé dans le code, aléa cryptographique, comparaisons en temps constant.`),
  approfondir('Le guide de la CNIL', `
Le guide de la sécurité des données personnelles de la CNIL consacre des fiches au chiffrement, au hachage et à la gestion des clés, avec les mesures qu'elle attend d'un responsable de traitement. En cas de violation de données, des données chiffrées avec un algorithme reconnu, dont la clé n'a pas été compromise, peuvent dispenser d'informer les personnes concernées (formation « Gouvernance, risques et conformité »).`, ['cnil-securite']),
  refs('owasp-stockage'),
]);

const niveaux = association('quel-niveau-de-chiffrement', 'Quel niveau de chiffrement ?', 3,
  'Associez chaque menace au niveau de chiffrement qui la neutralise.', [
    ["Le vol d'un portable dans un train", 'Chiffrement du disque'],
    ['La copie des fichiers de sauvegarde de la base', 'Chiffrement de la base de données'],
    ["Une injection SQL qui lit la table des coordonnées bancaires", 'Chiffrement applicatif du champ'],
    ["Une écoute sur le Wi-Fi de l'entrepôt", 'Chiffrement en transit (TLS)'],
  ], "Le chiffrement du disque ne protège pas une machine en marche ; seul le chiffrement applicatif résiste à une lecture par la base elle-même.");

const scenario = {
  id: 'logivia-revue-de-code',
  type: 'scenario',
  titre: 'Logivia : la revue de code des comptes destinataires',
  dureeEstimeeMinutes: 6,
  contexte: "Léa vous demande de relire le code qui crée et vérifie les comptes des destinataires sur le portail, avant sa mise en production. Hugo assiste à la revue.",
  debut: 'n1',
  noeuds: {
    n1: {
      texte: "Le mot de passe est enregistré ainsi : sha256(motDePasse). Que dites-vous ?",
      choix: [
        { texte: "C'est bien : SHA-256 est un algorithme recommandé", points: 0, retour: "Recommandé pour une empreinte de fichier, pas pour un mot de passe : il est trop rapide, et il n'y a pas de sel.", suivant: 'n2' },
        { texte: "Remplacer par Argon2id avec les paramètres de l'OWASP, via une bibliothèque reconnue, qui ajoute un sel par compte", points: 2, retour: "La fonction est lente et gourmande en mémoire, le sel est automatique, et la vérification se fait en temps constant.", suivant: 'n2' },
        { texte: "Ajouter un sel fixe, le même pour tous, devant le mot de passe", points: 1, retour: "Mieux que rien contre les tables précalculées publiques, mais deux comptes avec le même mot de passe ont toujours la même empreinte, et SHA-256 reste trop rapide.", suivant: 'n2' },
      ],
    },
    n2: {
      texte: "Le lien de réinitialisation du mot de passe contient un jeton calculé ainsi : Math.random().toString(36). Que proposez-vous ?",
      choix: [
        { texte: "32 octets d'un générateur cryptographique, à usage unique, valables trente minutes, stockés hachés", points: 2, retour: "Imprévisible, limité dans le temps, et inutilisable même si la table des jetons fuit.", suivant: 'n3' },
        { texte: "Rendre le jeton plus long en appelant Math.random() deux fois", points: 0, retour: "Plus long, mais toujours prévisible : Math.random() n'est pas conçu pour la sécurité.", suivant: 'n3' },
        { texte: "Utiliser l'adresse e-mail encodée en Base64", points: 0, retour: "N'importe qui pourrait fabriquer le lien de n'importe quel compte.", suivant: 'n3' },
      ],
    },
    n3: {
      texte: "Pour appeler l'API du partenaire transporteur en test, une ligne désactive la vérification des certificats : « le certificat de leur environnement de test n'est pas reconnu ». Que faites-vous ?",
      choix: [
        { texte: "La garder, mais seulement en test", points: 0, retour: "Ce genre de ligne finit en production un jour, et même en test elle habitue à ignorer le problème.", suivant: 'fin' },
        { texte: "La supprimer, et ajouter l'autorité de test du partenaire au magasin de confiance de l'environnement de test seulement", points: 2, retour: "La vérification reste active partout ; seule la confiance change, et seulement là où il le faut.", suivant: 'fin' },
        { texte: "Passer l'appel en HTTP en test, c'est plus simple", points: 0, retour: "On supprime le problème en supprimant toute protection, et les données de test sont souvent des copies de vraies données.", suivant: 'fin' },
      ],
    },
  },
  paliers: [
    { minPoints: 6, etoiles: 3, message: 'Excellent : mots de passe, jetons et vérification TLS, les trois erreurs sont corrigées.' },
    { minPoints: 3, etoiles: 2, message: 'Bonne base. Relisez « Stocker les mots de passe » et le tableau des erreurs fréquentes.' },
    { minPoints: 0, etoiles: 1, message: 'Relisez les leçons du module, puis rejouez.' },
  ],
};

const suite = lecon('et-maintenant', 'Et maintenant : la suite du cursus', 3, [
  texte(`
Vous savez maintenant choisir les bonnes briques cryptographiques sans en inventer, configurer et vérifier TLS, lire et diagnostiquer un certificat, organiser leur renouvellement, ranger et faire tourner les secrets, réagir à une fuite, stocker les mots de passe et chiffrer les données au repos.

Deux formations du cursus s'appuient directement sur celle-ci :

- **Sécurité des applications web** : sessions, jetons, stockage des mots de passe et erreurs de cryptographie font partie des failles les plus courantes ;
- **Sécurité du cloud et des conteneurs** : secrets dans un cluster, identités de charge de travail, chiffrement chez le fournisseur et gestion des clés.

Logivia continue : le portail passe l'analyse TLS sans alerte, les terminaux de Mâcon ont retrouvé leur certificat, et plus aucun secret ne dort dans le dépôt.`),
  encadre('a_retenir', 'Trois vérifications à faire cette semaine', `
1. Analyser la configuration TLS d'un service que vous gérez, et la comparer au profil intermédiaire de Mozilla.
2. Chercher dans un dépôt que vous connaissez un fichier \`.env\` versionné ou un mot de passe en clair, avec un outil comme gitleaks.
3. Vérifier qui sera prévenu de l'expiration des certificats de votre application, et quand.`),
], { obligatoire: false });

const revision = fiches('fiches-c5', [
  ['Stocker un mot de passe', 'Argon2id (sinon scrypt, bcrypt, PBKDF2) : lent, salé, jamais réversible.'],
  ['Sel', 'Valeur aléatoire par compte, stockée avec l\'empreinte ; deux mots de passe identiques donnent deux empreintes différentes.'],
  ['Poivre', 'Secret commun ajouté avant le hachage, rangé hors de la base.'],
  ['Chiffrement du disque', 'Protège contre le vol du matériel, pas contre un attaquant sur la machine en marche.'],
  ['Chiffrement applicatif', 'Résiste à une lecture par la base elle-même ; réservé aux données les plus sensibles.'],
  ['Chiffrement par enveloppe', 'Clés de données chiffrées par une clé maîtresse qui ne sort pas du KMS ou du HSM.'],
  ['Clé perdue', 'Données perdues : sauvegarder les clés à part, tester, séquestrer.'],
  ['Nonce en AES-GCM', 'Jamais deux fois le même avec la même clé.'],
]);

const qz = quiz('quiz-c5', 'Quiz du module 5', 8, [
  q('q1', 'Comment stocker les mots de passe des destinataires du portail ?', [
    ['Avec Argon2id, via une bibliothèque reconnue', true], ['Chiffrés avec AES-GCM', false], ['Hachés avec SHA-256', false], ['En clair, dans une table protégée', false],
  ], "Une fonction lente et gourmande en mémoire, avec un sel par compte."),
  vf('q2', "SHA-256 convient au stockage des mots de passe, puisqu'il n'est pas réversible.", false, "Il est trop rapide : on essaie des milliards de mots de passe par seconde."),
  q('q3', 'À quoi sert le sel ?', [
    ['À ce que deux mots de passe identiques donnent deux empreintes différentes, ce qui rend inutiles les tables précalculées', true], ['À chiffrer le mot de passe', false], ['À ralentir le serveur', false], ['À remplacer la double authentification', false],
  ], "Il est aléatoire, propre à chaque compte, et stocké avec l'empreinte."),
  q('q4', "Le portable d'un commercial, au disque chiffré, est volé éteint. Les données sont-elles protégées ?", [
    ['Oui : le chiffrement du disque protège contre le vol du matériel', true], ['Non, le chiffrement du disque ne sert à rien', false], ['Seulement si la base est aussi chiffrée', false], ['Seulement si le portable est allumé', false],
  ], "C'est exactement la menace contre laquelle il protège."),
  q('q5', 'Une injection SQL lit la table des coordonnées bancaires. Quel chiffrement aurait protégé ces données ?', [
    ["Le chiffrement applicatif du champ", true], ['Le chiffrement du disque', false], ['Le chiffrement transparent de la base', false], ['TLS', false],
  ], "La base déchiffre pour quiconque l'interroge ; seul le chiffrement par l'application résiste."),
  q('q6', "Quel est l'intérêt du chiffrement par enveloppe ?", [
    ['La clé maîtresse ne sort pas du KMS, et la changer ne demande pas de rechiffrer toutes les données', true], ['Il est plus rapide qu\'AES', false], ['Il remplace les sauvegardes', false], ['Il évite de gérer des clés', false],
  ], "On rechiffre les petites clés de données, pas les données."),
  vf('q7', "Des sauvegardes chiffrées dont la clé est stockée dans la même sauvegarde sont protégées.", false, "Qui vole la sauvegarde vole la clé. Les clés se sauvegardent à part."),
  q('q8', 'Que se passe-t-il si on réutilise un nonce avec la même clé en AES-GCM ?', [
    ['Les messages peuvent être déchiffrés et falsifiés', true], ['Rien, le nonce est public', false], ['Le chiffrement devient plus lent', false], ['La clé change automatiquement', false],
  ], "D'où l'intérêt des bibliothèques qui gèrent le nonce pour vous."),
  qm('q9', 'Lesquelles sont des erreurs de cryptographie dans le code ? (plusieurs réponses)', [
    ['Une clé de chiffrement écrite dans le code source', true], ['Math.random() pour un jeton de réinitialisation', true], ['La vérification TLS désactivée « pour les tests »', true], ['Une clé fournie par le coffre au démarrage', false],
  ], "La dernière est la bonne pratique."),
  q('q10', "Comment renforcer les paramètres de hachage des mots de passe déjà stockés ?", [
    ["Réhacher chaque mot de passe à la prochaine connexion réussie de l'utilisateur", true], ['Déchiffrer tous les mots de passe et les rehacher', false], ['Demander à tous les utilisateurs leur mot de passe par e-mail', false], ["C'est impossible", false],
  ], "On ne connaît le mot de passe qu'au moment où l'utilisateur le saisit."),
]);

export default {
  id: 'c5-proteger-les-donnees',
  titre: 'Protéger les données stockées',
  resume: "Stocker les mots de passe des utilisateurs (Argon2id, sel, poivre, réhachage). Chiffrer les données au repos au bon niveau (disque, base, application), le chiffrement par enveloppe avec un KMS ou un HSM, et ne jamais perdre ses clés. Les erreurs de cryptographie les plus fréquentes dans le code. Une revue de code à mener, puis la suite du cursus.",
  objectifs: [
    'Choisir et paramétrer une fonction de stockage des mots de passe',
    'Choisir le niveau de chiffrement au repos adapté à une menace',
    'Expliquer le chiffrement par enveloppe et organiser la sauvegarde des clés',
    'Repérer les erreurs de cryptographie courantes lors d\'une revue de code',
  ],
  activites: [motsDePasse, repos, niveaux, scenario, suite, revision, qz],
};
