import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches } from '../cyber-fondamentaux/h.mjs';

const surface = lecon('la-surface-d-un-cluster', "La surface d'attaque d'un cluster", 10, [
  texte(`
Un cluster Kubernetes est un système d'exploitation distribué : il démarre des programmes, leur donne des droits, du réseau et des secrets. Le compromettre, c'est compromettre tout ce qui y tourne.

### Les pièces qui comptent

| Pièce | Rôle | Ce qu'un attaquant y gagne |
|---|---|---|
| **Serveur d'API** | Point d'entrée unique de toutes les commandes (\`kubectl\`, pipelines, contrôleurs) | Avec des droits suffisants : tout le cluster |
| **etcd** | Base qui stocke tout l'état du cluster, *Secrets* compris | Tous les secrets, en clair si le chiffrement n'est pas activé |
| **kubelet** | Agent de chaque nœud, qui démarre les conteneurs | Les conteneurs du nœud, ses secrets |
| **Nœuds** | Les machines qui exécutent les pods | Tous les pods du nœud, et les identifiants du nœud |
| **Pods et comptes de service** | Les applications, chacune avec une identité | Les droits de ce compte de service sur l'API |

Sur un service **géré**, le fournisseur tient le serveur d'API et etcd ; reste au client de décider **qui** peut parler au serveur d'API et avec quels droits, et de protéger les nœuds et les pods.

### Le chemin typique d'une attaque

1. Une faille de l'application (formation « Sécurité des applications web ») donne l'exécution de commandes **dans un pod**.
2. L'attaquant lit le **jeton du compte de service** monté dans le pod (\`/var/run/secrets/kubernetes.io/serviceaccount/token\`), et interroge le serveur d'API avec.
3. Si ce compte a trop de droits, il lit les *Secrets*, crée un pod **privilégié** qui monte le disque du nœud, et prend la main sur le nœud.
4. Depuis le nœud, il atteint les autres pods, les identifiants du nœud auprès du fournisseur, le **service de métadonnées** du cloud.

Chaque étape a sa parade : corriger l'application, ne pas monter de jeton inutile, des droits RBAC minimaux, interdire les pods privilégiés, filtrer le réseau. C'est l'objet de ce module et du suivant.

### Les premiers réglages

- Le **serveur d'API** n'est pas ouvert à tout Internet : point d'accès privé, ou liste d'adresses autorisées.
- L'accès des personnes passe par la **fédération** d'identité (les comptes de l'entreprise, avec second facteur), pas par un fichier \`kubeconfig\` à certificat partagé, impossible à révoquer.
- La **version** de Kubernetes reste dans la fenêtre maintenue (environ quatorze mois par version) : les services gérés l'imposent tôt ou tard, mieux vaut le planifier.
- Le **chiffrement des *Secrets* dans etcd**, avec une clé du KMS du fournisseur, est activé.
- Les **journaux d'audit** du serveur d'API sont activés et envoyés vers le système central (module 4).`),
  encadre('a_retenir', 'À retenir', `
- Serveur d'API, etcd, kubelet, nœuds, comptes de service : les pièces qui comptent.
- Chemin typique : faille applicative, jeton du compte de service, droits trop larges, pod privilégié, nœud.
- Serveur d'API non exposé à tous, accès fédéré, version maintenue, Secrets chiffrés, audit activé.`),
  refs('nsa-kubernetes', 'cis-benchmarks'),
]);

const rbac = lecon('les-droits-rbac', 'Les droits dans le cluster : RBAC', 12, [
  texte(`
Kubernetes autorise chaque requête au serveur d'API avec le **[[RBAC]]** (*Role-Based Access Control*) :

- un **Role** liste des verbes (\`get\`, \`list\`, \`watch\`, \`create\`, \`update\`, \`delete\`…) sur des ressources (\`pods\`, \`secrets\`, \`deployments\`…), **dans un namespace** ;
- un **ClusterRole** fait de même pour **tout le cluster** ;
- un **RoleBinding** ou un **ClusterRoleBinding** attribue un rôle à des personnes, des groupes ou des **comptes de service**.

### Les droits dangereux

Certains droits valent, de fait, l'administration du cluster :

| Droit | Pourquoi il est dangereux |
|---|---|
| \`cluster-admin\`, ou \`*\` sur \`*\` | Tout, partout |
| \`get\` ou \`list\` sur \`secrets\` | Tous les secrets du namespace, dont des jetons d'autres comptes |
| \`create\` sur \`pods\` (ou sur les déploiements) | Créer un pod qui monte un secret, ou un pod privilégié si rien ne l'interdit |
| \`create\` sur \`pods/exec\` | Ouvrir un terminal dans n'importe quel pod du namespace |
| \`bind\`, \`escalate\`, \`impersonate\` | Se donner ou emprunter des droits supérieurs |
| \`update\` sur les \`ValidatingWebhookConfiguration\` | Désactiver les contrôles d'admission |

Attention à \`list\` sur les *Secrets* : il renvoie leur **contenu**, pas seulement leur nom.

### Les règles

- **Des rôles par namespace** plutôt que des rôles de cluster ; \`cluster-admin\` réservé à quelques personnes, pour des opérations rares et tracées.
- **Pas de jokers** (\`*\`) dans les verbes ou les ressources.
- **Un [[compte de service]] par application**, avec ses propres droits ; et pour la plupart des applications, qui n'ont **aucune** raison de parler au serveur d'API : \`automountServiceAccountToken: false\`. Le compte \`default\` de chaque namespace ne reçoit aucun droit.
- **Les droits des pipelines** : le pipeline de déploiement du portail peut mettre à jour les déploiements du namespace \`portail\`, rien d'autre ; pas de \`kubeconfig\` administrateur dans les secrets du pipeline.
- **Une revue régulière** des liaisons (\`kubectl get clusterrolebindings,rolebindings -A\`), et un outil qui répond à « qui peut lire les secrets ? » (\`kubectl auth can-i --list --as=…\`, ou des outils comme rbac-tool).`),
  encadre('cas', 'Chez Logivia', `
Pendant la migration, le prestataire a lié le compte de service \`default\` du namespace \`portail\` à \`cluster-admin\`, « pour que l'outil de déploiement marche ». Julien découvre la liaison en préparant le TP qui suit : avec elle, une simple faille d'exécution de commandes dans le portail donnerait tout le cluster.`),
  encadre('a_retenir', 'À retenir', `
- Role et RoleBinding par namespace ; ClusterRole et ClusterRoleBinding avec parcimonie.
- Droits dangereux : cluster-admin, lecture des secrets, création de pods, exec, bind, escalate, impersonate.
- Un compte de service par application, sans jeton monté s'il ne parle pas à l'API.
- Revoir les liaisons régulièrement.`),
  refs('k8s-rbac'),
]);

const pods = lecon('des-pods-durcis', 'Des pods durcis : contexte de sécurité et normes', 12, [
  texte(`
### Le contexte de sécurité d'un pod

Le \`securityContext\` traduit dans le manifeste les règles du module 2 :

\`\`\`yaml
spec:
  automountServiceAccountToken: false
  securityContext:
    runAsNonRoot: true
    runAsUser: 10001
    seccompProfile:
      type: RuntimeDefault
  containers:
    - name: portail
      image: registre.logivia.example/portail@sha256:…
      securityContext:
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities:
          drop: ["ALL"]
      resources:
        requests: { cpu: 200m, memory: 256Mi }
        limits: { memory: 512Mi }
\`\`\`

| Réglage | Effet |
|---|---|
| \`runAsNonRoot\`, \`runAsUser\` | Le conteneur refuse de démarrer en root |
| \`allowPrivilegeEscalation: false\` | Un programme setuid ne peut pas élever ses droits |
| \`readOnlyRootFilesystem: true\` | L'intrus ne peut ni déposer d'outil ni modifier l'application (un volume \`emptyDir\` pour \`/tmp\` si besoin) |
| \`capabilities.drop: ["ALL"]\` | Aucune capacité du noyau |
| \`seccompProfile: RuntimeDefault\` | Les appels système rares et dangereux sont bloqués |
| \`resources\` | Un pod emballé (ou un mineur de cryptomonnaie) n'affame pas le nœud |

Et ce qui ne doit **pas** apparaître : \`privileged: true\`, \`hostPID\`, \`hostIPC\`, \`hostNetwork\`, des volumes \`hostPath\`, des capacités ajoutées.

### Les normes de sécurité des pods

Kubernetes définit trois **[[normes de sécurité des pods]]** (*Pod Security Standards*) :

- **privileged** : aucune restriction, pour les composants système qui en ont réellement besoin (agents réseau, supervision des nœuds) ;
- **baseline** : interdit les élévations connues (mode privilégié, partage de l'hôte, \`hostPath\`, capacités dangereuses) sans rien exiger de l'application ;
- **restricted** : impose en plus les bonnes pratiques (non root, pas d'élévation, capacités retirées, seccomp).

Le contrôleur d'admission **Pod Security**, intégré à Kubernetes, les applique par namespace, avec une simple étiquette :

\`\`\`yaml
metadata:
  labels:
    pod-security.kubernetes.io/enforce: restricted
\`\`\`

Les modes \`warn\` et \`audit\` permettent de mesurer avant d'imposer. Pour des règles plus fines (registre autorisé, signature des images, étiquettes obligatoires, ressources), on ajoute un moteur de politiques : Kyverno ou OPA Gatekeeper.`),
  encadre('a_retenir', 'À retenir', `
- Non root, pas d'élévation, système de fichiers en lecture seule, aucune capacité, seccomp, ressources limitées.
- Jamais privileged, hostPID, hostNetwork, hostPath dans un pod applicatif.
- Normes : privileged, baseline, restricted ; restricted pour les applications.
- Pod Security par étiquette de namespace ; Kyverno ou Gatekeeper pour le reste.`),
  refs('k8s-pss', 'nsa-kubernetes'),
]);

const deploiement = `# portail/deploiement.yaml - fourni par le prestataire de migration (fictif)
apiVersion: apps/v1
kind: Deployment
metadata:
  name: portail
  namespace: portail
spec:
  replicas: 3
  selector:
    matchLabels:
      app: portail
  template:
    metadata:
      labels:
        app: portail
    spec:
      containers:
        - name: portail
          image: registre.logivia.example/portail:latest
          ports:
            - containerPort: 8080
          securityContext:
            privileged: true
            runAsUser: 0
          env:
            - name: DB_PASSWORD
              value: "Colis2025!Macon"
          volumeMounts:
            - name: journaux-hote
              mountPath: /var/log/hote
      volumes:
        - name: journaux-hote
          hostPath:
            path: /
`;

const rbacYaml = `# portail/rbac.yaml - fourni par le prestataire de migration (fictif)
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: portail-deploiement
subjects:
  - kind: ServiceAccount
    name: default
    namespace: portail
roleRef:
  kind: ClusterRole
  name: cluster-admin
  apiGroup: rbac.authorization.k8s.io
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: support-lecture
  namespace: portail
rules:
  - apiGroups: [""]
    resources: ["pods", "pods/log", "secrets"]
    verbs: ["get", "list", "watch"]
  - apiGroups: [""]
    resources: ["pods/exec"]
    verbs: ["create"]
`;

const namespace = `# portail/namespace.yaml (fictif)
apiVersion: v1
kind: Namespace
metadata:
  name: portail
  labels:
    equipe: portail
`;

const tp = {
  id: 'tp-auditer-des-manifestes',
  type: 'pratique',
  titre: 'TP : auditer les manifestes du portail',
  dureeEstimeeMinutes: 22,
  objectif: "À la fin de ce TP, vous saurez **auditer des manifestes Kubernetes** : repérer les pods qui affaiblissent l'isolation, les secrets en clair et les droits RBAC dangereux, puis **réécrire** les manifestes pour qu'ils passent la norme *restricted*.",
  environnement: "- Un éditeur de texte. Facultatif : un cluster de test (kind, minikube) pour appliquer vos manifestes corrigés, et `kubectl auth can-i` pour vérifier les droits.\n- Trois manifestes livrés par le prestataire de migration : le namespace, le déploiement du portail et les droits.\n- Le portail lit le mot de passe de sa base dans la variable `DB_PASSWORD`, écrit ses fichiers temporaires dans `/tmp`, et n'appelle jamais le serveur d'API Kubernetes. Le pipeline de déploiement utilise le compte de service `deploiement` (à créer).\n- Le rôle `support-lecture` est destiné au support de premier niveau, qui consulte l'état des pods et leurs journaux. Les valeurs sont fictives.",
  fichiers: [
    { nom: 'portail/namespace.yaml', langage: 'yaml', description: 'Le namespace du portail.', contenu: namespace },
    { nom: 'portail/deploiement.yaml', langage: 'yaml', description: 'Le déploiement du portail.', contenu: deploiement },
    { nom: 'portail/rbac.yaml', langage: 'yaml', description: 'Les droits du namespace.', contenu: rbacYaml },
  ],
  etapes: [
    {
      titre: 'Auditer le déploiement',
      markdown: "Relevez dans `deploiement.yaml` tout ce qu'interdit la norme *restricted*, et tout ce qui contredit les bonnes pratiques des modules 2 et 3.",
      resultat: "`privileged: true` et `runAsUser: 0` : évasion triviale. Un volume `hostPath` sur `/` de l'hôte, monté sous un nom trompeur (`journaux-hote`) : tout le disque du nœud est lisible et modifiable. Le mot de passe de la base **en clair** dans le manifeste, donc dans le dépôt. L'image `latest`. Aucune limite de ressources, pas de seccomp, capacités non retirées, système de fichiers modifiable, jeton du compte de service monté inutilement.",
    },
    {
      titre: 'Auditer les droits',
      markdown: "Pour chaque liaison et chaque rôle de `rbac.yaml`, dites qui reçoit quoi, et ce qu'un attaquant en ferait.",
      resultat: "Le compte `default` du namespace `portail`, donc **tous les pods** du namespace qui ne précisent pas de compte, est `cluster-admin` : une faille d'exécution dans le portail donne tout le cluster. Le rôle du support donne `list` sur les **secrets** (leur contenu) et `pods/exec` (un terminal dans le portail) : bien plus que consulter l'état et les journaux.",
    },
    {
      titre: 'Réécrire les manifestes',
      markdown: "Réécrivez les trois fichiers : namespace avec la norme *restricted* imposée, déploiement durci, droits minimaux pour le pipeline et pour le support.",
      resultat: "Un namespace étiqueté `restricted`, un déploiement qui passe cette norme (non root, pas d'élévation, lecture seule avec `/tmp` en `emptyDir`, capacités retirées, seccomp, ressources), le mot de passe dans un *Secret* alimenté par le coffre, un compte de service dédié au portail sans jeton, un rôle de déploiement limité, et un support en lecture des pods et journaux seulement.",
    },
    {
      titre: 'Mesurer les suites',
      markdown: "Ces manifestes tournent en production depuis trois semaines. Que faut-il faire en plus de les corriger ?",
      resultat: "Changer le mot de passe de la base (il est dans le dépôt), vérifier dans les journaux d'audit du serveur d'API ce qu'a fait le compte `default` du namespace `portail`, chercher d'autres liaisons à `cluster-admin`, et imposer la norme aux autres namespaces applicatifs.",
    },
  ],
  verification: [
    { id: 'v1', texte: "J'ai repéré le mode privilégié, root et le hostPath sur / de l'hôte" },
    { id: 'v2', texte: "J'ai repéré que le compte default du namespace est cluster-admin" },
    { id: 'v3', texte: "J'ai repéré que le rôle du support lit le contenu des secrets et peut ouvrir un terminal" },
    { id: 'v4', texte: 'Mon namespace impose la norme restricted, et mon déploiement la respecte' },
    { id: 'v5', texte: "J'ai prévu de changer le mot de passe de la base et de consulter l'audit du serveur d'API" },
  ],
  solution: {
    titre: 'Les manifestes corrigés',
    markdown: "```yaml\napiVersion: v1\nkind: Namespace\nmetadata:\n  name: portail\n  labels:\n    equipe: portail\n    pod-security.kubernetes.io/enforce: restricted\n    pod-security.kubernetes.io/enforce-version: latest\n---\napiVersion: v1\nkind: ServiceAccount\nmetadata:\n  name: portail\n  namespace: portail\nautomountServiceAccountToken: false\n---\napiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: portail\n  namespace: portail\nspec:\n  replicas: 3\n  selector:\n    matchLabels: { app: portail }\n  template:\n    metadata:\n      labels: { app: portail }\n    spec:\n      serviceAccountName: portail\n      automountServiceAccountToken: false\n      securityContext:\n        runAsNonRoot: true\n        runAsUser: 10001\n        seccompProfile: { type: RuntimeDefault }\n      containers:\n        - name: portail\n          image: registre.logivia.example/portail@sha256:<empreinte signée>\n          ports: [{ containerPort: 8080 }]\n          securityContext:\n            allowPrivilegeEscalation: false\n            readOnlyRootFilesystem: true\n            capabilities: { drop: [\"ALL\"] }\n          env:\n            - name: DB_PASSWORD\n              valueFrom:\n                secretKeyRef: { name: portail-base, key: mot-de-passe }\n          resources:\n            requests: { cpu: 200m, memory: 256Mi }\n            limits: { memory: 512Mi }\n          volumeMounts:\n            - { name: tmp, mountPath: /tmp }\n      volumes:\n        - name: tmp\n          emptyDir: { sizeLimit: 100Mi }\n```\n\n```yaml\napiVersion: v1\nkind: ServiceAccount\nmetadata: { name: deploiement, namespace: portail }\n---\napiVersion: rbac.authorization.k8s.io/v1\nkind: Role\nmetadata: { name: deploiement, namespace: portail }\nrules:\n  - apiGroups: [\"apps\"]\n    resources: [\"deployments\"]\n    verbs: [\"get\", \"list\", \"patch\", \"update\"]\n---\napiVersion: rbac.authorization.k8s.io/v1\nkind: RoleBinding\nmetadata: { name: deploiement, namespace: portail }\nsubjects: [{ kind: ServiceAccount, name: deploiement, namespace: portail }]\nroleRef: { kind: Role, name: deploiement, apiGroup: rbac.authorization.k8s.io }\n---\napiVersion: rbac.authorization.k8s.io/v1\nkind: Role\nmetadata: { name: support-lecture, namespace: portail }\nrules:\n  - apiGroups: [\"\"]\n    resources: [\"pods\", \"pods/log\"]\n    verbs: [\"get\", \"list\", \"watch\"]\n```\n\n**Remarques :**\n\n- Le *Secret* `portail-base` est alimenté par le coffre (External Secrets Operator ou pilote CSI, module 4) : la valeur n'est jamais dans le dépôt.\n- Le `ClusterRoleBinding` vers `cluster-admin` est **supprimé**, pas remplacé : le portail n'a besoin d'aucun droit sur l'API.\n- Le pipeline met à jour le déploiement ; il ne crée pas de pods, ne lit pas de secrets et n'ouvre pas de terminal.\n- Si le support doit vraiment ouvrir un terminal pour un dépannage, c'est un accès temporaire, demandé et tracé, pas un droit permanent.\n- Avec `enforce: restricted`, l'ancien déploiement aurait été **refusé** à l'admission : la norme empêche le retour de ces erreurs.\n- Le mot de passe de la base a été exposé dans le dépôt : il est changé. Les journaux d'audit du serveur d'API diront si le compte `default` du namespace a servi à autre chose qu'au déploiement.",
  },
  nettoyage: "Si vous avez appliqué les manifestes sur un cluster de test, supprimez le namespace (`kubectl delete namespace portail`). Les valeurs du TP sont fictives.",
  references: ['k8s-pss', 'k8s-rbac'],
};

const revision = fiches('fiches-k3', [
  ['Serveur d\'API', 'Point d\'entrée unique : non exposé à tous, accès fédéré.'],
  ['etcd', "Tout l'état du cluster, Secrets compris : chiffré avec une clé du KMS."],
  ['Jeton du compte de service', 'Monté dans chaque pod par défaut ; automountServiceAccountToken: false si inutile.'],
  ['Droits dangereux', 'cluster-admin, lecture des secrets, création de pods, exec, bind, escalate, impersonate.'],
  ['list sur les secrets', 'Renvoie leur contenu, pas seulement leur nom.'],
  ['securityContext', 'Non root, pas d\'élévation, lecture seule, drop ALL, seccomp RuntimeDefault.'],
  ['Normes de sécurité des pods', 'privileged, baseline, restricted.'],
  ['Pod Security', 'Étiquette de namespace : pod-security.kubernetes.io/enforce: restricted.'],
]);

const qz = quiz('quiz-k3', 'Quiz du module 3', 8, [
  q('q1', "Un attaquant exécute des commandes dans un pod. Que cherchera-t-il d'abord pour aller plus loin dans le cluster ?", [
    ['Le jeton du compte de service monté dans le pod', true], ['Le code source de l\'application', false], ['Le mot de passe de Julien', false], ['La version de Linux', false],
  ], "Avec lui, il parle au serveur d'API avec les droits du compte."),
  q('q2', "Que renvoie le droit list sur les secrets ?", [
    ['Le contenu des secrets', true], ['Seulement leurs noms', false], ['Seulement leur date de création', false], ['Rien, il faut get', false],
  ], 'Ce droit vaut lecture de tous les secrets du namespace.', ['k8s-rbac']),
  qm('q3', "Lesquels de ces droits permettent, de fait, de prendre plus de pouvoir dans le cluster ? (plusieurs réponses)", [
    ['create sur pods', true], ['create sur pods/exec', true], ['escalate ou bind sur les rôles', true], ['get sur pods/log', false],
  ], 'Lire les journaux d\'un pod est un droit de consultation.'),
  q('q4', "Le portail n'appelle jamais le serveur d'API Kubernetes. Que faire de son jeton de compte de service ?", [
    ['Ne pas le monter : automountServiceAccountToken: false', true], ['Lui donner cluster-admin au cas où', false], ['Le laisser, il ne sert à rien', false], ['Le copier dans l\'image', false],
  ], "Un jeton inutile ne sert qu'à l'attaquant."),
  q('q5', "Quelle norme de sécurité des pods convient à une application comme le portail ?", [
    ['restricted', true], ['privileged', false], ['baseline seulement', false], ['Aucune', false],
  ], 'privileged est réservé aux composants système qui en ont besoin.', ['k8s-pss']),
  q('q6', 'Comment imposer la norme restricted à tous les pods du namespace portail ?', [
    ['Avec l\'étiquette pod-security.kubernetes.io/enforce: restricted sur le namespace', true], ['En le demandant aux développeurs', false], ['Avec une NetworkPolicy', false], ['Avec un ClusterRoleBinding', false],
  ], 'Le contrôleur Pod Security, intégré à Kubernetes, refuse alors les pods non conformes.'),
  vf('q7', "Un volume hostPath sur / de l'hôte donne au conteneur l'accès à tout le disque du nœud.", true, "D'où son interdiction dès la norme baseline."),
  q('q8', 'Que fait readOnlyRootFilesystem: true ?', [
    ["L'intrus ne peut ni déposer d'outil ni modifier l'application dans le conteneur", true], ['Il chiffre le disque', false], ['Il empêche de lire les fichiers', false], ['Il rend le pod plus rapide', false],
  ], 'Un volume emptyDir pour /tmp si l\'application en a besoin.'),
  vf('q9', "Sur un Kubernetes géré, le fournisseur décide qui peut parler au serveur d'API et avec quels droits.", false, "C'est le client : le fournisseur tient le serveur, le client tient les droits."),
  q('q10', 'Pourquoi fixer des limites de ressources aux conteneurs ?', [
    ["Pour qu'un pod emballé ou détourné n'affame pas le nœud", true], ['Pour les rendre plus sûrs contre le XSS', false], ['Pour réduire la facture du registre', false], ["Ce n'est pas utile", false],
  ], 'Un mineur de cryptomonnaie consomme tout ce qu\'on lui laisse.', ['nsa-kubernetes']),
]);

export default {
  id: 'k3-securiser-le-cluster',
  titre: 'Sécuriser le cluster Kubernetes',
  resume: "La surface d'attaque d'un cluster et le chemin typique d'une attaque, du pod au nœud. Les droits RBAC : rôles, liaisons, droits dangereux, comptes de service. Des pods durcis par leur contexte de sécurité, et les normes de sécurité des pods imposées par namespace. TP : auditer les manifestes du portail.",
  objectifs: [
    "Décrire le chemin typique d'une attaque dans un cluster et ses parades",
    'Repérer les droits RBAC dangereux et les ramener au strict nécessaire',
    'Durcir un pod par son contexte de sécurité',
    'Imposer les normes de sécurité des pods à un namespace',
  ],
  activites: [surface, rbac, pods, tp, revision, qz],
};
