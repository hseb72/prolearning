import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, association } from '../cyber-fondamentaux/h.mjs';

const partage = lecon('la-responsabilite-partagee', 'La responsabilité partagée', 11, [
  texte(`
Logivia quitte son hébergeur : au printemps, le portail de suivi des colis part chez un **fournisseur de cloud public**, sur un cluster Kubernetes **géré** par le fournisseur. Julien Roche, l'administrateur système, prépare la migration ; Nadia Benali, la RSSI, veut savoir avant tout **qui sera responsable de quoi**.

### Le modèle de responsabilité partagée

Selon le [[modèle de responsabilité partagée]], le fournisseur sécurise **le cloud** (ses centres de données, son matériel, sa virtualisation, ses services) ; le client sécurise **ce qu'il met dans le cloud**. La frontière se déplace selon le type de service :

| Couche | Machines virtuelles (IaaS) | Kubernetes géré, bases gérées (PaaS) | Logiciel en ligne (SaaS) |
|---|---|---|---|
| Centres de données, matériel, réseau physique | Fournisseur | Fournisseur | Fournisseur |
| Virtualisation, plan de contrôle du service | Fournisseur | Fournisseur | Fournisseur |
| Système des machines, correctifs | **Client** | Partagé (nœuds) | Fournisseur |
| Réseau virtuel, pare-feu, exposition | **Client** | **Client** | Fournisseur |
| Application, conteneurs, configuration | **Client** | **Client** | Fournisseur (réglages : client) |
| Identités, droits, données | **Client** | **Client** | **Client** |

La dernière ligne ne change **jamais** : qui a accès à quoi, et la protection des données, restent au client, quel que soit le service. La plupart des incidents dans le cloud ne viennent pas d'une faille du fournisseur, mais d'une **erreur de configuration du client** : un espace de stockage public, une clé d'accès publiée, un droit trop large.

### Ce que change le cloud

- **Tout est une API** : créer une machine, ouvrir un port, rendre un stockage public, c'est un appel authentifié. Celui qui vole une clé d'accès n'a pas besoin d'entrer dans le réseau : il **est** l'administrateur, depuis n'importe où.
- **L'identité devient le périmètre** : les droits (IAM) comptent davantage que le pare-feu.
- **Tout va vite** : une ressource se crée en quelques secondes, souvent hors de tout inventaire ; une erreur aussi.
- **Les journaux existent**, mais il faut les activer, les conserver et les lire.

### Choisir son fournisseur

Pour des données sensibles, on regarde où les données sont stockées, quel droit s'applique au fournisseur (lois extraterritoriales), ses certifications (ISO 27001, et en France la qualification **[[SecNumCloud]]** de l'ANSSI, exigée pour certaines données de l'État et recommandée pour les plus sensibles), et le contrat : sous-traitance au sens du RGPD, réversibilité, notification des incidents (formation « Gouvernance, risques et conformité »).`),
  encadre('cas', 'Chez Logivia', `
Nadia fait écrire par Julien un tableau de la responsabilité partagée propre au portail : le fournisseur tient le plan de contrôle Kubernetes et les centres de données ; Logivia tient les comptes, les droits, le réseau virtuel, les nœuds (mises à jour automatiques activées), les images, les manifestes et les données. L'analyse des risques du portail est revue, comme prévu à chaque changement d'hébergeur.`),
  encadre('a_retenir', 'À retenir', `
- Le fournisseur sécurise le cloud, le client ce qu'il y met ; la frontière dépend du service.
- Identités, droits et données restent toujours au client.
- La plupart des incidents viennent d'erreurs de configuration du client.
- Dans le cloud, tout est une API et l'identité devient le périmètre.`),
  refs('anssi-secnumcloud', 'csa-ccm'),
]);

const comptes = lecon('comptes-et-droits-dans-le-cloud', 'Comptes, droits et clés dans le cloud', 13, [
  texte(`
### Organiser les comptes

Chez les grands fournisseurs, un **compte** (ou abonnement, ou projet) est une frontière d'isolement : ressources, droits et facturation y sont séparés. Les bonnes pratiques :

- **Séparer** la production, la préproduction et les essais dans des comptes distincts, sous une même **organisation** qui impose des règles communes (régions autorisées, journaux d'audit qu'on ne peut pas désactiver).
- **Le compte racine** (celui créé avec l'adresse de facturation) a tous les droits, sans restriction possible : second facteur matériel, **aucune clé d'accès**, et on ne s'en sert que pour les rares opérations qui l'exigent.
- **Un compte d'urgence**, documenté et surveillé, pour le jour où la fédération d'identité ne répond plus.

### Les droits : IAM

L'**[[IAM]]** (*Identity and Access Management*) du fournisseur décide qui peut faire quelle action sur quelle ressource. Une politique d'accès se lit comme une phrase : **effet** (autoriser, refuser), **actions** (lire un objet, créer une machine), **ressources** (tel espace de stockage), **conditions** (depuis tel réseau, avec second facteur).

- Les personnes se connectent par la **fédération** avec l'annuaire de l'entreprise (formation « Identités et accès ») : pas de comptes locaux au fournisseur, un départ coupe tout.
- Les droits suivent le **moindre privilège** : pas d'\`Action: "*"\` ni de \`Resource: "*"\`, sauf pour un rôle d'administration utilisé rarement et tracé.
- Les applications reçoivent un **rôle** et des identifiants **temporaires**, fournis par la plateforme : une machine virtuelle par son rôle d'instance, un pod par l'**[[identité de charge de travail]]** du cluster, un pipeline d'intégration continue par une **fédération OpenID Connect** (formation « Cryptographie appliquée »).

### Les clés d'accès longues : à éliminer

Une **clé d'accès** permanente (un identifiant et un secret) donne les droits de son propriétaire à quiconque la lit, depuis n'importe où, jusqu'à ce qu'on la révoque. C'est l'origine d'une grande partie des compromissions de comptes cloud : clé dans un dépôt, dans une image de conteneur, sur un poste volé. Les robots qui parcourent les dépôts publics les essaient en quelques minutes, souvent pour lancer des machines de minage de cryptomonnaie aux frais de la victime.

Quand une clé reste inévitable : un propriétaire désigné, des droits minimaux, une rotation, une condition sur l'adresse d'origine, et une alerte sur tout usage inhabituel.

### Les erreurs de configuration classiques

| Erreur | Conséquence |
|---|---|
| Espace de stockage d'objets lisible par tous | Fuite de fichiers (sauvegardes, exports, documents) indexés par des moteurs spécialisés |
| Groupe de sécurité ouvrant SSH ou RDP à \`0.0.0.0/0\` | Attaques par force brute dès la première heure |
| Base de données gérée avec une adresse publique | Exposition directe des données |
| Journaux d'audit désactivés ou conservés trois jours | Impossible de savoir ce qui s'est passé |
| Rôle de confiance trop large | Un pipeline ou un compte tiers non prévu peut endosser le rôle |`),
  approfondir('Les journaux d\'audit du fournisseur', `
Chaque fournisseur enregistre les appels à son API : qui, quand, depuis quelle adresse, quelle action, avec quel résultat (AWS CloudTrail, journaux d'activité Azure, Cloud Audit Logs de Google). Il faut les activer dans **tous** les comptes et toutes les régions, les envoyer vers un compte de journalisation séparé où personne d'autre ne peut les effacer, et les conserver au moins un an. C'est la première source de la formation « Détection et supervision ».`),
  encadre('a_retenir', 'À retenir', `
- Des comptes séparés par environnement, sous une organisation qui impose des règles.
- Compte racine : second facteur matériel, aucune clé, presque jamais utilisé.
- Fédération pour les personnes, rôles et identifiants temporaires pour les applications.
- Les clés d'accès permanentes sont la première cause de compromission : les éliminer.
- Stockage public, ports d'administration ouverts, journaux désactivés : les erreurs classiques.`),
  refs('cis-benchmarks', 'csa-ccm'),
]);

const relier = association('qui-est-responsable', 'Qui est responsable ?', 4,
  "Le portail tourne sur un cluster Kubernetes géré. Pour chaque situation, indiquez qui doit agir.", [
    ['Une faille est découverte dans le plan de contrôle Kubernetes du service géré', 'Le fournisseur'],
    ["L'espace de stockage des étiquettes est lisible par tous", 'Logivia, seule'],
    ['Une mise à jour de sécurité du système des nœuds est publiée', 'Logivia, avec les outils du fournisseur'],
    ['Un ancien prestataire a encore une clé d\'accès valide', 'Logivia, toujours responsable des identités'],
  ], "Le fournisseur tient ce qu'il gère ; les nœuds sont partagés (le fournisseur publie, le client active et vérifie) ; la configuration et les identités restent au client.");

const politiques = {
  developpeurs: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AccesDeveloppeurs",
      "Effect": "Allow",
      "Action": "*",
      "Resource": "*"
    }
  ]
}
`,
  seau: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "LectureEtiquettes",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::logivia-etiquettes-prod/*"
    }
  ]
}
`,
  portail: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "StockagePortail",
      "Effect": "Allow",
      "Action": "s3:*",
      "Resource": "*"
    },
    {
      "Sid": "Dechiffrement",
      "Effect": "Allow",
      "Action": "kms:Decrypt",
      "Resource": "*"
    }
  ]
}
`,
  ci: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": { "Federated": "arn:aws:iam::111122223333:oidc-provider/token.actions.githubusercontent.com" },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": { "token.actions.githubusercontent.com:aud": "sts.amazonaws.com" },
        "StringLike": { "token.actions.githubusercontent.com:sub": "repo:logivia/*" }
      }
    }
  ]
}
`,
};

const inventaire = `Inventaire des identifiants du compte de production (extrait), 11 decembre 2026

Identite                Type                 Second facteur   Cle d'acces   Cree le      Dernier usage
----------------------  -------------------  ---------------  ------------  -----------  -------------
racine                  compte racine        oui (appli)      ACTIVE        2025-02-03   2026-03-14
julien.roche            federe (annuaire)    oui              aucune        -            2026-12-11
ci-deploiement          utilisateur local    -                ACTIVE        2024-09-20   2026-12-10
prestataire-migration   utilisateur local    non              ACTIVE        2026-05-12   2026-12-10
role-portail            role (pods)          -                temporaire    -            2026-12-11

Notes :
- Le contrat du prestataire de migration a pris fin le 31 juillet 2026.
- Le pipeline de deploiement utilise le role "deploiement-ci" par OpenID Connect depuis octobre 2026.
- Le groupe "developpeurs" (8 personnes) porte la politique developpeurs.json.
`;

const tp = {
  id: 'tp-relire-des-politiques-d-acces',
  type: 'pratique',
  titre: "TP : relire les politiques d'accès d'un compte cloud",
  dureeEstimeeMinutes: 20,
  objectif: "À la fin de ce TP, vous saurez **lire une politique d'accès** d'un fournisseur de cloud, repérer les droits trop larges, les ressources publiques et les rôles de confiance mal bornés, et **trier les identifiants** d'un compte pour éliminer les clés inutiles.",
  environnement: "- Un éditeur de texte.\n- Quatre politiques au format d'AWS IAM, le plus répandu (les autres fournisseurs ont des équivalents) : celle du groupe des développeurs, celle de l'espace de stockage des étiquettes (des PDF qui portent le nom et l'adresse des destinataires), celle du rôle de l'application du portail (qui lit et écrit les photos de preuve de livraison dans `logivia-photos-prod`), et la politique de confiance du rôle de déploiement utilisé par l'intégration continue du dépôt `logivia/portail`.\n- `inventaire-identifiants.txt` : les identités du compte de production.\n- Tout est fictif ; le numéro de compte `111122223333` est un exemple de la documentation.",
  fichiers: [
    { nom: 'politiques/developpeurs.json', langage: 'json', description: 'Politique du groupe des développeurs.', contenu: politiques.developpeurs },
    { nom: 'politiques/seau-etiquettes.json', langage: 'json', description: "Politique de l'espace de stockage des étiquettes.", contenu: politiques.seau },
    { nom: 'politiques/role-portail.json', langage: 'json', description: "Politique du rôle de l'application du portail.", contenu: politiques.portail },
    { nom: 'politiques/confiance-deploiement-ci.json', langage: 'json', description: 'Politique de confiance du rôle de déploiement.', contenu: politiques.ci },
    { nom: 'inventaire-identifiants.txt', langage: 'texte', description: 'Les identités du compte de production.', contenu: inventaire },
  ],
  etapes: [
    {
      titre: 'Lire chaque politique comme une phrase',
      markdown: "Pour chaque fichier, écrivez la phrase : « **qui** peut faire **quoi** sur **quelles ressources**, à **quelles conditions** ». Puis demandez-vous : est-ce ce qui est nécessaire, ou davantage ?",
      resultat: "Développeurs : toute action sur toute ressource, en production. Étiquettes : **n'importe qui sur Internet** (`Principal: \"*\"`) peut lire chaque étiquette, donc les noms et adresses des destinataires. Portail : toutes les actions de stockage sur **tous** les espaces, et le déchiffrement avec **toutes** les clés. Déploiement : n'importe quel dépôt de l'organisation `logivia`, sur n'importe quelle branche, peut endosser le rôle.",
    },
    {
      titre: "Trier l'inventaire",
      markdown: "Pour chaque identité de `inventaire-identifiants.txt`, décidez : garder, restreindre, ou supprimer. Cherchez les clés d'accès qui ne devraient pas exister.",
      resultat: "La clé du **compte racine** ne devrait pas exister. `ci-deploiement` est remplacé par le rôle fédéré depuis octobre, mais sa clé sert encore (dernier usage hier) : il faut trouver qui l'utilise. `prestataire-migration`, sans second facteur, a servi **après la fin du contrat** : c'est à traiter comme un incident possible. `julien.roche` (fédéré) et `role-portail` (identifiants temporaires) sont conformes.",
    },
    {
      titre: 'Corriger les politiques',
      markdown: "Réécrivez les trois politiques trop larges et la politique de confiance.",
      resultat: "Des actions et des ressources nommées, une condition `sub` exacte pour le déploiement, plus aucun `Principal: \"*\"`.",
    },
    {
      titre: 'Ordonner le plan',
      markdown: "Classez vos actions : qu'est-ce qui se fait dans l'heure, dans la semaine, dans le mois ?",
      resultat: "Dans l'heure : désactiver la clé du prestataire et ouvrir une analyse, fermer l'accès public aux étiquettes, supprimer la clé racine. Dans la semaine : restreindre le rôle du portail et la confiance du déploiement, retrouver l'usage de `ci-deploiement`. Dans le mois : remplacer l'accès des développeurs à la production par des rôles en lecture et un accès d'administration temporaire et tracé.",
    },
  ],
  verification: [
    { id: 'v1', texte: "J'ai repéré que les étiquettes sont lisibles par n'importe qui sur Internet" },
    { id: 'v2', texte: "J'ai repéré que le rôle de déploiement peut être endossé depuis n'importe quel dépôt et n'importe quelle branche" },
    { id: 'v3', texte: "J'ai repéré la clé d'accès du compte racine et la clé du prestataire utilisée après son contrat" },
    { id: 'v4', texte: "Ma politique du portail ne donne que la lecture et l'écriture des photos, avec une clé nommée" },
    { id: 'v5', texte: "Mon plan traite dans l'heure la clé du prestataire et l'accès public aux étiquettes" },
  ],
  solution: {
    titre: 'Les politiques corrigées et le plan',
    markdown: "**Rôle du portail** :\n\n```json\n{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    {\n      \"Sid\": \"PhotosLivraison\",\n      \"Effect\": \"Allow\",\n      \"Action\": [\"s3:GetObject\", \"s3:PutObject\"],\n      \"Resource\": \"arn:aws:s3:::logivia-photos-prod/*\"\n    },\n    {\n      \"Sid\": \"ClePhotos\",\n      \"Effect\": \"Allow\",\n      \"Action\": [\"kms:Decrypt\", \"kms:GenerateDataKey\"],\n      \"Resource\": \"arn:aws:kms:eu-west-3:111122223333:key/cle-photos\"\n    }\n  ]\n}\n```\n\n**Confiance du déploiement** : remplacer la condition par\n\n```json\n\"StringEquals\": {\n  \"token.actions.githubusercontent.com:aud\": \"sts.amazonaws.com\",\n  \"token.actions.githubusercontent.com:sub\": \"repo:logivia/portail:ref:refs/heads/main\"\n}\n```\n\n**Étiquettes** : supprimer la politique publique et activer le **blocage de l'accès public** au niveau du compte. Le portail sert chaque étiquette à son seul destinataire, après contrôle d'accès, par une **adresse présignée** valable quelques minutes.\n\n**Développeurs** : en production, un rôle en lecture seule des journaux et des métriques ; les modifications passent par le pipeline ; un rôle d'administration demandé pour une durée limitée, avec second facteur, et tracé.\n\n**Inventaire** :\n\n| Identité | Action |\n|---|---|\n| `prestataire-migration` | Désactiver la clé **tout de suite**, puis chercher dans les journaux d'audit ce qu'elle a fait depuis août ; prévenir Nadia : c'est peut-être un incident |\n| racine | Supprimer la clé, passer à une clé de sécurité matérielle, alerte sur toute connexion racine |\n| `ci-deploiement` | Chercher dans les journaux d'audit d'où vient l'usage d'hier (un vieux script ?), le migrer vers un rôle, puis supprimer l'utilisateur |\n| `julien.roche`, `role-portail` | Conformes |\n\n**Pourquoi l'étiquette publique est grave même si les adresses sont « difficiles à deviner »** : les noms des objets finissent dans des journaux, des courriels, des historiques de navigateur, et des outils parcourent les espaces de stockage publics en permanence. Rien de public ne doit contenir de données personnelles.",
  },
  nettoyage: "Rien à remettre en état : les politiques, le compte et les identités sont fictifs.",
  references: ['cis-benchmarks'],
};

const revision = fiches('fiches-k1', [
  ['Responsabilité partagée', 'Le fournisseur sécurise le cloud ; le client, ce qu\'il y met.'],
  ['Ce qui reste toujours au client', 'Les identités, les droits et les données.'],
  ['Compte racine', 'Second facteur matériel, aucune clé d\'accès, presque jamais utilisé.'],
  ['IAM', 'Qui peut faire quelle action, sur quelle ressource, à quelles conditions.'],
  ['Clé d\'accès permanente', 'Première cause de compromission des comptes cloud : à remplacer par des identifiants temporaires.'],
  ['Fédération OpenID Connect', 'Le pipeline prouve son identité par un jeton de la plateforme ; condition exacte sur le dépôt et la branche.'],
  ['Principal "*"', 'N\'importe qui sur Internet.'],
  ['SecNumCloud', 'Qualification de l\'ANSSI pour les offres de cloud les plus exigeantes.'],
]);

const qz = quiz('quiz-k1', 'Quiz du module 1', 8, [
  q('q1', "Sur un service Kubernetes géré, qui est responsable des droits d'accès au cluster ?", [
    ['Le client', true], ['Le fournisseur', false], ['Personne, c\'est automatique', false], ["L'ANSSI", false],
  ], 'Identités, droits et données restent toujours au client.'),
  q('q2', "D'où viennent la plupart des incidents de sécurité dans le cloud ?", [
    ['Des erreurs de configuration du client', true], ['Des failles des centres de données des fournisseurs', false], ['Des pannes de courant', false], ['Des ordinateurs quantiques', false],
  ], 'Stockage public, clé publiée, droit trop large.'),
  vf('q3', "Le compte racine d'un compte cloud devrait avoir une clé d'accès pour les scripts d'administration.", false, "Aucune clé pour la racine : elle a tous les droits, sans restriction possible."),
  q('q4', 'Comment un pod devrait-il obtenir ses droits sur les services du fournisseur ?', [
    ["Par l'identité de charge de travail du cluster, avec des identifiants temporaires", true], ["Par une clé d'accès dans une variable d'environnement", false], ['Par une clé dans l\'image', false], ['Avec le compte de Julien', false],
  ], 'Plus de clé durable à voler.'),
  q('q5', "Que signifie Principal: \"*\" dans la politique d'un espace de stockage ?", [
    ["N'importe qui, sur Internet, sans authentification", true], ['Tous les administrateurs', false], ['Tous les comptes de l\'organisation', false], ['Aucun accès', false],
  ], 'Un espace public ne doit contenir aucune donnée personnelle.'),
  q('q6', 'La politique de confiance du rôle de déploiement accepte le sujet « repo:logivia/* ». Quel risque ?', [
    ['N\'importe quel dépôt de l\'organisation, sur n\'importe quelle branche, peut déployer en production', true], ['Aucun, c\'est l\'organisation de Logivia', false], ['Le déploiement sera plus lent', false], ['Seuls les administrateurs peuvent déployer', false],
  ], 'La condition doit nommer le dépôt et la branche exacts.'),
  qm('q7', 'Lesquelles sont des erreurs de configuration classiques ? (plusieurs réponses)', [
    ['SSH ouvert à 0.0.0.0/0', true], ['Une base gérée avec une adresse publique', true], ["Des journaux d'audit conservés trois jours", true], ['Des comptes séparés pour la production et les essais', false],
  ], 'La séparation des comptes est une bonne pratique.'),
  q('q8', "Une clé d'un ancien prestataire a servi après la fin de son contrat. Que faire d'abord ?", [
    ['La désactiver, puis chercher dans les journaux d\'audit ce qu\'elle a fait', true], ['Lui envoyer un courriel', false], ['Attendre la prochaine revue des accès', false], ['La renouveler', false],
  ], "C'est peut-être un incident : couper d'abord, analyser ensuite."),
  vf('q9', "Les journaux d'audit de l'API du fournisseur doivent être envoyés dans un compte séparé où personne d'autre ne peut les effacer.", true, "Un attaquant qui a les droits d'administration chercherait à effacer ses traces."),
  q('q10', "Qu'est-ce que la qualification SecNumCloud ?", [
    ["Une qualification de l'ANSSI pour les offres de cloud qui répondent à ses exigences les plus élevées", true], ['Un logiciel de chiffrement', false], ['Une norme ISO', false], ['Un fournisseur de cloud', false],
  ], 'Elle est exigée pour certaines données de l\'État.', ['anssi-secnumcloud']),
]);

export default {
  id: 'k1-responsabilite-et-identites',
  titre: 'Responsabilité partagée et identités dans le cloud',
  resume: "Le modèle de responsabilité partagée selon le type de service, ce que change le cloud, le choix d'un fournisseur. Organiser les comptes, protéger le compte racine, des droits au moindre privilège, des rôles et des identifiants temporaires à la place des clés permanentes, et les erreurs de configuration classiques. TP : relire les politiques d'accès d'un compte cloud.",
  objectifs: [
    'Répartir les responsabilités entre fournisseur et client selon le type de service',
    'Organiser les comptes et protéger le compte racine',
    "Lire une politique d'accès et la ramener au moindre privilège",
    "Remplacer les clés d'accès permanentes par des identifiants temporaires",
  ],
  activites: [partage, comptes, relier, tp, revision, qz],
};
