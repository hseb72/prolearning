import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, ordre } from '../cyber-fondamentaux/h.mjs';

const code = lecon('tout-decrire-en-code', 'Tout décrire en code, et le vérifier', 12, [
  texte(`
Un compte cloud configuré à la main, clic après clic, dérive : personne ne sait plus pourquoi tel port est ouvert, ni qui a créé tel espace de stockage. La réponse : **décrire toute l'infrastructure en code**, la relire et la vérifier comme du code.

### L'infrastructure en code

Avec l'**[[infrastructure en code]]** (Terraform, OpenTofu, Pulumi, les modèles du fournisseur), les réseaux, les comptes de service, les espaces de stockage et le cluster sont décrits dans des fichiers versionnés. Chaque changement passe par une **demande de fusion**, relue, testée, puis appliquée par un pipeline. Les bénéfices pour la sécurité :

- une **revue** avant chaque changement, et un **historique** de qui a changé quoi, et pourquoi ;
- la **reconstruction** à l'identique d'un environnement (utile après un incident, et pour la reprise d'activité) ;
- la **vérification automatique** avant application : des analyseurs (Checkov, KICS, Trivy en mode configuration) signalent un stockage public, une base avec une adresse publique, un chiffrement désactivé, un port d'administration ouvert à tous ;
- la **détection des dérives** : un écart entre le code et la réalité signale une modification manuelle, à expliquer.

Le fichier d'état de Terraform contient souvent des secrets en clair : il se range dans un stockage chiffré, aux droits restreints, jamais dans le dépôt.

### GitOps pour le cluster

Pour le cluster, l'approche **[[GitOps]]** (Argo CD, Flux) va plus loin : un agent dans le cluster compare en permanence les manifestes du dépôt à ce qui tourne, et **rétablit** l'état décrit. Plus personne n'a besoin de droits d'écriture directs sur le cluster de production : on modifie le dépôt, l'agent applique. Les droits d'administration se réduisent à l'agent et à quelques comptes d'urgence.

### Les politiques en code

Les règles de sécurité elles-mêmes s'écrivent en code et s'appliquent automatiquement, à plusieurs endroits :

| Où | Outil | Exemple de règle |
|---|---|---|
| Dans le pipeline, sur les fichiers | Checkov, Conftest | Aucun espace de stockage sans blocage de l'accès public |
| À l'admission dans le cluster | Kyverno, OPA Gatekeeper, Pod Security | Images signées du registre de Logivia seulement ; norme *restricted* |
| Sur le compte cloud en marche | Règles de l'organisation, outils de gestion de la posture | Interdire la création de clés d'accès ; alerter sur une ressource publique |

Ces outils de **gestion de la posture de sécurité du cloud** ([[CSPM]], *Cloud Security Posture Management*) comparent en continu la configuration réelle des comptes à un référentiel, comme les **benchmarks du CIS**, et signalent les écarts. Pour Kubernetes, \`kube-bench\` vérifie les nœuds et la configuration du cluster par rapport au benchmark du CIS.`),
  encadre('cas', 'Chez Logivia', `
Julien décrit le compte de production en Terraform et le cluster en GitOps : le pipeline refuse un stockage public ou un pod privilégié avant même qu'il existe. Le prestataire de migration n'aurait pas pu lier \`cluster-admin\` au compte \`default\` : la modification aurait dû passer par une demande de fusion relue, et une politique Kyverno l'aurait refusée.`),
  encadre('a_retenir', 'À retenir', `
- Infrastructure en code : revue, historique, reconstruction, vérification, détection des dérives.
- L'état de Terraform contient des secrets : stockage chiffré, droits restreints.
- GitOps : l'agent applique le dépôt, plus personne n'écrit directement en production.
- Politiques en code : dans le pipeline, à l'admission, sur le compte en marche.`),
  refs('cis-benchmarks', 'kyverno'),
]);

const reprise = lecon('reprendre-et-partir', 'Reprendre après un incident, et pouvoir partir', 10, [
  texte(`
### La reprise d'activité dans le cloud

Le cloud ne sauvegarde pas à votre place. Le fournisseur garantit la disponibilité de ses services, pas la récupération de **vos** données après une suppression, un chiffrement par rançongiciel ou une erreur.

- **Les données** : sauvegardes des bases gérées (avec restauration à un instant donné), versions et verrouillage des objets stockés (rétention qu'on ne peut pas raccourcir, même administrateur).
- **Une copie hors du compte** : une sauvegarde dans le même compte disparaît avec lui si un attaquant en prend le contrôle. On copie vers un compte séparé, aux droits distincts, voire vers une autre région ou un autre fournisseur.
- **La configuration** : elle est dans le dépôt (infrastructure en code, GitOps). Recréer l'environnement, c'est rejouer le code, puis restaurer les données.
- **Les secrets et les clés** : la clé du KMS qui chiffre les sauvegardes doit survivre à l'incident ; une clé supprimée rend les sauvegardes illisibles.
- **L'exercice** : une reprise n'est réelle qu'une fois **exercée et chronométrée**, en comparant le temps obtenu à l'objectif fixé par le métier.

### La réversibilité

Pouvoir **quitter** un fournisseur fait partie de la sécurité (disponibilité, dépendance, évolution du contexte juridique) :

- privilégier les briques standard (Kubernetes, PostgreSQL, stockage compatible S3) quand le service propriétaire n'apporte pas de bénéfice décisif ;
- prévoir dans le contrat la restitution des données, dans un format ouvert, et leur effacement ;
- garder l'infrastructure en code, qui documente ce qu'il faudrait reconstruire ailleurs.

Le règlement européen sur les données (*Data Act*) impose aux fournisseurs de faciliter ce changement depuis 2025.`),
  encadre('a_retenir', 'À retenir', `
- Le fournisseur garantit son service, pas la récupération de vos données.
- Sauvegardes versionnées et verrouillées, copiées hors du compte ; clés qui survivent à l'incident.
- Configuration dans le dépôt : reconstruire, puis restaurer ; exercer et chronométrer.
- Réversibilité : briques standard, clauses de restitution, infrastructure en code.`),
  refs('anssi-secnumcloud'),
]);

const placer = ordre('remonter-la-chaine', "Remonter la chaîne : de l'idée à l'alerte", 3,
  "Une modification du réseau du cluster (ouvrir la sortie du portail vers un nouveau partenaire) suit le chemin GitOps de Logivia. Remettez les étapes dans l'ordre.", [
    'Julien modifie la NetworkPolicy dans le dépôt des manifestes',
    "Le pipeline analyse les manifestes et vérifie qu'aucun secret ni flux ouvert à tous n'y figure",
    'Léa relit et approuve la demande de fusion',
    "L'agent GitOps applique la modification au cluster, et l'admission la contrôle",
    "L'outil de gestion de la posture vérifie en continu que le cluster correspond au référentiel",
  ], "Écrire, vérifier automatiquement, relire, appliquer par l'agent, surveiller en continu : personne n'a modifié le cluster à la main.");

const scenario = {
  id: 'logivia-la-bascule-du-portail',
  type: 'scenario',
  titre: 'Logivia : la bascule du portail dans le cloud',
  dureeEstimeeMinutes: 6,
  contexte: "La bascule du portail vers le cloud est prévue dans dix jours. Le prestataire de migration est pressé ; Julien et Nadia vous demandent de trancher trois sujets restés ouverts.",
  debut: 'n1',
  noeuds: {
    n1: {
      texte: "Le prestataire propose de garder, « le temps de la bascule », un accès administrateur au compte de production avec une clé d'accès, « comme pendant la migration ». Que répondez-vous ?",
      choix: [
        { texte: "Un rôle fédéré, nominatif, avec second facteur, limité aux actions de la bascule et à une période fixée, avec une alerte sur son usage", points: 2, retour: "Le prestataire peut travailler, chaque action est tracée à son nom, et l'accès s'éteint de lui-même.", suivant: 'n2' },
        { texte: "D'accord, on supprimera la clé après", points: 0, retour: "C'est exactement la clé qui a servi après la fin de son contrat, dans le TP du module 1.", suivant: 'n2' },
        { texte: "Aucun accès : le prestataire envoie ses commandes à Julien, qui les tape", points: 1, retour: "Sûr, mais lent, et Julien tape des commandes qu'il ne comprend pas toujours. Un accès borné et tracé fait mieux.", suivant: 'n2' },
      ],
    },
    n2: {
      texte: "Les sauvegardes de la base gérée sont activées, dans le même compte que la production. Est-ce suffisant ?",
      choix: [
        { texte: "Non : copier les sauvegardes vers un compte séparé, verrouillées, avec une clé de chiffrement qui survit à la perte du compte de production, et exercer une restauration avant la bascule", points: 2, retour: "Un attaquant administrateur de la production ne peut plus effacer les sauvegardes, et la restauration est prouvée.", suivant: 'n3' },
        { texte: "Oui, le fournisseur garantit ses services", points: 0, retour: "Il garantit son service, pas la récupération de vos données après une suppression par un attaquant qui a vos droits.", suivant: 'n3' },
        { texte: "Ajouter une deuxième sauvegarde quotidienne dans le même compte", points: 0, retour: "Elle disparaîtrait avec la première.", suivant: 'n3' },
      ],
    },
    n3: {
      texte: "L'analyse de posture signale encore 14 écarts au benchmark du CIS, dont 2 élevés (journaux d'audit conservés 7 jours, serveur d'API Kubernetes ouvert à tout Internet). Faut-il repousser la bascule ?",
      choix: [
        { texte: "Corriger les deux écarts élevés avant la bascule, ils prennent une heure ; planifier les 12 autres avec un responsable et une date", points: 2, retour: "Une décision proportionnée : les écarts graves et faciles d'abord, les autres suivis.", suivant: 'fin' },
        { texte: "Repousser jusqu'à zéro écart", points: 0, retour: "Zéro écart n'est pas un objectif réaliste ; certains écarts sont même des choix documentés.", suivant: 'fin' },
        { texte: "Basculer et voir après", points: 0, retour: "Un serveur d'API ouvert à tous et des journaux qui s'effacent en une semaine : le jour d'un incident, on ne saurait rien.", suivant: 'fin' },
      ],
    },
  },
  paliers: [
    { minPoints: 6, etoiles: 3, message: 'Excellent : accès borné, sauvegardes hors du compte, et des priorités claires.' },
    { minPoints: 3, etoiles: 2, message: 'Bonne base. Relisez le module 1 et la leçon sur la reprise d\'activité.' },
    { minPoints: 0, etoiles: 1, message: 'Relisez les leçons du module, puis rejouez.' },
  ],
};

const suite = lecon('et-maintenant', 'Et maintenant : la suite du cursus', 3, [
  texte(`
Vous savez maintenant répartir les responsabilités avec un fournisseur de cloud, ramener des droits au moindre privilège et éliminer les clés permanentes, construire des images sûres et vérifier leur origine, durcir un cluster Kubernetes (droits, pods, réseau, secrets), surveiller et entretenir, tout décrire en code et préparer la reprise.

Deux formations terminent le cursus :

- **Détection et supervision** : rassembler les journaux du fournisseur, du cluster et des applications, et repérer une attaque en cours ;
- **Réponse aux incidents et gestion de crise** : que faire, et dans quel ordre, quand l'alerte est réelle.

Logivia continue : le portail tourne dans le cloud, son compte n'a plus aucune clé permanente, et son cluster refuse les pods privilégiés et les images non signées.`),
  encadre('a_retenir', 'Trois vérifications à faire cette semaine', `
1. Lister les clés d'accès permanentes de vos comptes cloud, avec leur propriétaire et leur dernier usage.
2. Chercher les liaisons à \`cluster-admin\` dans un cluster que vous gérez (\`kubectl get clusterrolebindings -o wide\`).
3. Vérifier que les sauvegardes de votre application sont copiées hors du compte qui les produit.`),
], { obligatoire: false });

const revision = fiches('fiches-k5', [
  ['Infrastructure en code', 'Revue, historique, reconstruction, vérification avant application, détection des dérives.'],
  ['État de Terraform', 'Contient des secrets : stockage chiffré, droits restreints, jamais dans le dépôt.'],
  ['GitOps', "Un agent applique le dépôt ; plus d'écriture directe en production."],
  ['Politiques en code', 'Dans le pipeline, à l\'admission, sur le compte en marche.'],
  ['CSPM', 'Compare en continu la configuration des comptes à un référentiel.'],
  ['kube-bench', 'Vérifie un cluster par rapport au benchmark du CIS.'],
  ['Sauvegardes cloud', 'Versionnées, verrouillées, copiées hors du compte ; restauration exercée.'],
  ['Réversibilité', 'Briques standard, restitution des données prévue au contrat.'],
]);

const qz = quiz('quiz-k5', 'Quiz du module 5', 8, [
  qm('q1', "Qu'apporte l'infrastructure en code à la sécurité ? (plusieurs réponses)", [
    ['Une revue avant chaque changement', true], ['Un historique de qui a changé quoi', true], ['La reconstruction à l\'identique', true], ['La suppression des vulnérabilités des images', false],
  ], 'Les images ont leurs propres analyses (module 2).'),
  q('q2', 'Où ranger le fichier d\'état de Terraform ?', [
    ['Dans un stockage chiffré aux droits restreints', true], ['Dans le dépôt, avec le code', false], ['Sur le poste de Julien', false], ['Dans un espace de stockage public', false],
  ], 'Il contient souvent des secrets en clair.'),
  q('q3', "Avec GitOps, comment une modification arrive-t-elle dans le cluster de production ?", [
    ["Par le dépôt : un agent du cluster applique ce qui y est décrit", true], ['Par kubectl, depuis le poste de l\'administrateur', false], ['Par courriel', false], ['Par le fournisseur', false],
  ], "Plus personne n'a besoin d'écrire directement dans le cluster."),
  q('q4', "Que fait un outil de gestion de la posture de sécurité du cloud (CSPM) ?", [
    ['Il compare en continu la configuration réelle des comptes à un référentiel', true], ['Il chiffre les données', false], ['Il remplace le pare-feu', false], ['Il analyse le code source', false],
  ], 'Par exemple aux benchmarks du CIS.', ['cis-benchmarks']),
  q('q5', "À quel moment une politique Kyverno refuse-t-elle un pod privilégié ?", [
    ["À l'admission, quand le pod est soumis au serveur d'API", true], ['Pendant la construction de l\'image', false], ['Une semaine après', false], ['Jamais, elle ne fait qu\'avertir', false],
  ], 'Elle peut aussi seulement avertir ou auditer, selon son mode.', ['kyverno']),
  vf('q6', "Le fournisseur de cloud garantit la récupération de vos données si un attaquant les supprime avec vos droits.", false, "Il garantit son service ; la sauvegarde de vos données vous revient."),
  q('q7', 'Pourquoi copier les sauvegardes dans un compte séparé ?', [
    ['Un attaquant qui contrôle le compte de production ne peut pas les effacer', true], ['Pour payer moins cher', false], ['Parce que c\'est plus rapide', false], ['Ce n\'est pas utile', false],
  ], 'Avec un verrouillage qui empêche de raccourcir la rétention.'),
  q('q8', 'Que se passe-t-il si la clé du KMS qui chiffre les sauvegardes est supprimée ?', [
    ['Les sauvegardes deviennent illisibles', true], ['Rien, les sauvegardes sont en clair', false], ['La clé est recréée automatiquement à l\'identique', false], ['Les données sont déchiffrées', false],
  ], "La clé doit survivre à l'incident."),
  q('q9', "Le prestataire veut garder une clé d'administrateur « le temps de la bascule ». Quelle est la meilleure réponse ?", [
    ['Un rôle fédéré nominatif, avec second facteur, limité en actions et en durée', true], ['Accepter, et supprimer la clé après', false], ['Lui donner le compte racine', false], ['Lui donner la clé de Julien', false],
  ], "Chaque action est tracée à son nom, et l'accès s'éteint seul."),
  vf('q10', "Pouvoir quitter un fournisseur de cloud fait partie de la sécurité.", true, 'Disponibilité, dépendance et évolution du contexte juridique.'),
]);

export default {
  id: 'k5-tenir-dans-la-duree',
  titre: 'Tenir dans la durée',
  resume: "Tout décrire en code et le vérifier : infrastructure en code, GitOps, politiques en code dans le pipeline, à l'admission et sur le compte en marche, gestion de la posture et benchmarks du CIS. Reprendre après un incident (sauvegardes hors du compte, reconstruction, exercice) et pouvoir partir. Décider de la bascule du portail, puis la suite du cursus.",
  objectifs: [
    "Expliquer ce qu'apportent l'infrastructure en code et GitOps à la sécurité",
    'Placer les politiques en code dans le pipeline, à l\'admission et sur le compte',
    'Organiser des sauvegardes qui résistent à la prise de contrôle du compte',
    'Prendre en compte la réversibilité dans le choix et l\'usage d\'un fournisseur',
  ],
  activites: [code, reprise, placer, scenario, suite, revision, qz],
};
