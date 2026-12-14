import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches } from '../cyber-fondamentaux/h.mjs';

const reseau = lecon('le-reseau-du-cluster', 'Le réseau du cluster', 11, [
  texte(`
Par défaut, dans Kubernetes, **tous les pods peuvent parler à tous les pods**, dans tous les namespaces, et sortir vers Internet. Un pod compromis atteint donc la base de données d'une autre application, l'outil de supervision, le service de métadonnées du fournisseur. C'est l'inverse de la segmentation vue dans la formation « Réseaux et protocoles ».

### Les NetworkPolicy

Une **[[NetworkPolicy]]** dit quels flux un groupe de pods accepte (entrée) et émet (sortie), par étiquettes de pods, namespaces et adresses. Le principe est le même qu'un pare-feu : **tout refuser, puis ouvrir le nécessaire**.

\`\`\`yaml
# 1. Rien n'entre ni ne sort dans le namespace portail…
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: tout-refuser, namespace: portail }
spec:
  podSelector: {}
  policyTypes: ["Ingress", "Egress"]
---
# 2. …sauf le trafic du contrôleur d'entrée vers le portail…
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: entree-portail, namespace: portail }
spec:
  podSelector: { matchLabels: { app: portail } }
  ingress:
    - from:
        - namespaceSelector: { matchLabels: { kubernetes.io/metadata.name: ingress } }
      ports: [{ port: 8080 }]
\`\`\`

Puis une politique de **sortie** pour le portail : la résolution DNS du cluster, la base de données gérée sur son adresse et son port, l'API du partenaire. Rien d'autre : ni le service de métadonnées (\`169.254.169.254\`), ni Internet en général.

Points d'attention :

- les NetworkPolicy ne sont appliquées que si le **plugin réseau** du cluster les gère (Calico, Cilium, et la plupart des services gérés une fois l'option activée) ; sinon elles sont acceptées… et ignorées ;
- on oublie souvent le **DNS** : sans lui, plus rien ne marche, et la tentation est grande de tout rouvrir ;
- le blocage du **service de métadonnées** pour les pods se fait aussi côté fournisseur (exiger IMDSv2 avec une limite de saut, par exemple), pour qu'une SSRF dans un pod ne récupère pas les identifiants du nœud.

### L'entrée et le chiffrement

- Une seule porte d'entrée : le **contrôleur d'entrée** (Ingress ou Gateway), derrière l'équilibreur du fournisseur, qui porte TLS (certificats ACME, formation « Cryptographie appliquée »), et éventuellement un pare-feu applicatif.
- Les services internes restent de type \`ClusterIP\` : pas de \`LoadBalancer\` ou de \`NodePort\` ouvert par inadvertance.
- Entre les pods, un **maillage de services** (Istio, Linkerd) peut chiffrer et authentifier chaque flux par TLS mutuel, et décider qui parle à qui par identité plutôt que par adresse. Utile à grande échelle, pas indispensable pour commencer.`),
  encadre('a_retenir', 'À retenir', `
- Par défaut, tous les pods se parlent et sortent : il faut des NetworkPolicy.
- Tout refuser, puis ouvrir le nécessaire, en entrée et en sortie ; ne pas oublier le DNS.
- Bloquer l'accès des pods au service de métadonnées.
- Une seule entrée, avec TLS ; des services internes en ClusterIP.`),
  refs('k8s-network-policies', 'nsa-kubernetes'),
]);

const secrets = lecon('les-secrets-dans-le-cluster', 'Les secrets dans le cluster', 10, [
  texte(`
Un objet *Secret* de Kubernetes n'est qu'**encodé** en Base64 (formation « Cryptographie appliquée »). Pour qu'il mérite son nom :

1. **Chiffrer etcd** avec une clé du KMS du fournisseur (chiffrement par enveloppe) : une copie de la base ou d'une sauvegarde ne livre pas les secrets.
2. **Limiter qui les lit** : aucun \`get\` ou \`list\` sur \`secrets\` hors des comptes qui en ont besoin (module 3). Créer un pod qui monte un secret revient à le lire : le droit \`create\` sur les pods compte aussi.
3. **Ne jamais les versionner** : pas de *Secret* en clair dans le dépôt des manifestes. Deux approches :
   - un opérateur synchronise les secrets **depuis le coffre** (External Secrets Operator), ou un **pilote CSI** les monte directement depuis le coffre dans le pod, sans *Secret* intermédiaire ;
   - les secrets sont **chiffrés dans le dépôt** pour une clé que seul le cluster possède (Sealed Secrets, SOPS).
4. **Les monter en fichier** plutôt qu'en variable d'environnement quand c'est possible : les variables se retrouvent plus facilement dans les journaux, les rapports d'erreur et la sortie de \`kubectl describe\`.

### L'identité de charge de travail

Pour accéder aux services du fournisseur (stockage, base, KMS), le pod ne reçoit **aucune clé** : son compte de service Kubernetes est **associé à un rôle** du fournisseur, et la plateforme lui remet des identifiants temporaires (module 1). Le compte de service \`portail\` reçoit le rôle qui lit et écrit les photos de livraison, et lui seul.`),
  encadre('cas', 'Chez Logivia', `
Julien installe External Secrets Operator : le mot de passe de la base, la clé du partenaire et le secret de session viennent du coffre, et changent sans redéployer. Le dépôt des manifestes ne contient plus aucune valeur sensible, ce que l'analyse des secrets du pipeline vérifie à chaque modification.`),
  encadre('a_retenir', 'À retenir', `
- Un Secret est encodé, pas chiffré : chiffrer etcd avec le KMS.
- Limiter la lecture des secrets, et la création de pods qui les montent.
- Jamais en clair dans le dépôt : synchronisés depuis le coffre, ou chiffrés pour le cluster.
- Identité de charge de travail plutôt que clé pour les services du fournisseur.`),
  refs('k8s-secrets', 'nsa-kubernetes'),
]);

const surveiller = lecon('surveiller-et-entretenir', 'Surveiller et entretenir', 10, [
  texte(`
### Les trois sources de journaux

| Source | Ce qu'elle dit | Exemples d'alertes |
|---|---|---|
| **Audit de l'API du fournisseur** (module 1) | Qui a changé quoi dans le compte cloud | Une connexion racine, une clé d'accès créée, un stockage rendu public |
| **Audit du serveur d'API Kubernetes** | Qui a fait quoi dans le cluster | Lecture de secrets par un compte inhabituel, \`exec\` dans un pod de production, liaison à \`cluster-admin\`, pod privilégié refusé |
| **Journaux des applications et des nœuds** | Ce qui se passe dans les conteneurs | Erreurs en rafale, connexions refusées (module 5 de « Sécurité des applications web ») |

### La détection à l'exécution

Un outil de **détection à l'exécution** (Falco, Tetragon, ou celui du fournisseur) observe les appels système des conteneurs et signale ce qui n'est pas normal pour une application : un interpréteur de commandes lancé dans le conteneur du portail, un fichier écrit dans \`/usr/bin\`, une connexion vers un serveur de minage connu, la lecture du jeton du compte de service par un processus inattendu. Avec des images minimales et un système de fichiers en lecture seule, ces signaux deviennent très parlants : le portail n'a **aucune** raison de lancer \`sh\`.

### Entretenir

- **Les nœuds** : mises à jour automatiques du système, ou remplacement régulier des nœuds par une image à jour (plus simple et plus sûr que de les corriger un par un).
- **Kubernetes** : une montée de version planifiée, au moins une par an, avant la fin de support.
- **Les composants ajoutés** (contrôleur d'entrée, opérateurs, agents de supervision) : ils ont souvent des droits étendus, ils se mettent à jour comme le reste.
- **Les images** : analysées chaque jour en production, reconstruites régulièrement (module 2).`),
  encadre('a_retenir', 'À retenir', `
- Trois sources : audit du fournisseur, audit du serveur d'API, journaux des applications et des nœuds.
- La détection à l'exécution repère un shell, un fichier ou une connexion anormaux dans un conteneur.
- Nœuds, Kubernetes, composants ajoutés et images s'entretiennent en continu.`),
  refs('falco', 'nsa-kubernetes'),
]);

const scenario = {
  id: 'logivia-le-pod-qui-chauffe',
  type: 'scenario',
  titre: 'Logivia : le pod qui chauffe',
  dureeEstimeeMinutes: 6,
  contexte: "Mardi, 7 h 40. La supervision signale que les nœuds du cluster de préproduction tournent à 100 % de processeur depuis trois heures. Julien trouve, dans le namespace `essais`, un pod nommé `kube-proxy-update` que personne ne reconnaît, lancé à 4 h 12. Il vous appelle.",
  debut: 'n1',
  noeuds: {
    n1: {
      texte: "Quelle est la première chose à faire ?",
      choix: [
        { texte: "Isoler le pod par une NetworkPolicy qui coupe tout trafic, conserver ses informations (manifeste, journaux, image), puis réduire à zéro ce qui l'a créé", points: 2, retour: "Le pod ne communique plus, et les preuves sont gardées : on saura d'où il vient.", suivant: 'n2' },
        { texte: "Supprimer le pod tout de suite", points: 1, retour: "Le processeur redescend, mais on perd ses journaux et son manifeste ; et s'il est recréé par un déploiement ou une tâche planifiée, il revient dans une minute.", suivant: 'n2' },
        { texte: "Redémarrer tous les nœuds", points: 0, retour: "Les preuves disparaissent, et ce qui a créé le pod le recréera au redémarrage.", suivant: 'n2' },
      ],
    },
    n2: {
      texte: "Le pod tourne un mineur de cryptomonnaie. Comment est-il arrivé ? Où regardez-vous ?",
      choix: [
        { texte: "Dans les journaux d'audit du serveur d'API : quel compte a créé le pod, à 4 h 12, et depuis quelle adresse", points: 2, retour: "L'audit montre que le pod a été créé avec le compte de service `outil-ci` du namespace `essais`, dont le jeton figurait en clair dans un fichier du dépôt public d'un ancien stagiaire.", suivant: 'n3' },
        { texte: "Dans les journaux du mineur lui-même", points: 0, retour: "Ils disent combien il a miné, pas qui l'a lancé.", suivant: 'n3' },
        { texte: "Nulle part : l'important est qu'il soit arrêté", points: 0, retour: "Sans la cause, l'attaquant revient par le même chemin dès ce soir.", suivant: 'n3' },
      ],
    },
    n3: {
      texte: "Le compte `outil-ci` avait le droit de créer des pods dans tous les namespaces. Que faites-vous maintenant ?",
      choix: [
        { texte: "Révoquer le jeton, vérifier dans l'audit tout ce que ce compte a fait (secrets lus ?), réduire ses droits au strict nécessaire, et prévenir Nadia", points: 2, retour: "Couper, mesurer, corriger la cause, et informer la RSSI : c'est peut-être plus qu'un mineur. Les formations « Détection et supervision » et « Réponse aux incidents » y reviennent.", suivant: 'fin' },
        { texte: "Limiter le processeur des pods du namespace essais pour que ça ne se voie plus", points: 0, retour: "Le mineur tournerait plus lentement, et l'attaquant garderait un compte capable de créer des pods partout.", suivant: 'fin' },
        { texte: "Changer le mot de passe de Julien", points: 0, retour: "Ce n'est pas son compte qui a servi.", suivant: 'fin' },
      ],
    },
  },
  paliers: [
    { minPoints: 6, etoiles: 3, message: 'Excellent : isoler et garder les preuves, trouver la cause dans l\'audit, couper et corriger.' },
    { minPoints: 3, etoiles: 2, message: 'Bonne base. Relisez la leçon « Surveiller et entretenir » et les droits dangereux du module 3.' },
    { minPoints: 0, etoiles: 1, message: 'Relisez les leçons du module, puis rejouez.' },
  ],
};

const revision = fiches('fiches-k4', [
  ['Réseau par défaut', 'Tous les pods se parlent et sortent vers Internet.'],
  ['NetworkPolicy', 'Tout refuser, puis ouvrir le nécessaire, en entrée et en sortie.'],
  ['Piège du DNS', 'Une politique de sortie doit autoriser la résolution DNS du cluster.'],
  ['Service de métadonnées', 'Bloqué pour les pods : une SSRF y trouverait les identifiants du nœud.'],
  ['Secrets dans le dépôt', 'Jamais en clair : synchronisés depuis le coffre, ou chiffrés pour le cluster.'],
  ['Chiffrement d\'etcd', 'Avec une clé du KMS du fournisseur.'],
  ['Audit du serveur d\'API', 'Qui a lu des secrets, ouvert un terminal, créé un pod privilégié.'],
  ['Détection à l\'exécution', 'Un shell, un fichier ou une connexion anormaux dans un conteneur.'],
]);

const qz = quiz('quiz-k4', 'Quiz du module 4', 8, [
  q('q1', 'Sans NetworkPolicy, quels pods peuvent parler au pod de la base de données ?', [
    ['Tous les pods du cluster, dans tous les namespaces', true], ['Seulement ceux du même namespace', false], ['Aucun', false], ['Seulement ceux qui ont le mot de passe', false],
  ], "Par défaut, le réseau d'un cluster est plat.", ['k8s-network-policies']),
  q('q2', "Une politique « tout refuser » en sortie casse toute l'application. Quel oubli est le plus probable ?", [
    ['La résolution DNS du cluster', true], ['Le port 443 du contrôleur d\'entrée', false], ['Le protocole ICMP', false], ['Le serveur NTP', false],
  ], 'Sans DNS, plus aucun nom ne se résout.'),
  vf('q3', "Une NetworkPolicy est appliquée sur tous les clusters, quel que soit le plugin réseau.", false, "Elle est acceptée mais ignorée si le plugin réseau ne la gère pas."),
  q('q4', "Pourquoi bloquer l'accès des pods au service de métadonnées du fournisseur ?", [
    ['Pour qu\'un pod compromis, ou une SSRF, ne récupère pas les identifiants du nœud', true], ['Pour accélérer le réseau', false], ['Parce qu\'il est payant', false], ['Pour économiser des adresses', false],
  ], 'Formation « Sécurité des applications web », module 4.'),
  qm('q5', "Comment éviter les secrets en clair dans le dépôt des manifestes ? (plusieurs réponses)", [
    ['Les synchroniser depuis le coffre avec un opérateur', true], ['Les monter depuis le coffre avec un pilote CSI', true], ['Les chiffrer pour une clé du cluster (Sealed Secrets, SOPS)', true], ['Les encoder en Base64', false],
  ], "Base64 n'est pas un chiffrement.", ['k8s-secrets']),
  q('q6', 'Pourquoi le droit de créer des pods compte-t-il autant que celui de lire les secrets ?', [
    ['Un pod peut monter n\'importe quel secret du namespace et en afficher le contenu', true], ['Parce que les pods sont chers', false], ['Il ne compte pas', false], ['Parce que les pods sont publics', false],
  ], 'Créer un pod qui monte un secret revient à le lire.'),
  q('q7', 'Quelle source dit quel compte a créé un pod inconnu à 4 h 12 ?', [
    ["Les journaux d'audit du serveur d'API Kubernetes", true], ['Les journaux du pod', false], ['La facture du fournisseur', false], ['Le registre d\'images', false],
  ], 'Qui, quand, depuis où, quelle action.'),
  q('q8', "Que signale un outil de détection à l'exécution comme Falco ?", [
    ["Un comportement anormal dans un conteneur : un shell lancé, un fichier système modifié, une connexion suspecte", true], ['Les vulnérabilités des images', false], ['Les erreurs de syntaxe des manifestes', false], ['Les factures', false],
  ], 'Avec des images minimales, ces signaux sont très parlants.', ['falco']),
  vf('q9', "Remplacer régulièrement les nœuds par une image à jour est une façon valable de les corriger.", true, "Plus simple et plus sûr que de les corriger un par un."),
  q('q10', 'Face à un pod de minage inconnu, quelle est la meilleure première action ?', [
    ["L'isoler et garder ses informations, puis remonter à ce qui l'a créé", true], ['Redémarrer tous les nœuds', false], ['Ignorer, il ne vole pas de données', false], ['Supprimer le cluster', false],
  ], "Garder les preuves, puis trouver la cause dans l'audit."),
]);

export default {
  id: 'k4-reseau-secrets-surveillance',
  titre: 'Réseau, secrets et surveillance',
  resume: "Le réseau plat du cluster et les NetworkPolicy, en entrée et en sortie, le service de métadonnées, l'entrée et le chiffrement. Les secrets dans le cluster : etcd chiffré, droits, synchronisation depuis le coffre, identité de charge de travail. Les journaux d'audit, la détection à l'exécution et l'entretien. Un pod qui chauffe un mardi matin.",
  objectifs: [
    'Segmenter le réseau d\'un cluster avec des NetworkPolicy',
    'Protéger les secrets dans un cluster et éviter leur présence dans le dépôt',
    "Utiliser les journaux d'audit et la détection à l'exécution",
    'Réagir à un conteneur détourné en gardant les preuves',
  ],
  activites: [reseau, secrets, surveiller, scenario, revision, qz],
};
