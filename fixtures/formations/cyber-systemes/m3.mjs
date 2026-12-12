import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, association } from '../cyber-fondamentaux/h.mjs';

const services = lecon('services-et-protocoles', 'Arrêter ce qui ne sert pas, restreindre ce qui reste', 11, [
  texte(`
Chaque **service** qui tourne est du code qui peut avoir une faille ; chaque service **à l'écoute** sur le réseau est une porte. Le premier geste de durcissement est donc de **désinstaller** ou d'**arrêter** ce qui ne sert pas, puis de **restreindre** ce qui reste.

### Faire la liste

Sous **Linux**, les services sont gérés par \`systemd\` :

\`\`\`bash
systemctl list-units --type=service --state=running
ss -tlnp
\`\`\`

La première commande liste les services en cours, la seconde ceux qui écoutent sur le réseau (vous l'avez utilisée dans la formation « Réseaux et protocoles »). Pour arrêter un service et l'empêcher de redémarrer : \`systemctl disable --now nom-du-service\`, et mieux encore, désinstaller le paquet.

Sous **Windows**, les services se listent avec \`Get-Service\`, et les **rôles et fonctionnalités** installés (serveur web, partage de fichiers, impression…) dans le gestionnaire de serveur. On retire les rôles inutiles plutôt que de seulement arrêter leurs services.

### Restreindre ce qui reste

- **Écouter au plus près.** Une base de données utilisée par une application installée sur le même serveur écoute sur \`127.0.0.1\`, pas sur toutes les interfaces.
- **Filtrer sur la machine elle-même.** Le pare-feu du système (nftables ou firewalld sous Linux, le pare-feu Windows) n'autorise que les connexions attendues, même à l'intérieur d'une zone. C'est la micro-segmentation vue dans « Réseaux et protocoles ».
- **Faire tourner chaque service avec son propre compte**, au moindre privilège (module 2), jamais en \`root\` ou en SYSTEM sans nécessité.`),
  texte(`
### Les vieux protocoles de Windows

Windows garde, pour la compatibilité, des protocoles anciens que les référentiels recommandent de désactiver :

| Protocole | Le risque | Le réglage |
|---|---|---|
| **SMB version 1** | Protocole de partage de fichiers des années 1990, exploité par le rançongiciel WannaCry en 2017 | Désinstaller la fonctionnalité (absente par défaut sur les versions récentes) |
| **LLMNR** et **NetBIOS** | Un attaquant sur le réseau local répond à la place d'un serveur introuvable et récupère des empreintes de mots de passe | Stratégie « Désactiver la résolution de noms multidiffusion » ; désactiver NetBIOS sur les cartes réseau |
| **Service d'impression** sur les contrôleurs de domaine | Une série de failles graves en 2021 (*PrintNightmare*) | Arrêter et désactiver le service là où on n'imprime pas |

Vous avez découvert l'attaque sur LLMNR et NetBIOS dans la formation « Réseaux et protocoles » : c'est ici qu'on la ferme, par **[[stratégie de groupe]]**, sur tout le parc à la fois.`),
  encadre('cas', "Chez Logivia : le serveur qui faisait tout", `
Le serveur de fichiers de Logivia faisait aussi serveur d'impression, serveur FTP et, découverte de Hugo, serveur web avec une page d'administration d'imprimante oubliée. Julien a déplacé l'impression sur un serveur dédié, remplacé le FTP par SFTP (formation « Réseaux et protocoles ») et désinstallé le serveur web. Le serveur de fichiers n'écoute plus que sur le port 445, et seulement pour les zones qui en ont besoin.`),
  encadre('a_retenir', 'À retenir', `
- Désinstaller plutôt qu'arrêter ; arrêter plutôt que laisser tourner.
- Ce qui reste : écoute au plus près, pare-feu de la machine, un compte de service dédié.
- Windows : SMB v1, LLMNR et NetBIOS désactivés ; pas de service d'impression sur les contrôleurs de domaine.`),
  refs('anssi-ad', 'ms-baselines'),
]);

const distance = lecon('administrer-a-distance', 'Administrer à distance : SSH et RDP', 9, [
  texte(`
Les accès d'administration sont les plus puissants : ce sont aussi ceux que les attaquants cherchent en premier. La formation « Réseaux et protocoles » a montré **d'où** on administre (une zone dédiée, un bastion). Ici, on règle **le service lui-même**.

### Le serveur SSH

Le comportement du serveur SSH se règle dans \`/etc/ssh/sshd_config\`. Les réglages essentiels :

| Directive | Valeur conseillée | Pourquoi |
|---|---|---|
| \`PermitRootLogin\` | \`no\` | On se connecte avec son compte, puis \`sudo\` |
| \`PasswordAuthentication\` | \`no\` | Clés seulement : pas de mot de passe à deviner ou à voler |
| \`KbdInteractiveAuthentication\` | \`no\` | Autre forme de saisie de mot de passe, à fermer aussi |
| \`PermitEmptyPasswords\` | \`no\` | Jamais de compte sans mot de passe |
| \`AllowGroups\` | un groupe dédié | Seuls les membres peuvent se connecter |
| \`MaxAuthTries\` | \`3\` | Limite les essais par connexion |
| \`X11Forwarding\`, \`AllowTcpForwarding\`, \`AllowAgentForwarding\` | \`no\` | Pas de tunnel ni de relais qui contournerait le cloisonnement |
| \`LogLevel\` | \`VERBOSE\` | Journalise l'empreinte de la clé utilisée à chaque connexion |

Avant de redémarrer le service, on **vérifie la syntaxe** avec \`sshd -t\`, et on **garde une session ouverte** pendant qu'on teste une nouvelle connexion : une erreur dans ce fichier peut couper tous les accès au serveur.

### Le bureau à distance Windows (RDP)

- Jamais exposé sur Internet : c'est l'une des premières portes d'entrée des rançongiciels.
- **Authentification au niveau du réseau** (NLA) obligatoire : l'utilisateur s'authentifie avant même que la session graphique ne s'ouvre.
- Autorisé seulement depuis la zone d'administration ou le bastion, par le pare-feu de la machine.
- Les droits de connexion à distance réservés à un groupe dédié, pas à tous les administrateurs.`),
  encadre('attention', 'Un fichier peut en cacher un autre', `
Sur les distributions récentes, \`sshd_config\` commence souvent par une ligne \`Include /etc/ssh/sshd_config.d/*.conf\`. Or le serveur SSH retient la **première** valeur lue pour chaque directive : un fichier de ce dossier (déposé par l'installateur ou un outil d'initialisation des machines virtuelles) peut rétablir \`PasswordAuthentication yes\` sans qu'on le voie dans le fichier principal. La commande \`sshd -T\`, lancée en \`root\`, affiche la configuration **réellement appliquée**.`),
  encadre('a_retenir', 'À retenir', `
- SSH : pas de root, pas de mot de passe, un groupe autorisé, pas de tunnels, journalisation détaillée.
- Vérifier avec \`sshd -t\`, contrôler la configuration réelle avec \`sshd -T\`, garder une session ouverte pendant le test.
- RDP : jamais sur Internet, NLA obligatoire, depuis la zone d'administration seulement.`),
  approfondir('Les recommandations de l\'ANSSI pour OpenSSH', `
L'ANSSI détaille dans ses recommandations pour un usage sécurisé d'OpenSSH le choix des algorithmes, la protection des clés privées, la configuration du client et du serveur, et l'usage d'un bastion. La page de manuel \`sshd_config\` décrit chaque directive et sa valeur par défaut, qui change parfois d'une version à l'autre : \`KbdInteractiveAuthentication\` a ainsi remplacé \`ChallengeResponseAuthentication\`, gardé comme alias.`, ['anssi-openssh', 'sshd-config']),
]);

const execution = lecon('limiter-ce-qui-s-execute', "Limiter ce qui peut s'exécuter", 9, [
  texte(`
Un attaquant qui a pris pied sur une machine veut **exécuter ses outils** : un script, un programme téléchargé, une macro. Plusieurs réglages lui compliquent la tâche.

### Sous Windows

- **Macros Office.** Depuis 2022, Microsoft bloque par défaut les macros des documents venus d'Internet. On garde ce réglage, et on le complète par stratégie de groupe : macros désactivées, sauf documents signés par l'entreprise.
- **PowerShell.** Outil d'administration remarquable, donc outil d'attaque aussi. On active la **journalisation des blocs de script** (chaque script exécuté est enregistré, même s'il est masqué), et on retire l'ancien moteur PowerShell 2.0 quand il est encore présent, car il ne sait rien journaliser.
- **[[Liste d'autorisation]].** *App Control for Business* (anciennement WDAC) ou AppLocker n'autorisent que les programmes signés par des éditeurs choisis ou installés dans des dossiers protégés. Un programme téléchargé dans \`Téléchargements\` ne se lance pas. C'est l'une des mesures les plus efficaces, et l'une des plus exigeantes à mettre en place : on commence en mode **audit**, qui journalise sans bloquer.
- **Microsoft Defender** propose des règles de réduction de la surface d'attaque, par exemple « empêcher les applications Office de créer des processus enfants ».

### Sous Linux

- **Options de montage.** Les dossiers où tout le monde peut écrire (\`/tmp\`, \`/var/tmp\`, \`/dev/shm\`) sont montés avec \`noexec\` (rien ne s'y exécute), \`nosuid\` (les bits setuid y sont ignorés) et \`nodev\`.
- **[[Contrôle d'accès obligatoire]].** **SELinux** (Red Hat, Fedora) et **AppArmor** (Debian, Ubuntu) confinent chaque service à ce qu'il a le droit de faire, **même s'il tourne en root**. Un serveur web compromis ne peut alors lire que ses propres fichiers. Le réflexe à proscrire : les désactiver au premier message d'erreur ; on corrige la politique à la place.
- **Démarrage sécurisé** (*Secure Boot*) : seul un chargeur de démarrage et un noyau signés démarrent.`),
  encadre('exemple', 'Chez Logivia : SELinux désactivé « temporairement »', `
Léa avait désactivé SELinux sur son serveur de test, deux ans plus tôt, pour qu'un outil fonctionne. Hugo le réactive en mode **permissif** (il journalise sans bloquer), relève pendant une semaine les refus qu'il aurait prononcés, corrige la politique pour l'outil de Léa, puis repasse en mode **appliqué** (*enforcing*). Coût : une demi-journée. La commande \`getenforce\` affiche le mode en cours.`),
  encadre('a_retenir', 'À retenir', `
- Windows : macros bloquées, PowerShell journalisé, liste d'autorisation (en audit d'abord), règles de Defender.
- Linux : \`noexec\`, \`nosuid\`, \`nodev\` sur les dossiers partagés ; SELinux ou AppArmor en mode appliqué.
- Un mécanisme de protection qui gêne se règle, il ne se désactive pas.`),
  refs('ms-baselines', 'anssi-linux'),
]);

const reglages = association('reglage-et-menace', "Ce que chaque réglage empêche", 4,
  "Associez chaque réglage à l'attaque qu'il rend plus difficile.", [
    ['`PasswordAuthentication no` sur le serveur SSH', 'Deviner ou réutiliser un mot de passe volé'],
    ['Désactiver LLMNR et NetBIOS', "Répondre à la place d'un serveur introuvable pour capter des empreintes"],
    ['Désinstaller SMB version 1', 'Exploiter une faille ancienne du partage de fichiers'],
    ['Monter `/tmp` avec `noexec`', 'Lancer un outil déposé dans un dossier ouvert à tous'],
    ['Liste d\'autorisation des programmes', "Exécuter un programme téléchargé par l'attaquant"],
    ['Journalisation des blocs de script PowerShell', 'Agir en PowerShell sans laisser de trace'],
  ], "Aucun réglage n'arrête tout ; chacun ferme un chemin précis. C'est leur accumulation, la défense en profondeur, qui rend l'attaque longue, coûteuse et visible.");

const sshd = `# /etc/ssh/sshd_config - srv-portail-test (extrait)
# Serveur de test du portail de suivi des colis.
# Interface d'administration : 10.10.0.41 (zone SERVEURS).
# Administrateurs : lea et julien, membres du groupe ssh-admins,
# qui se connectent depuis le bastion 10.40.0.10 avec leurs cles.

Port 22
ListenAddress 0.0.0.0
PermitRootLogin yes
PubkeyAuthentication yes
PasswordAuthentication yes
PermitEmptyPasswords yes
KbdInteractiveAuthentication yes
MaxAuthTries 10
LoginGraceTime 2m
X11Forwarding yes
AllowTcpForwarding yes
AllowAgentForwarding yes
PermitTunnel yes
LogLevel QUIET
UsePAM yes
`;

const tp = {
  id: 'tp-durcir-ssh',
  type: 'pratique',
  titre: 'TP : durcir la configuration du serveur SSH',
  dureeEstimeeMinutes: 20,
  objectif: "À la fin de ce TP, vous saurez **relire une configuration de serveur SSH**, la **corriger** selon les recommandations, et **préparer son application** sans risquer de vous couper l'accès au serveur.",
  environnement: "- Un éditeur de texte. Aucun serveur n'est nécessaire : la configuration est fournie dans le fichier `sshd_config`.\n- La leçon « Administrer à distance : SSH et RDP ». La page de manuel `sshd_config` (lien dans les références) décrit chaque directive.\n- Le contexte, rappelé en tête du fichier : un serveur de test dans la zone des serveurs, administré par Léa et Julien depuis le bastion, avec des clés SSH déjà installées.",
  fichiers: [
    { nom: 'sshd_config', langage: 'texte', description: 'La configuration actuelle du serveur SSH de srv-portail-test.', contenu: sshd },
  ],
  etapes: [
    {
      titre: 'Comprendre chaque directive',
      markdown: "Pour chaque ligne du fichier, notez en une phrase ce qu'elle autorise. Aidez-vous du tableau de la leçon et de la page de manuel.",
      resultat: "Vous avez une phrase par directive. Par exemple : `ListenAddress 0.0.0.0` signifie que le serveur écoute sur toutes ses interfaces ; `LogLevel QUIET` qu'il ne journalise presque rien.",
    },
    {
      titre: 'Lister les problèmes',
      markdown: "Repérez toutes les directives trop permissives, et ce qui **manque** au regard du contexte (qui doit pouvoir se connecter, et d'où).",
      resultat: "Vous trouvez au moins neuf problèmes : connexion de root, mots de passe acceptés, mots de passe vides acceptés, saisie interactive ouverte, dix essais par connexion, tunnels, relais et affichage X11 autorisés, journalisation quasi nulle, écoute sur toutes les interfaces, et aucune restriction aux membres de `ssh-admins`.",
    },
    {
      titre: 'Écrire la configuration corrigée',
      markdown: "Réécrivez le fichier en ne gardant que ce qui est nécessaire, avec les valeurs conseillées. Ajoutez la directive qui réserve la connexion au groupe `ssh-admins`.",
      resultat: "Votre fichier refuse root et les mots de passe, n'accepte que les clés, limite les essais, ferme tunnels et relais, journalise en mode `VERBOSE`, écoute sur `10.10.0.41` et réserve l'accès à `ssh-admins`.",
    },
    {
      titre: "Préparer l'application sans se couper l'accès",
      markdown: "Rédigez, dans l'ordre, les gestes que vous feriez sur le vrai serveur pour appliquer cette configuration en sécurité. Pensez à : la vérification des clés, la syntaxe, les fichiers inclus, la session de secours, le test, et le pare-feu.",
      resultat: "Votre procédure vérifie d'abord que Léa et Julien se connectent bien par clé, teste la syntaxe avec `sshd -t`, contrôle la configuration réelle avec `sshd -T`, recharge le service en gardant une session ouverte, teste une nouvelle connexion depuis le bastion, puis restreint SSH au bastion dans le pare-feu.",
    },
  ],
  verification: [
    { id: 'v1', texte: "Ma configuration refuse la connexion de root et l'authentification par mot de passe" },
    { id: 'v2', texte: "Ma configuration réserve la connexion au groupe ssh-admins" },
    { id: 'v3', texte: "J'ai fermé les tunnels, le relais de l'agent et l'affichage X11" },
    { id: 'v4', texte: 'J\'ai réglé la journalisation sur VERBOSE' },
    { id: 'v5', texte: "Ma procédure garde une session ouverte et vérifie la syntaxe avant de recharger le service" },
    { id: 'v6', texte: "Je sais qu'un fichier de sshd_config.d peut l'emporter sur le fichier principal, et comment le vérifier" },
  ],
  solution: {
    titre: 'Une configuration corrigée et sa procédure',
    markdown: "```text\n\nListenAddress 10.10.0.41\nPermitRootLogin no\nPubkeyAuthentication yes\nPasswordAuthentication no\nPermitEmptyPasswords no\nKbdInteractiveAuthentication no\nAuthenticationMethods publickey\nAllowGroups ssh-admins\nMaxAuthTries 3\nLoginGraceTime 30\nX11Forwarding no\nAllowTcpForwarding no\nAllowAgentForwarding no\nPermitTunnel no\nLogLevel VERBOSE\nUsePAM yes\n```\n\n`Port 22` peut rester : changer de port ne réduit que le bruit des robots, pas le risque. `UsePAM yes` reste utile pour les règles de session et de compte du système.\n\n**La procédure**\n\n1. Vérifier que `lea` et `julien` sont membres de `ssh-admins` et se connectent déjà **par clé** (sinon, la nouvelle configuration les bloquerait).\n2. Repérer les fichiers inclus : `ls /etc/ssh/sshd_config.d/`. Y supprimer ou corriger toute directive contraire (par exemple `PasswordAuthentication yes`).\n3. Tester la syntaxe : `sshd -t` (en root). Aucun message : la syntaxe est bonne.\n4. Contrôler la configuration réellement appliquée : `sshd -T | grep -Ei 'permitrootlogin|passwordauthentication|allowgroups'`.\n5. **Garder ouverte** la session en cours, puis recharger le service : `systemctl reload ssh` (Debian, Ubuntu) ou `systemctl reload sshd` (Red Hat). Sur les Ubuntu récents, où SSH démarre à la demande (`ssh.socket`), le changement de `ListenAddress` demande en plus `systemctl daemon-reload` puis `systemctl restart ssh.socket`.\n6. Depuis le bastion, ouvrir une **nouvelle** connexion. Si elle échoue, corriger depuis la session restée ouverte.\n7. Restreindre le port 22 au seul bastion `10.40.0.10` dans le pare-feu de la machine et dans celui de la zone.\n\n**Après** : la journalisation `VERBOSE` fait apparaître l'empreinte de la clé à chaque connexion ; le module 4 montre comment lire ces journaux.",
  },
  nettoyage: "Rien à remettre en état : le serveur est fictif. Gardez votre configuration corrigée comme modèle si vous administrez des serveurs Linux.",
  references: ['anssi-openssh', 'sshd-config'],
};

const revision = fiches('fiches-s3', [
  ['Le premier geste', "Désinstaller ce qui ne sert pas ; arrêter plutôt que laisser tourner."],
  ['Écouter au plus près', 'Un service utilisé localement écoute sur `127.0.0.1`, pas sur toutes les interfaces.'],
  ['Trois vieux protocoles Windows', 'SMB v1, LLMNR, NetBIOS : à désactiver par stratégie de groupe.'],
  ['SSH : les quatre réglages clés', 'Pas de root, pas de mot de passe, un groupe autorisé, pas de tunnels.'],
  ['Avant de recharger SSH', '`sshd -t` pour la syntaxe, `sshd -T` pour la configuration réelle, une session gardée ouverte.'],
  ['RDP', "Jamais sur Internet, NLA obligatoire, depuis la zone d'administration seulement."],
  ["Liste d'autorisation", "Seuls les programmes autorisés s'exécutent. Commencer en mode audit."],
  ['`noexec`, `nosuid`, `nodev`', 'Options de montage des dossiers ouverts à tous : rien ne s\'y exécute, les setuid y sont ignorés.'],
  ['SELinux, AppArmor', 'Confinent un service même root. Se règlent, ne se désactivent pas.'],
]);

const qz = quiz('quiz-s3', 'Quiz du module 3', 8, [
  q('q1', "Un service n'est plus utilisé sur un serveur. Quelle est la meilleure option ?", [
    ['Le désinstaller', true], ["L'arrêter, sans le désactiver", false], ['Le laisser, il ne gêne pas', false], ['Changer son port', false],
  ], "Désinstallé, il n'a plus de faille ni de mise à jour à suivre. Arrêté sans être désactivé, il redémarrera au prochain démarrage."),
  q('q2', "Une base de données n'est utilisée que par l'application installée sur le même serveur. Sur quelle adresse doit-elle écouter ?", [
    ['`127.0.0.1`', true], ['`0.0.0.0`', false], ["L'adresse publique du serveur", false], ['Peu importe, le pare-feu protège', false],
  ], "Écouter sur l'adresse de bouclage la rend injoignable depuis le réseau, même si le pare-feu est mal réglé."),
  vf('q3', "Désactiver LLMNR et NetBIOS sur les postes Windows empêche un attaquant présent sur le réseau local de capter des empreintes de mots de passe en répondant à la place d'un serveur.", true, "C'est l'attaque vue dans « Réseaux et protocoles ». Le réglage se déploie par stratégie de groupe sur tout le parc."),
  qm('q4', "Quelles directives conviennent à un serveur SSH durci ? (plusieurs réponses)", [
    ['`PermitRootLogin no`', true], ['`PasswordAuthentication no`', true], ['`AllowGroups ssh-admins`', true], ['`AllowTcpForwarding yes`', false],
  ], "On refuse root et les mots de passe, on réserve l'accès à un groupe, et on ferme les tunnels qui contourneraient le cloisonnement."),
  q('q5', "Vous modifiez `sshd_config` sur un serveur distant. Quelle précaution prendre avant de recharger le service ?", [
    ['Vérifier la syntaxe avec `sshd -t` et garder une session ouverte pendant le test', true], ['Redémarrer le serveur entier', false], ["Désactiver le pare-feu le temps de l'essai", false], ['Aucune', false],
  ], "Une erreur peut couper tous les accès. La session restée ouverte permet de corriger."),
  q('q6', "`PasswordAuthentication no` est bien dans `sshd_config`, mais le serveur accepte encore les mots de passe. Quelle est la cause probable ?", [
    ['Un fichier inclus de `sshd_config.d` fixe `PasswordAuthentication yes`, et la première valeur lue l\'emporte', true], ['Le serveur ignore cette directive', false], ['Il faut redémarrer le poste client', false], ['Les mots de passe sont toujours acceptés en SSH', false],
  ], "`sshd -T` affiche la configuration réellement appliquée et lève le doute."),
  q('q7', "Pourquoi active-t-on la journalisation des blocs de script PowerShell ?", [
    ['Pour enregistrer le contenu des scripts exécutés, même masqués par l\'attaquant', true], ['Pour accélérer PowerShell', false], ['Pour bloquer tous les scripts', false], ['Pour chiffrer les scripts', false],
  ], "PowerShell est un outil d'attaque courant ; ses journaux permettent de voir ce qui a été exécuté."),
  q('q8', "Comment déployer une liste d'autorisation des programmes sans bloquer l'activité ?", [
    ["Commencer en mode audit, qui journalise sans bloquer, puis passer en mode appliqué", true], ['L\'appliquer directement sur tout le parc', false], ['Ne l\'appliquer qu\'aux serveurs exposés', false], ['Autoriser tous les programmes du dossier Téléchargements', false],
  ], "Le mode audit révèle les programmes légitimes oubliés avant qu'ils ne soient bloqués."),
  vf('q9', "SELinux bloque un outil légitime : le plus sûr est de le désactiver sur ce serveur.", false, "On passe temporairement en mode permissif pour relever les refus, on corrige la politique, puis on revient en mode appliqué."),
  q('q10', "Que fait l'option de montage `noexec` sur `/tmp` ?", [
    ['Elle empêche d\'exécuter des programmes déposés dans `/tmp`', true], ['Elle empêche d\'écrire dans `/tmp`', false], ['Elle chiffre `/tmp`', false], ['Elle vide `/tmp` à chaque démarrage', false],
  ], "Un attaquant dépose souvent ses outils dans un dossier ouvert à tous ; `noexec` l'empêche de les lancer directement."),
]);

export default {
  id: 's3-services-et-configuration',
  titre: 'Services, administration à distance et exécution',
  resume: "Désinstaller ce qui ne sert pas et restreindre ce qui reste ; désactiver les vieux protocoles de Windows (SMB v1, LLMNR, NetBIOS) ; durcir SSH et RDP ; limiter ce qui peut s'exécuter (macros, PowerShell, liste d'autorisation, noexec, SELinux et AppArmor). TP : durcir la configuration d'un serveur SSH sans se couper l'accès.",
  objectifs: [
    "Inventorier les services d'une machine et réduire ceux qui écoutent sur le réseau",
    'Désactiver les protocoles Windows anciens recommandés par les référentiels',
    'Durcir la configuration d\'un serveur SSH et l\'appliquer sans perdre l\'accès',
    "Citer les règles de base d'un bureau à distance Windows",
    "Décrire les mécanismes qui limitent l'exécution de programmes sous Windows et Linux",
  ],
  activites: [services, distance, execution, reglages, tp, revision, qz],
};
