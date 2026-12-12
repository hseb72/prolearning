import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, ordre } from '../cyber-fondamentaux/h.mjs';

const isolation = lecon('ce-qu-isole-un-conteneur', "Ce qu'isole un conteneur, et ce qu'il n'isole pas", 10, [
  texte(`
Un **[[conteneur]]** n'est pas une petite machine virtuelle. C'est un **processus** ordinaire du système hôte, que le noyau Linux enferme grâce à trois mécanismes :

- les **espaces de noms** (*namespaces*) : le processus voit ses propres processus, son propre réseau, ses propres fichiers ;
- les **groupes de contrôle** (*cgroups*) : il ne consomme pas plus de processeur ou de mémoire qu'on ne lui en donne ;
- les **capacités** et les filtres d'appels système (**seccomp**) : même « root » dans le conteneur, il n'a qu'une partie des pouvoirs de root sur l'hôte.

**Schéma : machines virtuelles et conteneurs.**

\`\`\`text

 MACHINES VIRTUELLES
 ┌──────┐ ┌──────┐
 │appli │ │appli │
 │noyau │ │noyau │
 └──────┘ └──────┘
 hyperviseur
 matériel

 CONTENEURS
 ┌──────┐ ┌──────┐
 │appli │ │appli │
 └──────┘ └──────┘
 UN SEUL NOYAU, partagé
 matériel
\`\`\`

Conséquence : **tous les conteneurs d'une machine partagent le même noyau**. Une faille du noyau, ou un conteneur lancé avec trop de privilèges, permet une **[[évasion de conteneur]]** : prendre la main sur l'hôte, donc sur tous les autres conteneurs de la machine.

### Ce qui affaiblit l'isolation

| Réglage | Ce qu'il donne |
|---|---|
| Mode **privilégié** | Presque tous les pouvoirs de root sur l'hôte, accès aux périphériques : l'évasion est triviale |
| Monter le **socket de Docker** ou de containerd | Le conteneur peut lancer un autre conteneur privilégié : c'est root sur l'hôte |
| Monter un **dossier de l'hôte** (\`/\`, \`/etc\`, \`/var/run\`) | Lire et modifier les fichiers de l'hôte |
| Partager le **réseau** ou les **processus** de l'hôte | Voir et atteindre ce que voit l'hôte |
| Tourner en **root** dans le conteneur | Une évasion, ou un fichier monté, donne root sur l'hôte |
| Ajouter des **capacités** (\`SYS_ADMIN\`, \`NET_ADMIN\`) | Des pouvoirs d'administration du noyau |

Quand l'isolation doit être forte (du code fourni par des tiers, des clients différents sur les mêmes machines), on utilise des **bacs à sable** qui ajoutent une barrière : gVisor, Kata Containers (une petite machine virtuelle par pod).`),
  encadre('a_retenir', 'À retenir', `
- Un conteneur est un processus isolé par le noyau : espaces de noms, cgroups, capacités, seccomp.
- Tous les conteneurs d'une machine partagent le même noyau.
- Mode privilégié, socket de Docker, dossiers de l'hôte, root : autant de chemins vers l'hôte.
- Pour une isolation forte : un bac à sable (gVisor, Kata Containers).`),
  refs('anssi-docker', 'nist-800-190'),
]);

const images = lecon('construire-des-images-sures', 'Construire des images sûres', 13, [
  texte(`
Une **image** contient tout ce qui tournera : un système de base, des bibliothèques, l'application. Chaque paquet inutile est une vulnérabilité potentielle et un outil de plus pour l'attaquant qui entre dans le conteneur.

### Les règles d'un bon Dockerfile

1. **Une base minimale et maintenue** : une image « distroless » ou très réduite (Alpine, \`-slim\`), d'un éditeur fiable. Une image sans interpréteur de commandes ni gestionnaire de paquets laisse peu d'outils à l'intrus.
2. **Une version épinglée**, idéalement par **empreinte** (\`node:22-slim@sha256:…\`) : \`latest\` change sans prévenir, et la même construction ne donne plus la même image.
3. **La construction en plusieurs étapes** : on compile dans une première image qui contient les outils, on ne copie que le résultat dans l'image finale.
4. **Aucun secret dans l'image** : chaque instruction crée une **couche** qui garde ses fichiers, même si une instruction suivante les supprime. Un \`COPY .env\` suivi de \`RUN rm .env\` laisse le fichier dans l'image. Les secrets nécessaires à la construction passent par les secrets de construction (\`RUN --mount=type=secret\`), ceux de l'exécution arrivent au démarrage.
5. **Un utilisateur non privilégié** : \`USER 10001\`, et des fichiers de l'application qui n'appartiennent pas à cet utilisateur (il les lit, il ne les modifie pas).
6. **Un fichier \`.dockerignore\`** qui exclut \`.git\`, \`.env\`, les clés, les dossiers de dépendances locaux.
7. **Le strict nécessaire** : ni \`curl\`, ni \`vim\`, ni outils de débogage dans l'image de production.

### Analyser les images

Un **[[scanner d'images]]** (Trivy, Grype, ou celui du registre) compare les paquets de l'image aux bases de vulnérabilités. On l'exécute **dans le pipeline**, à chaque construction, et **régulièrement sur les images déjà en production** : une image sans alerte aujourd'hui en aura demain, parce que de nouvelles failles sont publiées chaque jour. Le tri suit les mêmes règles que pour les dépendances (formation « Sécurité des applications web ») : exploitée activement, atteignable, correctif disponible. Une image de base minimale réduit le bruit de moitié ou plus.

On reconstruit les images **régulièrement**, même sans changement du code, pour récupérer les correctifs de la base.`),
  encadre('exemple', 'Ce qui reste dans les couches', `
\`docker history --no-trunc image\` liste les instructions qui ont construit une image, et des outils comme \`dive\` montrent le contenu de chaque couche. Un attaquant qui obtient l'image (registre mal protégé, image publiée par erreur) fait la même chose : un secret copié puis supprimé se retrouve en quelques secondes.`),
  encadre('a_retenir', 'À retenir', `
- Base minimale et maintenue, version épinglée par empreinte, construction en plusieurs étapes.
- Aucun secret dans l'image : les couches gardent tout.
- Utilisateur non privilégié, .dockerignore, rien d'inutile.
- Analyser à chaque construction et régulièrement en production ; reconstruire souvent.`),
  refs('anssi-docker', 'trivy'),
]);

const chaine = lecon('du-registre-au-cluster', 'Du registre au cluster : la chaîne de confiance', 10, [
  texte(`
Entre la construction et l'exécution, une image passe par un **registre**. Comment le cluster sait-il que l'image qu'il démarre est bien celle que le pipeline a construite, à partir du bon code ?

- **Un registre privé**, avec des droits : le pipeline écrit, le cluster lit, les développeurs lisent. Les étiquettes de production sont **immuables** (on ne peut pas remplacer \`portail:2026.12.05\` par une autre image du même nom).
- **La signature des images** : le pipeline signe chaque image qu'il construit (Sigstore cosign, de préférence sans clé longue, avec l'identité OpenID Connect du pipeline). Le cluster vérifie la signature avant de démarrer un pod.
- **Les attestations** : le pipeline joint à l'image son **[[SBOM]]** et une **provenance** (quel dépôt, quel commit, quel pipeline l'ont produite). Le cadre **SLSA** gradue cette exigence en niveaux.
- **Un contrôle à l'admission** : une politique du cluster (Kyverno, OPA Gatekeeper) refuse les images qui ne viennent pas du registre de Logivia, qui ne sont pas signées par son pipeline, ou qui portent l'étiquette \`latest\`.
- **Les images publiques** (bases, composants) sont recopiées dans le registre interne après analyse, plutôt que tirées directement d'Internet : on sait ce qu'on utilise, et une image retirée ou piégée en amont ne casse rien.

**Schéma : la chaîne de confiance d'une image.**

\`\`\`text

 DÉPÔT (commit relu)
      │
      ▼
 PIPELINE
 construit · analyse ·
 signe · joint le SBOM
      │
      ▼
 REGISTRE PRIVÉ
 étiquettes immuables
      │
      ▼
 ADMISSION DU CLUSTER
 vérifie origine et
 signature, sinon refus
      │
      ▼
 POD EN PRODUCTION
\`\`\``),
  encadre('a_retenir', 'À retenir', `
- Registre privé, droits séparés, étiquettes immuables.
- Le pipeline signe les images et joint SBOM et provenance.
- Le cluster refuse à l'admission ce qui n'est pas signé ni issu du bon registre.
- Les images publiques sont recopiées et analysées avant usage.`),
  refs('sigstore', 'slsa'),
]);

const dockerfile = `# Dockerfile du portail (Logivia, fictif) - version actuelle
FROM node:latest

WORKDIR /app
COPY . .
RUN apt-get update && apt-get install -y curl vim net-tools
RUN npm install

# Cle du partenaire, necessaire au demarrage
ENV RAPIDEX_API_KEY=RPX-LIVE-9f2c7a41d0b84e6f
COPY .env /app/.env
RUN node scripts/verifier-config.js && rm /app/.env

EXPOSE 8080
CMD ["npm", "start"]
`;

const rapport = `$ trivy image registre.logivia.example/portail:2026.12.05 (resume, donnees fictives)

registre.logivia.example/portail:2026.12.05 (debian 12)
Total : 412 (CRITICAL : 9, HIGH : 61, MEDIUM : 187, LOW : 155)
  dont paquets du systeme de base : 371
  dont dependances de l'application (node_modules) : 41

Exemples :
  curl         CRITICAL  correctif disponible
  libexpat1    HIGH      correctif disponible
  vim          HIGH      correctif disponible
  perl-base    MEDIUM    pas de correctif

Secrets detectes dans l'image :
  /app/.git/config            jeton d'acces au depot (https://deploy:...@forge.logivia.example)
  couche 7 (ENV)              RAPIDEX_API_KEY
  couche 8 (COPY .env)        /app/.env : SMTP_PASSWORD, SESSION_SECRET

Configuration :
  L'image s'execute en tant que root (aucune instruction USER)

Taille de l'image : 1,21 Go
`;

const tp = {
  id: 'tp-durcir-un-dockerfile',
  type: 'pratique',
  titre: "TP : durcir le Dockerfile du portail",
  dureeEstimeeMinutes: 20,
  objectif: "À la fin de ce TP, vous saurez **lire un Dockerfile et le rapport d'analyse de son image**, repérer les secrets restés dans les couches, l'exécution en root et les paquets inutiles, et **réécrire** le Dockerfile selon les bonnes pratiques.",
  environnement: "- Un éditeur de texte. Facultatif : Docker ou Podman pour construire votre version (le code du portail n'est pas fourni, la construction complète n'est donc pas attendue).\n- `Dockerfile` : la version actuelle du portail, une application Node.js qui écoute sur le port 8080 et démarre avec `node server.js`.\n- `rapport-analyse.txt` : le résumé de l'analyse de l'image actuelle par Trivy.\n- Le dépôt ne contient pas de `.dockerignore`. Les valeurs sont fictives.",
  fichiers: [
    { nom: 'portail/Dockerfile', langage: 'dockerfile', description: 'Le Dockerfile actuel du portail.', contenu: dockerfile },
    { nom: 'rapport-analyse.txt', langage: 'texte', description: "Le résumé de l'analyse de l'image.", contenu: rapport },
  ],
  etapes: [
    {
      titre: 'Relever les problèmes',
      markdown: "Lisez le Dockerfile ligne par ligne, puis le rapport. Notez chaque problème, et la ligne qui le cause.",
      resultat: "`node:latest` : base non épinglée et complète (plus d'un gigaoctet, 371 vulnérabilités du système de base). `COPY . .` sans `.dockerignore` : le dossier `.git` (avec un jeton d'accès au dépôt) et `.env` entrent dans l'image. `curl`, `vim`, `net-tools` : inutiles en production, et `curl` porte une vulnérabilité critique. `npm install` : installe aussi les dépendances de développement, sans respecter le fichier de verrouillage. `ENV RAPIDEX_API_KEY` : la clé est dans l'image. `COPY .env` puis `rm` : le fichier reste dans la couche 8. Pas d'instruction `USER` : l'application tourne en root.",
    },
    {
      titre: 'Mesurer les conséquences',
      markdown: "Qui peut lire ces secrets aujourd'hui ? Que faut-il faire en plus de corriger le Dockerfile ?",
      resultat: "Tous ceux qui peuvent tirer l'image du registre, et tous les postes ou serveurs où elle a été téléchargée. Les trois secrets et le jeton du dépôt doivent être **changés** : les retirer des prochaines images ne protège pas les anciennes, qu'il faut aussi supprimer du registre.",
    },
    {
      titre: 'Réécrire le Dockerfile',
      markdown: "Écrivez un Dockerfile en deux étapes, avec une base minimale épinglée, sans secret, sans outil inutile, avec un utilisateur non privilégié. Écrivez aussi le `.dockerignore`.",
      resultat: "Une étape de construction (`npm ci --omit=dev`), une image finale minimale qui ne reçoit que l'application et ses dépendances, `USER` non root, et les secrets fournis au démarrage par le coffre.",
    },
    {
      titre: "Prévoir le contrôle dans le pipeline",
      markdown: "Quelles vérifications le pipeline doit-il faire à chaque construction pour que ces problèmes ne reviennent pas ?",
      resultat: "Analyse de l'image (bloquante pour les vulnérabilités critiques corrigeables), détection des secrets dans l'image, vérification de l'utilisateur non root, signature de l'image, et une analyse quotidienne des images en production.",
    },
  ],
  verification: [
    { id: 'v1', texte: "J'ai repéré les trois secrets dans l'image, dont le .env supprimé qui reste dans sa couche" },
    { id: 'v2', texte: "J'ai repéré le dossier .git copié par COPY . . faute de .dockerignore" },
    { id: 'v3', texte: 'Mon Dockerfile utilise deux étapes et une base minimale épinglée' },
    { id: 'v4', texte: "Mon Dockerfile s'exécute avec un utilisateur non privilégié" },
    { id: 'v5', texte: "J'ai prévu de changer les secrets et de supprimer les anciennes images du registre" },
  ],
  solution: {
    titre: 'Le Dockerfile durci',
    markdown: "```dockerfile\n# Étape 1 : construction\nFROM node:22-slim@sha256:<empreinte vérifiée> AS construction\nWORKDIR /app\nCOPY package.json package-lock.json ./\nRUN npm ci --omit=dev\nCOPY src ./src\nCOPY server.js ./\n\n# Étape 2 : image finale, sans interpréteur de commandes ni gestionnaire de paquets\nFROM gcr.io/distroless/nodejs22-debian12@sha256:<empreinte vérifiée>\nWORKDIR /app\nCOPY --from=construction /app /app\nUSER 10001\nEXPOSE 8080\nCMD [\"server.js\"]\n```\n\nEt le `.dockerignore` :\n\n```\n.git\n.env\n.env.*\nnode_modules\n*.pem\n*.key\ntests\n```\n\n**Remarques :**\n\n- L'image distroless de Node.js lance `node` elle-même : `CMD` ne contient que le script. Les fichiers copiés appartiennent à root et sont lisibles : l'utilisateur 10001 ne peut pas les modifier.\n- La vérification de configuration (`verifier-config.js`) se fait **au démarrage**, avec les secrets fournis par le coffre, ou dans un test du pipeline avec des valeurs factices, jamais avec les vrais secrets dans l'image.\n- Pour déboguer un conteneur sans outils, on attache un conteneur éphémère de débogage (`kubectl debug`) plutôt que de garder `curl` et `vim` dans l'image.\n- La taille passe d'environ 1,2 Go à un peu plus de 100 Mo, et le nombre de vulnérabilités du système de base chute fortement.\n- Les secrets exposés (clé Rapidex, mot de passe SMTP, secret de session, jeton du dépôt) sont **changés** ; les images `portail` antérieures sont supprimées du registre, et on cherche qui les a téléchargées.",
  },
  nettoyage: "Si vous avez construit une image pour vous entraîner, supprimez-la (`docker image rm`). Les valeurs du TP sont fictives.",
  references: ['anssi-docker', 'trivy'],
};

const revision = fiches('fiches-k2', [
  ['Conteneur', 'Un processus isolé par le noyau ; tous les conteneurs d\'une machine partagent le même noyau.'],
  ['Mode privilégié', "Presque tous les pouvoirs de root sur l'hôte : à proscrire."],
  ['Socket de Docker monté', 'Équivaut à root sur l\'hôte.'],
  ['Base d\'image', 'Minimale, maintenue, épinglée par empreinte ; jamais latest.'],
  ['Couches', 'Un fichier copié puis supprimé reste dans sa couche.'],
  ['USER', 'Un utilisateur non privilégié dans l\'image finale.'],
  ['Scanner d\'images', 'À chaque construction, et chaque jour sur les images en production.'],
  ['Signature et admission', 'Le pipeline signe ; le cluster refuse ce qui n\'est pas signé.'],
]);

const qz = quiz('quiz-k2', 'Quiz du module 2', 8, [
  q('q1', "Qu'est-ce qui distingue fondamentalement un conteneur d'une machine virtuelle ?", [
    ['Les conteneurs d\'une machine partagent le même noyau', true], ['Un conteneur est plus sûr', false], ['Un conteneur a son propre noyau', false], ['Il n\'y a aucune différence', false],
  ], "Une faille du noyau touche tous les conteneurs de la machine.", ['nist-800-190']),
  qm('q2', "Lesquels permettent à un conteneur de prendre la main sur l'hôte ? (plusieurs réponses)", [
    ['Le mode privilégié', true], ['Le socket de Docker monté dans le conteneur', true], ["Le dossier / de l'hôte monté", true], ['Un système de fichiers en lecture seule', false],
  ], 'La lecture seule est au contraire une protection.', ['anssi-docker']),
  q('q3', 'Un Dockerfile copie .env puis le supprime dans l\'instruction suivante. Le fichier est-il dans l\'image ?', [
    ['Oui, dans la couche créée par la copie', true], ['Non, il a été supprimé', false], ['Seulement si l\'image est publique', false], ['Seulement pendant la construction', false],
  ], 'Chaque instruction crée une couche qui garde ses fichiers.'),
  q('q4', 'Pourquoi éviter l\'étiquette latest pour une image de base ?', [
    ['Elle change sans prévenir : la même construction ne donne plus la même image', true], ['Elle est plus lente', false], ["Elle n'existe que pour Alpine", false], ['Elle est payante', false],
  ], "On épingle la version, idéalement par empreinte."),
  vf('q5', "Une image sans alerte à l'analyse le jour de sa construction le restera.", false, "De nouvelles failles sont publiées chaque jour : on analyse aussi les images en production.", ['trivy']),
  q('q6', 'À quoi sert la construction en plusieurs étapes ?', [
    ["À ne copier dans l'image finale que le résultat, sans les outils de construction", true], ['À construire plus vite', false], ['À chiffrer l\'image', false], ['À signer l\'image', false],
  ], 'Moins de paquets, moins de failles, moins d\'outils pour un intrus.'),
  q('q7', "Comment le cluster peut-il refuser une image qui n'a pas été construite par le pipeline de Logivia ?", [
    ["En vérifiant sa signature à l'admission", true], ["En regardant son nom", false], ['En comparant sa taille', false], ["C'est impossible", false],
  ], 'Le pipeline signe ; une politique d\'admission vérifie.', ['sigstore']),
  q('q8', "Que décrit une attestation de provenance jointe à une image ?", [
    ['Quel dépôt, quel commit et quel pipeline l\'ont produite', true], ['Le pays du centre de données', false], ['La liste des utilisateurs', false], ['Le prix de l\'image', false],
  ], 'Le cadre SLSA gradue cette exigence.', ['slsa']),
  vf('q9', "Une application dans un conteneur peut tourner en root sans risque, puisqu'elle est isolée.", false, "Une évasion ou un fichier monté donnerait alors root sur l'hôte."),
  q('q10', 'Pourquoi recopier les images publiques dans le registre interne ?', [
    ["Pour les analyser avant usage et ne pas dépendre d'une image retirée ou piégée en amont", true], ['Pour économiser de la bande passante seulement', false], ['Parce que les images publiques sont interdites', false], ['Pour les renommer', false],
  ], 'On sait ce qu\'on utilise.'),
]);

export default {
  id: 'k2-conteneurs-et-images',
  titre: 'Conteneurs et images',
  resume: "Ce qu'isole un conteneur et ce qu'il n'isole pas : le noyau partagé, et les réglages qui ouvrent la voie vers l'hôte. Construire des images sûres : base minimale épinglée, plusieurs étapes, aucun secret, utilisateur non privilégié, analyse continue. La chaîne de confiance du registre au cluster : signature, provenance, admission. TP : durcir le Dockerfile du portail.",
  objectifs: [
    "Expliquer ce qu'isole un conteneur et les réglages qui affaiblissent l'isolation",
    'Écrire un Dockerfile selon les bonnes pratiques',
    "Lire un rapport d'analyse d'image et repérer les secrets restés dans les couches",
    "Décrire la chaîne de confiance d'une image, de la construction à l'admission",
  ],
  activites: [isolation, images, chaine, tp, revision, qz],
};
