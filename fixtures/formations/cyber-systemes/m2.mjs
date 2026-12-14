import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, association } from '../cyber-fondamentaux/h.mjs';

const comptes = lecon('comptes-et-privileges', 'Les comptes d\'un système et leurs privilèges', 12, [
  texte(`
Dans l'attaque qui a paralysé le concurrent de Logivia (formation « Fondamentaux »), tout a basculé quand les attaquants ont trouvé le mot de passe d'un **compte administrateur**. Ce module porte sur ce qui rend ce moment difficile : des comptes peu nombreux, aux droits limités, bien séparés.

### Trois sortes de comptes

- Les **comptes de personnes** : un par personne, jamais partagés, pour savoir qui a fait quoi.
- Les **comptes d'administration** : réservés aux tâches d'administration, distincts du compte de tous les jours (messagerie, navigation).
- Les **comptes de service** : utilisés par un logiciel (le logiciel d'entrepôt, la sauvegarde), jamais par une personne. Ils ne doivent pas pouvoir ouvrir de session interactive, et leur mot de passe, quand ils en ont un, n'est connu de personne.

### Sous Linux

Le compte **\`root\`** (identifiant 0) a tous les droits. On ne s'y connecte pas directement : chaque administrateur ouvre une session avec son propre compte et **élève ses droits** au besoin avec **[[sudo]]**, qui vérifie qu'il y est autorisé et **journalise** chaque commande. Le fichier \`/etc/sudoers\` (et le dossier \`/etc/sudoers.d/\`) dit qui peut lancer quoi :

\`\`\`text

%admins ALL=(ALL:ALL) ALL
deploy ALL=(root) NOPASSWD: \\
  /usr/bin/systemctl \\
  restart portail
\`\`\`

La première ligne autorise les membres du groupe \`admins\` à tout faire, après avoir saisi leur mot de passe. La seconde autorise le compte \`deploy\` à redémarrer **un seul** service, sans mot de passe : c'est le moindre privilège.

Deux pièges classiques :

- \`NOPASSWD: ALL\` : quiconque prend le contrôle de la session devient \`root\` sans rien saisir ;
- autoriser une commande qui permet d'en lancer d'autres : un éditeur (\`vim\`, \`nano\`), \`less\`, \`find\`, \`tar\`… Depuis \`vim\` lancé en \`root\`, la commande \`:!sh\` ouvre un terminal \`root\`. Pour faire modifier un fichier, on autorise \`sudoedit\`, qui édite une copie avec les droits de l'utilisateur.

Un [[compte de service]] Linux reçoit un « shell » qui interdit la connexion : \`/usr/sbin/nologin\`.`),
  texte(`
### Sous Windows

Chaque poste et chaque serveur a un compte **Administrateur local** et un groupe **Administrateurs**. Dans un domaine Active Directory s'ajoutent les comptes du domaine, dont les **administrateurs du domaine**, qui contrôlent tout le parc.

- **Le même mot de passe d'administrateur local partout** est un cadeau pour l'attaquant : en le récupérant sur un poste, il ouvre tous les autres. **[[LAPS]]** (*Local Administrator Password Solution*), intégré à Windows, donne à chaque machine un mot de passe local **unique**, aléatoire, changé régulièrement et lisible seulement par les personnes autorisées.
- Le **contrôle de compte d'utilisateur** ([[UAC]]) fait travailler même un administrateur avec des droits ordinaires, et demande une confirmation pour élever. C'est un garde-fou, pas une barrière : Microsoft ne le considère pas comme une frontière de sécurité.
- Les comptes de service gérés (**gMSA**) ont un mot de passe long, changé automatiquement par l'annuaire, que personne ne connaît.
- Un administrateur du domaine **ne se connecte jamais** à un poste de travail ordinaire : ses identifiants pourraient y être récupérés en mémoire. C'est le principe du **[[modèle en tiers]]** : l'annuaire et ce qui l'administre (tiers 0), les serveurs (tiers 1), les postes (tiers 2), avec des comptes d'administration distincts pour chaque tiers.`),
  encadre('cas', "Chez Logivia : ce que l'inventaire des comptes a trouvé", `
- Un compte \`presta-scan\`, créé en 2022 pour un prestataire qui ne vient plus.
- Un mot de passe d'administrateur local **identique sur les 180 postes**, connu de plusieurs anciens alternants.
- Le compte d'administrateur du domaine de Julien, utilisé aussi pour lire ses e-mails.

Julien a désactivé le compte du prestataire, déployé LAPS et créé trois comptes d'administration séparés pour lui-même. Il a aussi pris l'habitude de **revoir les comptes** chaque trimestre avec les responsables métiers.`),
  encadre('a_retenir', 'À retenir', `
- Un compte par personne, un compte d'administration séparé, des comptes de service sans session interactive.
- Linux : pas de connexion directe en \`root\`, \`sudo\` au plus juste, jamais \`NOPASSWD: ALL\`, pas d'éditeur ni de commande qui ouvre un terminal.
- Windows : un mot de passe local unique par machine (LAPS), des comptes de service gérés, des administrateurs du domaine qui ne touchent pas les postes.
- Revue régulière des comptes, et retrait le jour du départ.`),
  approfondir('Le modèle en tiers et les recommandations Active Directory', `
L'ANSSI recommande de cloisonner l'administration d'Active Directory en niveaux de confiance. Le **tiers 0** regroupe ce qui contrôle l'annuaire : les contrôleurs de domaine, les comptes qui les administrent, les serveurs de sauvegarde de l'annuaire, et les postes depuis lesquels on les administre. Une ressource d'un tiers ne doit jamais être administrée depuis un tiers moins sûr. Microsoft décrit la même idée dans son *Enterprise Access Model*.

Les attaques par réutilisation d'empreintes (*pass-the-hash*) ou de tickets d'authentification exploitent précisément les identifiants laissés en mémoire sur des machines moins protégées. Le groupe **Protected Users** et la protection des identifiants (*Credential Guard*) réduisent ce risque sur les versions récentes de Windows.

Les commandes qui permettent de sortir d'un \`sudo\` restreint sont recensées, pour Linux, par le projet communautaire GTFOBins : utile pour relire une règle avant de l'accorder.`, ['anssi-ad', 'ms-laps', 'gtfobins']),
]);

const droits = lecon('droits-sur-les-fichiers', 'Les droits sur les fichiers', 10, [
  texte(`
### Sous Linux : propriétaire, groupe, autres

Chaque fichier a un **propriétaire**, un **groupe**, et trois séries de droits : pour le propriétaire, pour le groupe, pour tous les **autres**. Chaque série combine lecture (\`r\`), écriture (\`w\`) et exécution (\`x\`). La commande \`ls -l\` les affiche :

\`\`\`text

-rw-r----- 1 root shadow
 │  │  │
 │  │  └ autres : rien
 │  └ groupe : lire
 └ propriétaire :
   lire, écrire
\`\`\`

On les écrit aussi en chiffres, un par série : lecture 4, écriture 2, exécution 1. \`640\` donne \`rw-r-----\`, \`755\` donne \`rwxr-xr-x\`.

Trois cas méritent une attention particulière :

- **Le bit [[setuid]]** (\`s\` à la place du \`x\` du propriétaire) : le programme s'exécute avec les droits de son **propriétaire**, quel que soit l'utilisateur qui le lance. Normal pour \`/usr/bin/passwd\`, qui doit modifier \`/etc/shadow\` ; catastrophique pour une copie de \`bash\` appartenant à \`root\`.
- **Écriture pour tous** (\`w\` dans la dernière série, ou \`777\`) : n'importe quel compte peut modifier le fichier. Si c'est un script lancé par \`root\`, n'importe quel compte devient \`root\`.
- **Le bit « sticky »** (\`t\`, sur \`/tmp\`) : dans un dossier où tous peuvent écrire, chacun ne peut supprimer que ses propres fichiers. C'est normal.

### Sous Windows : les listes de contrôle d'accès

Windows attache à chaque fichier et dossier une **liste de contrôle d'accès** (ACL) : une suite d'autorisations ou d'interdictions, par compte ou par groupe (lecture, modification, contrôle total…), le plus souvent **héritées** du dossier parent. La commande \`icacls\` les affiche. Le piège classique : un dossier d'application où le groupe **Utilisateurs** ou **Tout le monde** a le droit de modifier, alors qu'un service s'y exécute avec des droits élevés.`),
  texte(`
### Les secrets dans les fichiers

L'attaque racontée dans « Fondamentaux » a pris un tournant avec un **script contenant le mot de passe d'un compte administrateur**, lisible par tous. C'est l'un des chemins les plus fréquents vers l'[[élévation de privilèges]] :

- fichiers de configuration avec un mot de passe de base de données, lisibles par tous ;
- scripts de sauvegarde ou de déploiement avec des identifiants en clair ;
- partages réseau où traînent des exports, des clés, des fichiers \`.env\`.

Les bons réflexes : un secret dans un fichier lisible **par son seul propriétaire** (\`600\`), et, mieux, dans un **coffre de secrets** (la formation « Cryptographie appliquée » y revient). Et des recherches régulières des fichiers trop ouverts.`),
  encadre('a_retenir', 'À retenir', `
- Linux : propriétaire, groupe, autres ; lecture 4, écriture 2, exécution 1.
- À traquer : un **setuid** inattendu, un fichier modifiable par tous (surtout un script lancé par \`root\`), un secret lisible par tous.
- Windows : des ACL héritées ; vérifier qu'aucun utilisateur ordinaire ne peut modifier ce qu'exécute un service privilégié.`),
  refs('anssi-linux', 'gtfobins'),
]);

const lire = association('lire-des-droits', 'Lire des droits Linux', 4,
  'Associez chaque ligne de `ls -l` à ce qu\'elle permet.', [
    ['`-rw------- julien julien  cle.conf`', 'Seul Julien peut le lire et le modifier'],
    ['`-rw-r--r-- root root  /etc/passwd`', 'Tous peuvent le lire, seul root le modifie'],
    ['`-rwxr-xr-x root root  /usr/bin/ls`', 'Tous peuvent l\'exécuter, seul root le modifie'],
    ['`-rwxrwxrwx root root  maj.sh`', 'Tous peuvent le modifier : dangereux pour un script'],
    ['`-rwsr-xr-x root root  /usr/bin/passwd`', "S'exécute avec les droits de root (setuid)"],
    ['`drwxrwxrwt root root  /tmp`', 'Tous y écrivent, chacun ne supprime que ses fichiers'],
  ], "Les trois séries se lisent dans l'ordre : propriétaire, groupe, autres. Le `s` signale un setuid, le `t` le bit « sticky » d'un dossier partagé.");

const revue = `REVUE DES DROITS - serveur srv-entrepot (Linux), le 2 decembre 2026
Contexte : ce serveur heberge le logiciel d'entrepot (compte de service
appentrepot). Julien et Hugo l'administrent. Les commandes ont ete
lancees par Julien ; la sortie est recopiee telle quelle.

1. COMPTES (extrait de /etc/passwd)
   nom:x:UID:GID:description:dossier:shell
root:x:0:0:root:/root:/bin/bash
julien:x:1000:1000:Julien Roche:/home/julien:/bin/bash
hugo:x:1001:1001:Hugo Perrin:/home/hugo:/bin/bash
presta-scan:x:1002:1002:Prestataire scanners 2022:/home/presta-scan:/bin/bash
appentrepot:x:998:998:Logiciel d'entrepot:/opt/entrepot:/bin/bash
backup:x:0:0:Sauvegardes:/var/backups:/bin/bash

2. GROUPE admins (extrait de /etc/group)
admins:x:1100:julien,hugo

3. REGLES SUDO (/etc/sudoers.d/logivia)
%admins      ALL=(ALL:ALL) ALL
hugo         ALL=(ALL) NOPASSWD: ALL
appentrepot  ALL=(root) NOPASSWD: /usr/bin/systemctl restart entrepot
presta-scan  ALL=(root) NOPASSWD: /usr/bin/vim /etc/scanners.conf

4. DROITS DE QUELQUES FICHIERS (ls -l --time-style=long-iso)
-rw-r--r-- 1 root        root           2817 2026-11-28 09:12 /etc/passwd
-rw-r--r-- 1 root        shadow         1342 2026-11-28 09:12 /etc/shadow
-rwsr-xr-x 1 root        root          59976 2025-02-06 14:30 /usr/bin/passwd
-rwsr-xr-x 1 root        root        1265648 2024-03-14 17:02 /usr/local/bin/bash-maintenance
-rwxrwxrwx 1 root        root            412 2023-06-19 11:47 /usr/local/bin/sauvegarde.sh
-rw-r--r-- 1 appentrepot appentrepot     238 2026-10-02 08:05 /opt/entrepot/config/base.conf
drwxrwxrwt 1 root        root           4096 2026-12-02 07:58 /tmp

5. CONTENU DE /opt/entrepot/config/base.conf
host=10.10.0.25
database=entrepot
user=entrepot_app
password=Entrepot2023!

6. TACHES PLANIFIEES DE root (crontab -l)
0 2 * * * /usr/local/bin/sauvegarde.sh
`;

const tp = {
  id: 'tp-revue-des-droits',
  type: 'pratique',
  titre: "TP : relire les comptes et les droits d'un serveur Linux",
  dureeEstimeeMinutes: 20,
  objectif: "À la fin de ce TP, vous saurez **relire les comptes, les règles `sudo` et les droits de fichiers** d'un serveur Linux, repérer les **chemins d'élévation de privilèges** qu'ils ouvrent, et proposer les corrections, commande par commande.",
  environnement: "- Un éditeur de texte. Aucun serveur n'est nécessaire : le relevé est fourni dans le fichier `revue-srv-entrepot.txt`.\n- Les leçons « Les comptes d'un système et leurs privilèges » et « Les droits sur les fichiers ».\n- Facultatif, pour la dernière étape : un poste ou une machine virtuelle sous Linux ou macOS, ou PowerShell sous Windows, sans droits d'administrateur.",
  fichiers: [
    { nom: 'revue-srv-entrepot.txt', langage: 'texte', description: 'Le relevé des comptes, des règles sudo et des droits du serveur de l\'entrepôt.', contenu: revue },
  ],
  etapes: [
    {
      titre: 'Repérer les comptes à problème',
      markdown: "Dans la partie 1 du relevé, examinez chaque compte : est-il **nécessaire** ? A-t-il le bon **identifiant** (troisième champ) ? Le bon **shell** (dernier champ) pour son usage ?\n\nRappel : l'identifiant `0` est celui de `root`, et un compte de service ne doit pas pouvoir ouvrir de session.",
      resultat: "Vous trouvez trois problèmes : `backup` a l'identifiant **0**, c'est donc un second `root` ; `presta-scan` est le compte d'un prestataire parti ; `appentrepot`, compte de service, a un shell `/bin/bash` qui lui permet d'ouvrir une session.",
    },
    {
      titre: 'Relire les règles sudo',
      markdown: "Dans la partie 3, demandez-vous pour chaque règle : **qui** devient `root`, pour **quoi faire**, et **avec quelle vérification** ?",
      resultat: "La règle d'`appentrepot` est au plus juste (une commande précise). La règle de `hugo` lui donne `root` sans mot de passe, alors qu'il l'a déjà avec mot de passe par le groupe `admins`. La règle de `presta-scan` lance `vim` en `root` : la commande `:!sh` donne un terminal `root`.",
    },
    {
      titre: "Suivre le chemin d'un attaquant",
      markdown: "Un attaquant exploite une faille du logiciel d'entrepôt et obtient les droits du compte `appentrepot`, sans connaître aucun mot de passe. En vous servant des parties 4 à 6, trouvez **au moins deux façons** pour lui de devenir `root`, et ce qu'il peut lire au passage.",
      resultat: "1. Modifier `/usr/local/bin/sauvegarde.sh`, modifiable par tous et lancé par `root` chaque nuit à 2 h. 2. Lancer `/usr/local/bin/bash-maintenance -p` : une copie de `bash` avec le bit setuid, qui donne immédiatement un terminal `root`. Au passage, il lit `/etc/shadow` (lisible par tous, donc les empreintes des mots de passe à casser) et le mot de passe de la base de données dans `base.conf`.",
    },
    {
      titre: 'Écrire les corrections',
      markdown: "Pour chaque problème trouvé, écrivez la correction, de préférence sous forme de commande. Indiquez aussi ce que vous vérifieriez **avant** de l'appliquer, pour ne rien casser.",
      resultat: "Votre liste couvre les trois comptes, les deux règles `sudo` dangereuses, les droits de `/etc/shadow`, du script de sauvegarde et de `base.conf`, la copie setuid de `bash`, et le changement du mot de passe de la base, qui doit être considéré comme connu.",
    },
    {
      titre: 'Observer sur son poste (facultatif)',
      markdown: "Sur un poste **Linux** ou **macOS** :\n\n```bash\nls -l /etc/passwd /etc/shadow\nfind /usr/bin /usr/local/bin -perm -4000 -type f 2>/dev/null\n```\n\nLa seconde commande liste les programmes setuid de ces deux dossiers (`/etc/shadow` n'existe pas sous macOS).\n\nSous **Windows PowerShell** :\n\n```bash\nicacls \"$env:ProgramFiles\"\n```",
      resultat: "Sous Linux, `/etc/shadow` n'est lisible que par `root` (et le groupe `shadow` sur Debian et Ubuntu). Les programmes setuid sont des outils système connus (`passwd`, `sudo`, `su`…). Sous Windows, les utilisateurs ordinaires (`BUILTIN\\Users` ou `BUILTIN\\Utilisateurs`) n'ont que la lecture et l'exécution (`RX`) sur `Program Files`.",
    },
  ],
  verification: [
    { id: 'v1', texte: "J'ai repéré le compte backup à l'identifiant 0, le compte du prestataire parti et le shell du compte de service" },
    { id: 'v2', texte: "J'ai expliqué pourquoi la règle sudo de presta-scan donne un terminal root" },
    { id: 'v3', texte: "J'ai trouvé au moins deux chemins vers root depuis le compte appentrepot" },
    { id: 'v4', texte: "J'ai corrigé les droits de /etc/shadow, du script de sauvegarde et du fichier de configuration" },
    { id: 'v5', texte: "J'ai prévu de changer le mot de passe de la base de données, puisqu'il a été lisible par tous" },
  ],
  solution: {
    titre: 'Les corrections attendues',
    markdown: "**Comptes**\n\n```bash\n# Verrouiller puis supprimer le compte du prestataire\nusermod -L -e 1 presta-scan\n# Interdire la session au compte de service\nusermod -s /usr/sbin/nologin appentrepot\n```\n\nPour `backup` : vérifier ce qui l'utilise (tâches, scripts), créer un compte de service ordinaire `svc-backup` avec une règle `sudo` limitée aux commandes de sauvegarde, puis supprimer la ligne d'identifiant 0. **Ne jamais garder deux comptes d'identifiant 0.**\n\n**Règles sudo** : supprimer la ligne `hugo` (il garde ses droits par le groupe `admins`, avec mot de passe) et la ligne `presta-scan`. S'il faut un jour faire modifier `/etc/scanners.conf`, on autorise `sudoedit /etc/scanners.conf`, qui n'ouvre pas de terminal `root`. Toujours modifier ces fichiers avec `visudo`, qui vérifie la syntaxe avant d'enregistrer.\n\n**Fichiers**\n\n```bash\nchmod 640 /etc/shadow\nchown root:root /usr/local/bin/sauvegarde.sh\nchmod 700 /usr/local/bin/sauvegarde.sh\nchmod 600 /opt/entrepot/config/base.conf\nrm /usr/local/bin/bash-maintenance\n```\n\n**Avant d'appliquer** : relire le contenu de `sauvegarde.sh`, qui a pu être modifié depuis 2023 (un fichier modifiable par tous ne mérite plus confiance) ; demander qui a créé `bash-maintenance`, et pourquoi ; vérifier que le logiciel d'entrepôt lit toujours sa configuration avec les nouveaux droits.\n\n**Secret exposé** : le mot de passe de la base a été lisible par tous les comptes du serveur. On le change, et on regarde dans les journaux de la base si des connexions inhabituelles ont eu lieu.\n\n**Pour aller plus loin** : passer ces corrections dans la configuration écrite du serveur (module 5), pour qu'elles s'appliquent aussi aux prochains serveurs.",
  },
  nettoyage: "Rien à remettre en état : le serveur est fictif, et les commandes facultatives de la dernière étape ne font que lire.",
  references: ['anssi-linux', 'gtfobins'],
};

const revision = fiches('fiches-s2', [
  ['Trois sortes de comptes', 'Personnes (un chacun), administration (séparé), service (sans session interactive).'],
  ['Pourquoi pas de connexion directe en root ?', 'Avec `sudo`, chaque administrateur agit sous son nom et chaque commande est journalisée.'],
  ['`NOPASSWD: ALL`', 'Quiconque prend la session devient root sans rien saisir. À proscrire.'],
  ['`sudo vim`', 'Un éditeur lancé en root ouvre un terminal root (`:!sh`). Autoriser `sudoedit` à la place.'],
  ['LAPS', "Un mot de passe d'administrateur local unique par machine, aléatoire, changé régulièrement."],
  ['Modèle en tiers', "Tiers 0 (annuaire), 1 (serveurs), 2 (postes) : on n'administre jamais un tiers depuis un tiers moins sûr."],
  ['Lire `rw-r-----`', 'Propriétaire : lire et écrire. Groupe : lire. Autres : rien. En chiffres : 640.'],
  ['Le bit setuid', "Le programme s'exécute avec les droits de son propriétaire. Normal pour `passwd`, grave sur une copie de `bash`."],
  ['Un script lancé par root, modifiable par tous', "N'importe quel compte peut devenir root."],
]);

const qz = quiz('quiz-s2', 'Quiz du module 2', 8, [
  q('q1', "Pourquoi un administrateur Linux utilise-t-il `sudo` plutôt que de se connecter en `root` ?", [
    ['Chaque action est faite sous son nom et journalisée', true], ['`sudo` est plus rapide', false], ['`root` ne peut pas se connecter à distance', false], ['Pour éviter de saisir un mot de passe', false],
  ], "`sudo` vérifie l'autorisation et journalise chaque commande : on sait qui a fait quoi, et les droits peuvent être limités."),
  q('q2', "La règle `support ALL=(root) NOPASSWD: /usr/bin/less /var/log/syslog` vous est soumise. Qu'en pensez-vous ?", [
    ["Dangereuse : depuis `less`, on peut lancer un terminal avec les droits de root", true], ['Sans risque : `less` ne fait que lire', false], ['Sans risque : la commande est précise', false], ['Dangereuse seulement sans mot de passe', false],
  ], "`less`, `vim`, `find` ou `tar` permettent de lancer d'autres commandes. Pour lire un journal, on donne plutôt à `support` l'appartenance au groupe qui peut le lire (`adm` sous Debian)."),
  q('q3', "Que permet LAPS sous Windows ?", [
    ["Donner à chaque machine un mot de passe d'administrateur local unique, aléatoire et changé régulièrement", true], ['Supprimer le compte administrateur local', false], ['Chiffrer le disque', false], ["Se passer de l'annuaire", false],
  ], "Un même mot de passe local sur tout le parc permet à un attaquant de passer d'une machine à toutes les autres."),
  vf('q4', "Un administrateur du domaine peut ouvrir une session sur un poste de travail ordinaire pour dépanner un collègue.", false, "Ses identifiants pourraient y être récupérés en mémoire. On dépanne un poste avec un compte d'administration des postes (tiers 2), jamais avec un compte du tiers 0."),
  q('q5', "Que signifient les droits `640` ?", [
    ['Propriétaire : lire et écrire ; groupe : lire ; autres : rien', true], ['Propriétaire : tout ; groupe : lire ; autres : rien', false], ['Tous : lire et écrire', false], ['Propriétaire : lire ; groupe : écrire ; autres : rien', false],
  ], "6 = 4 + 2 (lecture et écriture), 4 = lecture, 0 = rien."),
  q('q6', "Un fichier `/usr/local/bin/bash-maintenance` appartient à root et porte les droits `-rwsr-xr-x`. Quel est le risque ?", [
    ["Tout utilisateur peut obtenir un terminal avec les droits de root", true], ['Aucun : les autres ne peuvent pas le modifier', false], ['Seul root peut le lancer', false], ['Le fichier est chiffré', false],
  ], "Le bit setuid fait s'exécuter le programme avec les droits de son propriétaire. Une copie de `bash` setuid root est une porte ouverte."),
  q('q7', "Un script lancé chaque nuit par root a les droits `777`. Que peut faire un attaquant qui contrôle un compte ordinaire ?", [
    ['Y ajouter ses commandes, qui seront exécutées en root la nuit suivante', true], ['Seulement le lire', false], ['Rien, car seul root le lance', false], ["L'effacer, sans autre conséquence", false],
  ], "`777` autorise l'écriture par tous. Un script lancé par root doit appartenir à root et n'être modifiable que par lui."),
  qm('q8', "Quelles pratiques réduisent le risque des comptes de service ? (plusieurs réponses)", [
    ['Leur interdire la session interactive (shell `/usr/sbin/nologin`)', true], ["Utiliser des comptes de service gérés, au mot de passe changé automatiquement", true], ['Leur donner uniquement les droits nécessaires', true], ['Utiliser un même compte de service pour tous les logiciels', false],
  ], "Un compte de service par logiciel, au moindre privilège, sans session, au secret géré automatiquement."),
  q('q9', "Un mot de passe de base de données a été trouvé dans un fichier lisible par tous. Que faire, en plus de corriger les droits ?", [
    ['Changer le mot de passe, car il faut le considérer comme connu', true], ['Rien de plus', false], ['Renommer le fichier', false], ['Supprimer la base de données', false],
  ], "Corriger les droits empêche les lectures futures, pas celles qui ont déjà eu lieu. Un secret exposé se change."),
  q('q10', "Sous Windows, quel droit sur un dossier d'application lancé par un service privilégié est dangereux ?", [
    ['Le droit de modification accordé au groupe Utilisateurs ou à Tout le monde', true], ['Le droit de lecture accordé aux Administrateurs', false], ['Le contrôle total accordé à SYSTEM', false], ["L'héritage des droits du dossier parent", false],
  ], "Un utilisateur ordinaire pourrait remplacer un fichier exécuté ensuite avec les droits du service."),
]);

export default {
  id: 's2-comptes-et-droits',
  titre: 'Comptes, privilèges et droits',
  resume: "Qui peut faire quoi sur un système : comptes de personnes, d'administration et de service ; root et sudo sous Linux ; administrateur local, LAPS, UAC et modèle en tiers sous Windows ; droits sur les fichiers, setuid, secrets mal rangés. TP : relire les comptes et les droits d'un serveur Linux et trouver les chemins vers root.",
  objectifs: [
    "Distinguer comptes de personnes, d'administration et de service, et appliquer le moindre privilège à chacun",
    'Relire des règles sudo et repérer celles qui donnent root',
    "Expliquer l'intérêt de LAPS et du modèle en tiers sous Windows",
    'Lire des droits Linux et repérer un setuid inattendu ou un fichier modifiable par tous',
    "Identifier les chemins d'élévation de privilèges ouverts par une mauvaise configuration",
  ],
  activites: [comptes, droits, lire, tp, revision, qz],
};
