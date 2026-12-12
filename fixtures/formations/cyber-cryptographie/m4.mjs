import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, ordre } from '../cyber-fondamentaux/h.mjs';

const fuites = lecon('ou-fuient-les-secrets', 'Où fuient les secrets', 11, [
  texte(`
Un **secret**, c'est tout ce qui donne un accès sans autre vérification : mot de passe d'une base de données, clé d'API d'un partenaire, jeton d'un service en ligne, clé privée d'un certificat, clé qui signe les jetons de session. Une application comme le portail de Logivia en utilise une dizaine. Celui qui en lit un **devient** l'application aux yeux du service concerné.

### Les endroits où on les retrouve

| Endroit | Comment ils y arrivent |
|---|---|
| **Le code et son historique** | Un mot de passe « temporaire » dans un fichier de configuration, un fichier \`.env\` ajouté par erreur. Le supprimer dans un commit suivant ne l'efface pas de l'historique |
| **Les images de conteneurs** | Un fichier copié à la construction, une variable passée en argument : chaque couche de l'image le garde |
| **Les journaux de l'intégration continue** | Un script qui affiche ses variables, une commande en mode trace (\`set -x\`) |
| **Les tickets, la messagerie, les captures d'écran** | « Voici le mot de passe pour tester », une capture du terminal jointe à un ticket |
| **Les postes** | Un fichier « mots de passe.xlsx », un historique de commandes (\`history\`) |

### Pourquoi c'est grave, et rapide

Des robots parcourent **en continu** les dépôts publics, les paquets publiés et les images partagées, à la recherche de clés : une clé publiée par erreur est souvent essayée **en quelques minutes**. Un dépôt privé n'est pas un coffre non plus : tous les développeurs, prestataires, outils et sauvegardes qui y ont accès ont aussi accès aux secrets, et un dépôt privé peut devenir public, être cloné sur un poste volé, ou être copié par un outil compromis.

Et un secret ne se « supprime » pas : il a été copié dans chaque clone, dans les copies de sauvegarde, parfois dans un cache. La seule façon de le neutraliser, c'est de le **révoquer** ou de le **changer**, là où il est accepté.`),
  encadre('exemple', 'Le fichier .env et le fichier .env.example', `
La convention répandue : un fichier \`.env\` contient les vraies valeurs sur le poste du développeur ou le serveur, et ne doit **jamais** être versionné (il figure dans \`.gitignore\`). Un fichier \`.env.example\`, lui, est versionné : il liste les variables attendues, **sans valeur**, pour documenter.`),
  encadre('a_retenir', 'À retenir', `
- Un secret donne un accès sans autre vérification : qui le lit devient l'application.
- Ils fuient par le code et son historique, les images, les journaux d'intégration continue, les tickets, les postes.
- Une clé publiée est essayée en quelques minutes ; un dépôt privé n'est pas un coffre.
- Un secret qui a fui se révoque ou se change ; le supprimer du code ne suffit pas.`),
  refs('owasp-secrets'),
]);

const ranger = lecon('ranger-et-faire-tourner', 'Ranger, distribuer et faire tourner les secrets', 12, [
  texte(`
### Un coffre, et rien ailleurs

Les secrets vivent dans un **[[coffre à secrets]]** : un service dédié (HashiCorp Vault, OpenBao, le gestionnaire de secrets de chaque fournisseur de cloud) qui les chiffre, contrôle **qui** peut lire **quoi**, et **trace** chaque lecture. L'application les reçoit **au démarrage** ou à la demande, sous forme de variable d'environnement ou de fichier monté, jamais dans son code ni dans son image.

**Schéma : le secret ne passe ni par le dépôt, ni par l'image.**

\`\`\`text

 DÉPÔT GIT
 code, sans aucun secret
      │ construction
      ▼
 IMAGE
 code, sans aucun secret
      │ démarrage
      ▼
 APPLICATION ◄── COFFRE
 en marche       secrets,
                 droits,
                 traces
\`\`\`

Dans Kubernetes, un objet *Secret* n'est qu'**encodé** en Base64, pas chiffré : il faut activer le chiffrement de la base du cluster, limiter qui peut lire les *Secrets*, et de préférence les alimenter depuis un coffre (la formation « Sécurité du cloud et des conteneurs » y revient).

### Des secrets moins nombreux, et qui changent

- **Un secret par usage** : le portail et l'outil de reporting n'utilisent pas le même compte de base de données. Une fuite n'ouvre alors qu'une porte, et on sait laquelle.
- **Des droits minimaux** pour chaque secret : une clé d'API en lecture seule si l'application ne fait que lire.
- **La [[rotation]]** : changer régulièrement chaque secret, de façon **automatique**. Un secret qui n'a jamais changé en cinq ans est probablement connu d'anciens salariés et de prestataires partis.
- **Les secrets dynamiques** : le coffre fabrique, pour chaque instance de l'application, un compte de base de données qui expire au bout de quelques heures. Il n'y a plus de mot de passe durable à voler.
- **Pas de secret du tout** quand c'est possible : une **identité de charge de travail** permet à une application ou à un pipeline d'intégration continue de prouver qui il est auprès d'un service en ligne (par un jeton OpenID Connect signé par la plateforme), sans clé stockée nulle part.

### Détecter avant et après

- **Avant** : un outil de détection (gitleaks, par exemple) dans un crochet de pré-validation sur le poste, et dans l'intégration continue, qui refuse un commit contenant un secret.
- **Sur la plateforme** : l'analyse des secrets des forges (GitHub, GitLab) signale les clés reconnues, et peut bloquer leur envoi.
- **Dans les journaux** : l'intégration continue **masque** les secrets qu'elle connaît ; on évite quand même de les afficher.

### Quand un secret a fui

L'ordre compte : d'abord **révoquer ou changer** le secret (c'est ce qui coupe l'accès), puis **chercher** s'il a servi (journaux du service concerné), ensuite **nettoyer** (retirer du code, de l'historique si besoin, de l'image), et enfin **corriger la cause** (le fichier qui n'était pas ignoré, le script qui affichait ses variables).`),
  encadre('cas', 'Chez Logivia', `
Julien et Léa déplacent les secrets du portail dans un coffre : le mot de passe de la base devient un compte dynamique valable huit heures, la clé du partenaire transporteur passe en lecture seule et tourne tous les trois mois, et le pipeline de déploiement se connecte à l'hébergeur par une identité de charge de travail, sans clé.`),
  encadre('a_retenir', 'À retenir', `
- Un coffre, des droits, des traces ; l'application reçoit ses secrets au démarrage.
- Un secret par usage, des droits minimaux, une rotation automatique, des secrets dynamiques, ou pas de secret du tout.
- Détecter avant le commit, sur la forge, et masquer dans les journaux.
- Fuite : révoquer, chercher l'usage, nettoyer, corriger la cause.`),
  refs('owasp-secrets', 'gitleaks'),
]);

const fuite = ordre('reagir-a-une-fuite', 'Un secret a fui : dans quel ordre ?', 3,
  "La clé d'API du partenaire transporteur a été publiée dans un dépôt public pendant deux heures. Remettez les actions dans l'ordre.", [
    'Révoquer la clé chez le partenaire et en créer une nouvelle',
    "Mettre la nouvelle clé dans le coffre et redémarrer l'application",
    'Chercher dans les journaux du partenaire si l\'ancienne clé a servi, et depuis où',
    "Retirer la clé du code et de l'historique du dépôt",
    "Corriger la cause : ignorer le fichier, ajouter la détection des secrets avant chaque commit",
  ], "Révoquer d'abord : tant que la clé est valide, tout le reste est secondaire. Puis rétablir le service, mesurer les dégâts, nettoyer et corriger la cause.");

const appYml = `# config/application.yml - portail de suivi des colis (Logivia, fictif)
server:
  port: 8080

datasource:
  url: postgres://portail:Colis2025!Macon@db.logivia.example:5432/suivi
  pool: 10

partenaires:
  rapidex:
    url: https://api.rapidex.example/v2
    cle: RPX-LIVE-9f2c7a41d0b84e6f

mail:
  hote: smtp.logivia.example
  utilisateur: portail@logivia.example
  mot_de_passe: \${SMTP_PASSWORD}
`;

const dotenv = `# .env - valeurs locales
SMTP_PASSWORD=Smtp#Logivia24
SESSION_SECRET=logivia
`;

const gitignore = `node_modules/
dist/
*.log
`;

const historique = `$ git log -p --follow config/cartes.yml   (extrait)

commit 8c41f02  (12 mars 2026)  Lea Fontaine
    Retire la cle de l'API de cartographie du fichier

-cartes:
-  cle: mk_7Q2vX9pL3sT8wR1z
+cartes:
+  cle: \${MAPS_KEY}

commit 3b9e7d1  (2 fevrier 2026)  Lea Fontaine
    Ajoute l'affichage de la carte de livraison

+cartes:
+  cle: mk_7Q2vX9pL3sT8wR1z
`;

const ci = `Journal du pipeline "deployer-portail", execution 412 (5 decembre 2026)

[etape 3/5] Preparation
+ echo "Deploiement avec le jeton $DEPLOY_TOKEN"
Deploiement avec le jeton dpl-3e9a1c77b2f04d58
+ ./deploy.sh --env production
[etape 4/5] Deploiement
Image poussee : registre.logivia.example/portail:2026.12.05
[etape 5/5] Termine
`;

const tp = {
  id: 'tp-chasser-les-secrets',
  type: 'pratique',
  titre: 'TP : chasser les secrets dans un dépôt',
  dureeEstimeeMinutes: 20,
  objectif: "À la fin de ce TP, vous saurez **repérer les secrets** dans un dépôt de code, son historique et les journaux de l'intégration continue, **évaluer** chaque fuite, et écrire un **plan de remédiation** dans le bon ordre : révoquer, vérifier l'usage, nettoyer, corriger la cause.",
  environnement: "- Un éditeur de texte. Facultatif : `grep` (ou `Select-String` sous PowerShell) pour chercher dans les fichiers.\n- Un extrait du dépôt du portail : `depot/config/application.yml`, `depot/.env`, `depot/.gitignore`.\n- `historique-git.txt` : un extrait de l'historique d'un autre fichier de configuration.\n- `journal-ci.txt` : le journal d'un déploiement.\n- Contexte : le dépôt est privé, mais une trentaine de personnes y ont accès, dont deux prestataires. Toutes les valeurs sont **fictives** et ne donnent accès à rien.",
  fichiers: [
    { nom: 'depot/config/application.yml', langage: 'yaml', description: 'La configuration du portail.', contenu: appYml },
    { nom: 'depot/.env', langage: 'texte', description: 'Un fichier de valeurs locales, présent dans le dépôt.', contenu: dotenv },
    { nom: 'depot/.gitignore', langage: 'texte', description: 'Les fichiers que Git doit ignorer.', contenu: gitignore },
    { nom: 'historique-git.txt', langage: 'texte', description: "Un extrait de l'historique du dépôt.", contenu: historique },
    { nom: 'journal-ci.txt', langage: 'texte', description: "Le journal d'un déploiement.", contenu: ci },
  ],
  etapes: [
    {
      titre: 'Chercher les secrets',
      markdown: "Lisez chaque fichier, ou cherchez les mots qui trahissent un secret :\n\n```bash\ngrep -rniE \"pass|secret|cle|token|key\" depot historique-git.txt journal-ci.txt\n```\n\n(PowerShell : `Get-ChildItem -Recurse -File | Select-String -Pattern 'pass','secret','cle','token','key'`.)\n\nNotez chaque secret, le fichier où il se trouve et le service qu'il ouvre.",
      resultat: "Six secrets : le mot de passe de la base dans l'URL de connexion, la clé du partenaire Rapidex, le mot de passe SMTP et le secret de session dans `.env`, la clé de cartographie dans l'historique, le jeton de déploiement dans le journal. La recherche par mots-clés ne trouve ni le mot de passe caché dans l'URL (`portail:Colis2025!Macon@`), ni la valeur du jeton affichée par `echo` : il faut lire, ou utiliser un outil qui reconnaît les formats de secrets, comme gitleaks.",
    },
    {
      titre: 'Comprendre pourquoi ils sont là',
      markdown: "Pour chaque secret, trouvez la cause : pourquoi `.env` est-il dans le dépôt ? La clé de cartographie a-t-elle vraiment disparu ? Pourquoi le jeton apparaît-il en clair ?",
      resultat: "`.env` n'est pas dans `.gitignore`. La clé de cartographie a été retirée du fichier en mars, mais reste dans l'historique depuis février. Le script de déploiement affiche le jeton avec `echo`, et le mode trace (`+`) répète la commande.",
    },
    {
      titre: 'Évaluer chaque fuite',
      markdown: "Pour chacun, notez : qui a pu le lire, ce qu'il permet, et s'il est **faible** en plus d'être exposé.",
      resultat: "Tous ont pu être lus par la trentaine de personnes du dépôt, et le jeton par tous ceux qui lisent les journaux du pipeline. Le secret de session `logivia` est en plus **devinable** : il permettrait de fabriquer des cookies de session valides pour n'importe quel compte.",
    },
    {
      titre: 'Écrire le plan de remédiation',
      markdown: "Pour chaque secret, écrivez les actions dans l'ordre, puis les corrections qui empêchent la répétition.",
      resultat: "Un tableau d'une ligne par secret, qui commence toujours par « révoquer ou changer », et une liste de corrections de fond.",
    },
  ],
  verification: [
    { id: 'v1', texte: "J'ai trouvé les six secrets, dont celui de l'historique et celui du journal" },
    { id: 'v2', texte: "J'ai repéré que .env n'est pas ignoré par Git" },
    { id: 'v3', texte: "J'ai repéré que le secret de session est en plus devinable" },
    { id: 'v4', texte: 'Mon plan commence, pour chaque secret, par le révoquer ou le changer' },
    { id: 'v5', texte: "J'ai prévu au moins deux corrections de fond (ignorer .env, détection avant commit, coffre, script sans echo)" },
  ],
  solution: {
    titre: 'Le plan de remédiation',
    markdown: "| Secret | Où | D'abord | Ensuite |\n|---|---|---|---|\n| Mot de passe de la base | `application.yml` | Changer le mot de passe du compte `portail` | Vérifier les connexions à la base depuis des adresses inhabituelles ; passer à un compte dynamique fourni par le coffre |\n| Clé Rapidex | `application.yml` | Révoquer la clé chez le partenaire, en créer une nouvelle en lecture seule si possible | Demander au partenaire les appels faits avec l'ancienne clé |\n| Mot de passe SMTP | `.env` | Le changer | Vérifier qu'aucun envoi suspect n'est parti du compte `portail@` (hameçonnage depuis une adresse de confiance) |\n| Secret de session | `.env` | Le remplacer par 32 octets aléatoires (`openssl rand -base64 32`) | Toutes les sessions en cours tombent : c'est voulu, car n'importe qui pouvait en fabriquer |\n| Clé de cartographie | Historique | La révoquer chez le fournisseur | Retirer du code ne suffisait pas : l'historique la garde depuis février |\n| Jeton de déploiement | Journal du pipeline | Le révoquer et en créer un nouveau | Supprimer les journaux qui le contiennent ; vérifier les déploiements faits avec lui |\n\n**Corrections de fond** :\n\n- ajouter `.env` à `.gitignore`, retirer le fichier du dépôt (`git rm --cached depot/.env`), et versionner un `.env.example` sans valeurs ;\n- ranger tous les secrets dans le **coffre**, et ne garder dans `application.yml` que des références (`${DB_PASSWORD}`) ;\n- ajouter **gitleaks** en crochet de pré-validation et dans l'intégration continue ; activer l'analyse des secrets de la forge ;\n- supprimer le `echo` du script et ne jamais lancer le mode trace sur une étape qui manipule des secrets ; mieux, déployer avec une **identité de charge de travail**, sans jeton.\n\n**Faut-il réécrire l'historique ?** Une fois les secrets révoqués, ce n'est plus urgent : les valeurs ne donnent plus accès à rien. On peut le faire (`git filter-repo`) pour que les outils de détection cessent de les signaler, en prévenant tous ceux qui ont un clone. Le faire **sans** révoquer ne protège rien.",
  },
  nettoyage: "Rien à remettre en état : les fichiers et les valeurs sont fictifs. Si vous avez copié les fichiers dans un dépôt Git pour vous entraîner, supprimez-le.",
  references: ['owasp-secrets', 'gitleaks'],
};

const revision = fiches('fiches-c4', [
  ['Un secret', "Tout ce qui donne un accès sans autre vérification : mot de passe, clé d'API, jeton, clé privée."],
  ['Où ils fuient', "Code et historique, images de conteneurs, journaux d'intégration continue, tickets, postes."],
  ['.env et .env.example', '.env : vraies valeurs, jamais versionné. .env.example : la liste des variables, sans valeurs.'],
  ['Coffre à secrets', 'Chiffre les secrets, contrôle qui lit quoi, trace chaque lecture.'],
  ['Rotation', 'Changer régulièrement chaque secret, de façon automatique.'],
  ['Secret dynamique', 'Fabriqué à la demande par le coffre, il expire au bout de quelques heures.'],
  ['Identité de charge de travail', 'Un jeton signé par la plateforme remplace la clé stockée.'],
  ['Un secret a fui', 'Révoquer, chercher l\'usage, nettoyer, corriger la cause.'],
]);

const qz = quiz('quiz-c4', 'Quiz du module 4', 8, [
  q('q1', "Un mot de passe a été commité par erreur, puis supprimé dans le commit suivant. Est-il encore exposé ?", [
    ["Oui : il reste dans l'historique et dans chaque clone", true], ['Non, il a été supprimé', false], ['Seulement si le dépôt est public', false], ['Seulement pendant 24 heures', false],
  ], "Il faut le changer ; le supprimer du code ne suffit pas."),
  q('q2', 'Que faire en premier quand une clé d\'API a fui ?', [
    ['La révoquer ou la changer chez le service concerné', true], ["Réécrire l'historique du dépôt", false], ['Prévenir tous les salariés', false], ['Attendre de savoir si elle a servi', false],
  ], "Tant que la clé est valide, l'accès reste ouvert."),
  vf('q3', "Un dépôt privé est un endroit sûr pour ranger les mots de passe de production.", false, "Tous ceux qui y ont accès, leurs postes et leurs outils ont alors accès aux secrets."),
  q('q4', "Dans Kubernetes, un objet Secret est…", [
    ['Seulement encodé en Base64 : il faut chiffrer la base du cluster et limiter qui le lit', true], ['Chiffré par défaut avec AES', false], ['Stocké dans un coffre externe', false], ['Invisible pour les administrateurs', false],
  ], "Encoder n'est pas chiffrer."),
  q('q5', "Qu'est-ce qu'un secret dynamique ?", [
    ['Un identifiant fabriqué à la demande par le coffre, qui expire rapidement', true], ['Un mot de passe qui change de couleur', false], ['Un secret partagé entre plusieurs applications', false], ['Un secret écrit dans une variable', false],
  ], "Il n'y a plus de mot de passe durable à voler."),
  qm('q6', 'Quelles pratiques réduisent le risque des secrets ? (plusieurs réponses)', [
    ['Un secret par usage, avec des droits minimaux', true], ['Une rotation automatique', true], ['Une détection des secrets avant chaque commit', true], ['Un même mot de passe pour tous les environnements, plus simple à retenir', false],
  ], "Un secret partagé partout transforme chaque fuite en fuite générale."),
  q('q7', 'Un script de déploiement affiche son jeton avec echo. Quel risque ?', [
    ['Le jeton est lisible par tous ceux qui lisent les journaux du pipeline', true], ['Aucun, le journal est interne', false], ['Le déploiement est plus lent', false], ['Le jeton expire plus vite', false],
  ], "Les journaux sont lus, copiés, conservés : un secret n'y a pas sa place."),
  q('q8', 'Comment un pipeline peut-il se connecter à un service en ligne sans clé stockée ?', [
    ["Avec une identité de charge de travail : un jeton OpenID Connect signé par la plateforme", true], ['En mettant la clé dans le code', false], ['Avec le mot de passe d\'un administrateur', false], ["C'est impossible", false],
  ], "Le service fait confiance à la plateforme, qui atteste l'identité du pipeline."),
  vf('q9', "Réécrire l'historique d'un dépôt suffit à neutraliser un secret qui y a été publié.", false, "Le secret a pu être copié avant ; seule la révocation le neutralise."),
  q('q10', 'À quoi sert le fichier .env.example ?', [
    ['À documenter les variables attendues, sans leurs valeurs', true], ['À stocker les secrets de production', false], ['À remplacer le coffre', false], ['À rien, il faut le supprimer', false],
  ], "Il est versionné ; le .env avec les vraies valeurs ne l'est jamais."),
]);

export default {
  id: 'c4-gerer-les-secrets',
  titre: 'Gérer les secrets',
  resume: "Mots de passe de base, clés d'API, jetons, clés privées : où ils fuient (code et historique, images, journaux, tickets) et pourquoi c'est grave. Les ranger dans un coffre, les distribuer au démarrage, en avoir moins et les faire tourner, s'en passer avec les identités de charge de travail. Détecter avant le commit, et réagir dans le bon ordre à une fuite. TP : chasser les secrets dans un dépôt.",
  objectifs: [
    'Repérer où les secrets fuient dans un projet',
    'Organiser le stockage, la distribution et la rotation des secrets',
    'Mettre en place une détection des secrets avant et après le commit',
    "Réagir à la fuite d'un secret dans le bon ordre",
  ],
  activites: [fuites, ranger, fuite, tp, revision, qz],
};
