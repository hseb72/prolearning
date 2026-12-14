import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, association, ordre } from '../cyber-fondamentaux/h.mjs';

const correctifs = lecon('gerer-les-correctifs', 'Gérer les correctifs, pas seulement les installer', 11, [
  texte(`
La formation « Fondamentaux » a posé le principe : **mettre à jour**, vite. Sur un parc de plusieurs centaines de machines, cela devient un **processus**, avec ses rôles, ses délais et ses contrôles. C'est ce qu'on appelle la gestion des correctifs.

### Savoir ce qui sort

- Les **éditeurs** publient leurs correctifs à date fixe ou au fil de l'eau. Microsoft publie les siens le deuxième mardi de chaque mois ; les distributions Linux publient des avis de sécurité pour chaque paquet corrigé.
- Le **CERT-FR** publie des **avis** sur les vulnérabilités et des **alertes** quand une faille est activement exploitée. S'y abonner est le minimum.
- Le catalogue **KEV** de l'agence américaine CISA recense les vulnérabilités dont l'exploitation est avérée : c'est un bon indicateur de priorité.

### Prioriser

Toutes les failles ne se valent pas. On traite **d'abord** :

1. les failles **activement exploitées** (alerte du CERT-FR, catalogue KEV) ;
2. sur les machines **exposées à Internet** (VPN, pare-feu, messagerie, serveurs web) ;
3. puis celles qui touchent les systèmes les plus **sensibles** (annuaire, sauvegardes, paie).

La note de gravité (CVSS, formation « Fondamentaux ») aide, mais une faille moyenne exploitée sur un équipement exposé passe avant une faille critique sur un serveur isolé.

Logivia s'est fixé des délais : **quelques jours** pour une faille exploitée sur un équipement exposé, le **cycle mensuel** pour le reste, une **dérogation écrite** pour toute exception.`),
  texte(`
### Déployer sans casser

- **Par vagues.** Un groupe pilote (quelques postes de l'équipe informatique, un serveur de test) reçoit le correctif d'abord ; le reste du parc suit quelques jours après, si rien n'a cassé.
- **Automatiser.** Windows Update for Business ou WSUS pour Windows ; \`unattended-upgrades\` (Debian, Ubuntu) ou \`dnf-automatic\` (Red Hat, Fedora) pour les correctifs de sécurité Linux. Une mise à jour manuelle est une mise à jour oubliée.
- **Redémarrer.** Beaucoup de correctifs (noyau Linux, Windows) ne prennent effet qu'au redémarrage. Un serveur « à jour » qui n'a pas redémarré depuis six mois fait encore tourner l'ancien code.
- **Ne pas oublier le reste** : navigateurs, lecteurs PDF, environnements Java, bibliothèques des applications, micrologiciels des serveurs, des pare-feu et des imprimantes.

### Vérifier

On ne sait qu'un correctif est installé que si on l'a **vérifié** : un rapport de conformité, machine par machine, montre ce qui manque. Les machines qui n'apparaissent jamais dans ce rapport sont souvent les plus en retard.`),
  encadre('cas', 'Chez Logivia : le serveur qui ne redémarrait jamais', `
Le rapport de conformité de Hugo montrait le serveur de fichiers « à jour ». Pourtant, le noyau en cours datait de quatorze mois : les correctifs étaient installés, mais personne n'osait redémarrer un serveur « qui marche ». Julien a fixé une **fenêtre de maintenance** mensuelle, annoncée aux équipes, le dimanche matin.`),
  encadre('a_retenir', 'À retenir', `
- Veille : éditeurs, avis et alertes du CERT-FR, catalogue KEV.
- Priorité : failles exploitées, puis machines exposées, puis systèmes sensibles.
- Déploiement par vagues, automatisé, **avec redémarrage**.
- Vérification par un rapport de conformité ; dérogation écrite pour toute exception.`),
  refs('anssi-cert-fr', 'cisa-kev'),
]);

const journaux = lecon('journaliser', 'Journaliser ce qui compte', 11, [
  texte(`
Dans l'attaque du concurrent de Logivia, les attaquants sont restés **dix jours** sur le réseau. Ce qu'ils ont fait a laissé des traces… sur des machines dont les journaux étaient gardés trois jours, ou effacés par les attaquants eux-mêmes. Journaliser, c'est se donner la possibilité de **voir** une attaque en cours, et de **comprendre** après coup ce qui s'est passé.

### Que journaliser ?

En priorité, ce qui révèle une prise de contrôle :

- les **connexions**, réussies et échouées ;
- les **élévations de privilèges** (\`sudo\`, droits spéciaux attribués) ;
- les **créations et modifications de comptes**, et les ajouts à des groupes d'administration ;
- les **créations de services et de tâches planifiées**, moyens classiques de s'installer durablement ;
- les **lancements de programmes**, avec leur ligne de commande, au moins sur les serveurs sensibles ;
- l'**effacement des journaux**, qui n'a presque jamais de raison légitime.

### Sous Windows

Les événements de sécurité portent un **numéro** stable, qu'on apprend à reconnaître :

| N° | Événement |
|---|---|
| 4624 | Ouverture de session réussie |
| 4625 | Échec d'ouverture de session |
| 4672 | Privilèges spéciaux attribués à la session (compte administrateur) |
| 4688 | Création d'un processus (avec la ligne de commande, si activée) |
| 4720 | Création d'un compte |
| 4732 | Ajout d'un membre à un groupe local, dont Administrateurs |
| 7045 | Installation d'un service (journal Système) |
| 1102 | Effacement du journal de sécurité |

Plusieurs de ces événements ne sont enregistrés que si la **stratégie d'audit avancée** les active. Les bases de sécurité de Microsoft et les référentiels de l'ANSSI indiquent lesquels.

### Sous Linux

- Le journal de \`systemd\` (\`journalctl\`) rassemble les messages du système et des services.
- Les connexions et les \`sudo\` sont dans \`/var/log/auth.log\` (Debian, Ubuntu) ou \`/var/log/secure\` (Red Hat), ou seulement dans \`journalctl\` sur les versions récentes.
- **auditd** enregistre finement les appels sensibles : modifications de \`/etc/sudoers\`, de \`/etc/passwd\`, exécutions en root.`),
  texte(`
### Trois conditions pour que les journaux servent

1. **À l'heure.** Toutes les machines synchronisent leur horloge sur la même source (NTP). Sans cela, impossible de reconstituer une chronologie entre deux serveurs.
2. **Centralisés.** Les journaux sont **envoyés au fil de l'eau** vers un [[collecteur de journaux]] central (rsyslog ou journald pour Linux, le transfert d'événements de Windows), hors de portée de l'attaquant. Un attaquant qui efface les journaux d'un serveur n'efface pas la copie centrale.
3. **Conservés et protégés.** Assez longtemps pour remonter le fil d'une attaque découverte tard : de six mois à un an selon les obligations et l'analyse de risque. Accès en lecture réservé, aucune modification possible.

La formation « Détection et supervision » montrera comment exploiter ces journaux pour lever des alertes.`),
  encadre('a_retenir', 'À retenir', `
- Journaliser : connexions, élévations, comptes et groupes, services et tâches, programmes lancés, effacement des journaux.
- Windows : 4624, 4625, 4672, 4688, 4720, 4732, 7045, 1102, à activer par la stratégie d'audit.
- Linux : \`journalctl\`, \`auth.log\` ou \`secure\`, auditd.
- Horloges synchronisées, journaux centralisés au fil de l'eau, conservés et protégés.`),
  approfondir('Les recommandations de journalisation', `
L'ANSSI a publié des recommandations pour la mise en œuvre d'un système de journalisation : choix des sources, horodatage, transport, stockage, durée de conservation, protection du collecteur. Microsoft tient à jour une liste des événements à surveiller dans un environnement Active Directory, avec leur niveau de criticité.

Le numéro **4104** (journal PowerShell) enregistre le contenu des blocs de script, quand la journalisation vue au module 3 est activée.`, ['anssi-journalisation', 'ms-events']),
]);

const evenements = association('numeros-d-evenements', 'Les événements Windows à reconnaître', 3,
  'Associez chaque numéro d\'événement Windows à sa signification.', [
    ['4624', 'Ouverture de session réussie'],
    ['4625', "Échec d'ouverture de session"],
    ['4672', 'Privilèges spéciaux attribués à la session'],
    ['4720', "Création d'un compte"],
    ['7045', "Installation d'un service"],
    ['1102', 'Effacement du journal de sécurité'],
  ], "Une rafale de 4625 suivie d'un 4624 depuis la même source évoque un mot de passe deviné. Un 7045 inattendu ou un 1102 méritent toujours une explication.");

const cycle = ordre('correctif-critique', "Un correctif urgent, dans l'ordre", 3,
  "Le CERT-FR publie une alerte : une faille du VPN de Logivia est activement exploitée. Remettez les étapes dans l'ordre.", [
    "Lire l'alerte et identifier les versions concernées",
    "Retrouver dans l'inventaire les équipements qui utilisent ces versions",
    'Appliquer le correctif sur un équipement de secours ou en dehors des heures de pointe, et vérifier que le VPN fonctionne',
    'Déployer sur les autres équipements et les redémarrer',
    'Vérifier la version installée partout, et chercher dans les journaux des traces d\'exploitation antérieures',
  ], "Une faille exploitée sur un équipement exposé se traite en quelques jours, pas au cycle mensuel. La dernière étape compte : l'équipement a pu être compromis avant le correctif, que celui-ci n'efface pas.");

const authLog = `Nov 29 03:12:01 srv-web-test sshd[20311]: Invalid user admin from 203.0.113.45 port 40122
Nov 29 03:12:03 srv-web-test sshd[20311]: Failed password for invalid user admin from 203.0.113.45 port 40122 ssh2
Nov 29 03:12:09 srv-web-test sshd[20314]: Invalid user oracle from 203.0.113.45 port 40131
Nov 29 03:12:11 srv-web-test sshd[20314]: Failed password for invalid user oracle from 203.0.113.45 port 40131 ssh2
Nov 29 03:12:18 srv-web-test sshd[20319]: Failed password for root from 203.0.113.45 port 40140 ssh2
Nov 29 03:12:25 srv-web-test sshd[20322]: Failed password for root from 203.0.113.45 port 40152 ssh2
Nov 29 03:13:02 srv-web-test sshd[20340]: Invalid user ubuntu from 203.0.113.45 port 40210
Nov 29 03:13:04 srv-web-test sshd[20340]: Failed password for invalid user ubuntu from 203.0.113.45 port 40210 ssh2
Nov 29 03:14:31 srv-web-test sshd[20395]: Failed password for test from 203.0.113.45 port 40377 ssh2
Nov 29 03:14:40 srv-web-test sshd[20398]: Failed password for test from 203.0.113.45 port 40388 ssh2
Nov 29 03:14:52 srv-web-test sshd[20402]: Accepted password for test from 203.0.113.45 port 40391 ssh2
Nov 29 03:14:52 srv-web-test sshd[20402]: pam_unix(sshd:session): session opened for user test(uid=1003) by (uid=0)
Nov 29 03:16:10 srv-web-test sudo:     test : user NOT in sudoers ; TTY=pts/0 ; PWD=/home/test ; USER=root ; COMMAND=/bin/bash
Nov 29 03:21:33 srv-web-test sshd[20402]: pam_unix(sshd:session): session closed for user test
Nov 29 08:02:11 srv-web-test sshd[21877]: Accepted publickey for julien from 10.40.0.10 port 51220 ssh2: ED25519 SHA256:4f7Qk2xVd9mZsL1hRt8yWb3nEc6pJa0uGi5oKeTq2Ns
Nov 29 08:02:11 srv-web-test sshd[21877]: pam_unix(sshd:session): session opened for user julien(uid=1000) by (uid=0)
Nov 29 08:02:30 srv-web-test sudo:   julien : TTY=pts/1 ; PWD=/home/julien ; USER=root ; COMMAND=/usr/bin/apt-get upgrade
`;

const evtCsv = `date;numero;journal;description
2026-11-30 22:41:05;4625;Security;Echec d'ouverture de session - compte admin - type 3 (reseau) - source 10.50.0.23
2026-11-30 22:41:06;4625;Security;Echec d'ouverture de session - compte administrateur - type 3 (reseau) - source 10.50.0.23
2026-11-30 22:41:08;4625;Security;Echec d'ouverture de session - compte admin.local - type 3 (reseau) - source 10.50.0.23
2026-11-30 22:43:12;4624;Security;Ouverture de session reussie - compte Administrateur (local) - type 3 (reseau) - source 10.50.0.23
2026-11-30 22:43:12;4672;Security;Privileges speciaux attribues a la session - compte Administrateur
2026-11-30 22:44:02;4720;Security;Creation du compte support-it - par Administrateur
2026-11-30 22:44:20;4732;Security;Ajout de support-it au groupe local Administrateurs - par Administrateur
2026-11-30 22:45:47;7045;System;Installation du service UpdaterSvc - fichier C:\\Users\\Public\\upd.exe - compte LocalSystem
2026-11-30 22:51:30;1102;Security;Effacement du journal de securite - par Administrateur
`;

const tp = {
  id: 'tp-lire-des-journaux',
  type: 'pratique',
  titre: 'TP : lire les journaux de deux serveurs',
  dureeEstimeeMinutes: 20,
  objectif: "À la fin de ce TP, vous saurez **lire un journal d'authentification Linux** et **une suite d'événements de sécurité Windows**, distinguer une activité légitime d'une intrusion, **reconstituer une chronologie**, et relier chaque étape de l'attaque à la mesure de durcissement qui l'aurait empêchée.",
  environnement: "- Un éditeur de texte ou un tableur. Aucun serveur n'est nécessaire : les journaux sont fournis.\n- `auth.log` : le journal d'authentification d'un serveur web de test de Logivia, exposé sur Internet par erreur (le « serveur oublié » de l'inventaire du module 1).\n- `evenements-srv-fichiers.csv` : des événements du serveur de fichiers Windows, récupérés sur le **collecteur central** de journaux.\n- Les adresses `10.40.0.0/24` sont celles de la zone d'administration, `10.50.0.0/24` celles des bureaux, `203.0.113.0/24` une plage de documentation qui figure ici une adresse sur Internet.",
  fichiers: [
    { nom: 'auth.log', langage: 'texte', description: "Le journal d'authentification de srv-web-test, le 29 novembre.", contenu: authLog },
    { nom: 'evenements-srv-fichiers.csv', langage: 'texte', description: 'Des événements de sécurité et système du serveur de fichiers, le 30 novembre, exportés du collecteur central.', contenu: evtCsv },
  ],
  etapes: [
    {
      titre: "Lire le journal d'authentification Linux",
      markdown: "Dans `auth.log`, répondez :\n\n1. Quelle adresse tente de se connecter, sur quels comptes, et par quelle méthode ?\n2. La tentative réussit-elle ? Sur quel compte, à quelle heure ?\n3. Que tente ensuite l'attaquant, et avec quel résultat ?",
      resultat: "L'adresse `203.0.113.45` essaie des mots de passe sur des comptes courants (`admin`, `oracle`, `root`, `ubuntu`, `test`) : c'est une attaque par essais successifs. Elle réussit à 03:14:52 sur le compte **`test`**, avec un mot de passe. L'attaquant tente ensuite de devenir root avec `sudo`, ce qui lui est refusé (`user NOT in sudoers`), puis se déconnecte à 03:21:33.",
    },
    {
      titre: 'Distinguer le légitime',
      markdown: "Les trois dernières lignes d'`auth.log` sont-elles inquiétantes ? Justifiez à partir de la source, de la méthode d'authentification et de la commande lancée.",
      resultat: "Non : Julien se connecte depuis le bastion (`10.40.0.10`, zone d'administration), **par clé** (`Accepted publickey`, avec l'empreinte de la clé), à une heure ouvrée, et lance une mise à jour. C'est le comportement attendu d'un administrateur.",
    },
    {
      titre: 'Reconstituer la chronologie Windows',
      markdown: "Dans `evenements-srv-fichiers.csv`, racontez en une phrase par ligne ce qui se passe, puis répondez :\n\n1. D'où vient l'attaque ?\n2. Avec quel compte l'attaquant entre-t-il, et pourquoi ce compte a-t-il pu fonctionner ?\n3. Comment s'installe-t-il durablement ?\n4. Pourquoi voit-on encore ces événements alors que le journal a été effacé ?",
      resultat: "1. D'un poste des bureaux, `10.50.0.23`, sans doute compromis. 2. Avec le compte **Administrateur local**, après quelques essais : son mot de passe était identique sur toutes les machines avant LAPS (module 2). 3. Il crée un compte `support-it`, l'ajoute aux administrateurs locaux et installe un service qui lance `C:\\Users\\Public\\upd.exe` avec les droits SYSTEM. 4. Les événements ont été **envoyés au collecteur central** avant l'effacement local (1102).",
    },
    {
      titre: 'Relier chaque étape à une mesure',
      markdown: "Pour chacun des deux incidents, listez les mesures de durcissement des modules 1 à 4 qui auraient empêché, freiné ou signalé chaque étape. Notez aussi ce que vous **ne savez pas** encore et qu'il faudrait chercher.",
      resultat: "Votre liste cite au moins : le retrait du serveur oublié ou son retrait d'Internet, `PasswordAuthentication no`, la suppression du compte `test` ; LAPS, le pare-feu des serveurs qui n'accepte pas les connexions d'administration depuis les bureaux, la liste d'autorisation qui bloque un programme dans `C:\\Users\\Public`, la centralisation des journaux. Et les inconnues : ce que l'attaquant a fait pendant sept minutes sur srv-web-test, et comment le poste `10.50.0.23` a été compromis.",
    },
  ],
  verification: [
    { id: 'v1', texte: "J'ai repéré l'attaque par essais successifs et la connexion réussie sur le compte test" },
    { id: 'v2', texte: "J'ai reconnu la connexion de Julien comme légitime, et su dire pourquoi" },
    { id: 'v3', texte: "J'ai reconstitué la chronologie Windows : essais, connexion administrateur, compte créé, service installé, journal effacé" },
    { id: 'v4', texte: "J'ai expliqué pourquoi le compte Administrateur local a fonctionné, et quelle mesure l'aurait empêché" },
    { id: 'v5', texte: "J'ai compris que la centralisation des journaux a gardé la trace malgré l'effacement" },
    { id: 'v6', texte: "J'ai noté ce que les journaux ne disent pas et qu'il faudrait chercher" },
  ],
  solution: {
    titre: 'Lecture commentée et mesures',
    markdown: "**srv-web-test, 29 novembre.** Un robot sur Internet essaie des couples identifiant-mot de passe courants. Le compte `test`, créé pour un essai et jamais supprimé, avait un mot de passe faible : la connexion réussit à 03:14:52. Le `sudo` refusé montre que l'attaquant cherchait à devenir root. **On ne sait pas** ce qu'il a fait pendant ses sept minutes de session : le journal d'authentification ne montre pas les commandes. Il faut traiter le serveur comme compromis (formation « Réponse aux incidents ») : l'isoler, chercher ce qui a été déposé (`/tmp`, `/home/test`, tâches planifiées), puis le reconstruire ou le retirer.\n\n*Mesures* : inventaire et retrait du serveur oublié (module 1) ; pas de SSH exposé sur Internet, ou alors depuis le bastion seulement (formation « Réseaux et protocoles ») ; `PasswordAuthentication no` (module 3) ; suppression des comptes d'essai (module 2).\n\n**srv-fichiers, 30 novembre.** Depuis un poste des bureaux, l'attaquant essaie quelques noms d'administrateur, puis réussit avec le compte **Administrateur local** du serveur : son mot de passe était celui de tous les postes, récupéré sur le poste compromis. L'événement 4672 confirme une session à privilèges. Il crée `support-it` (4720) et l'ajoute aux administrateurs (4732) pour garder un accès, installe un service SYSTEM qui lance un programme déposé dans un dossier ouvert à tous (7045), puis efface le journal (1102). Seul le **collecteur central** a gardé la trace.\n\n*Mesures* : LAPS (module 2), qui rend le mot de passe local unique ; un pare-feu de serveur qui refuse les connexions d'administration depuis la zone des bureaux (« Réseaux et protocoles ») ; une liste d'autorisation qui empêche `upd.exe` de s'exécuter depuis `C:\\Users\\Public` (module 3) ; une alerte sur 7045, 4720, 4732 et 1102 (formation « Détection et supervision »).\n\n**À chercher ensuite** : comment `10.50.0.23` a été compromis (un e-mail ? une clé USB ?), et si l'attaquant a utilisé le même mot de passe ailleurs.",
  },
  nettoyage: "Rien à remettre en état : les journaux sont fictifs.",
  references: ['ms-events', 'anssi-journalisation'],
};

const revision = fiches('fiches-s4', [
  ['Où suivre les failles ?', 'Avis des éditeurs, avis et alertes du CERT-FR, catalogue KEV de la CISA.'],
  ['Quel ordre de priorité ?', 'Failles exploitées, puis machines exposées, puis systèmes sensibles.'],
  ['Déployer un correctif', 'Par vagues (pilote d\'abord), automatisé, avec redémarrage, puis vérifié.'],
  ['Installé mais pas redémarré', "Souvent, l'ancien code tourne encore. Prévoir une fenêtre de maintenance."],
  ['4624 / 4625', 'Ouverture de session réussie / échouée.'],
  ['4672', 'Privilèges spéciaux attribués : session d\'un compte administrateur.'],
  ['4720, 4732, 7045', 'Compte créé, ajout à un groupe local, service installé : moyens de rester.'],
  ['1102', 'Journal de sécurité effacé : presque jamais légitime.'],
  ['Trois conditions pour des journaux utiles', "À l'heure (NTP), centralisés au fil de l'eau, conservés et protégés."],
]);

const qz = quiz('quiz-s4', 'Quiz du module 4', 8, [
  q('q1', "Quelle faille traiter en premier ?", [
    ["Une faille de gravité moyenne, activement exploitée, sur le VPN exposé à Internet", true],
    ['Une faille critique, sans exploitation connue, sur un serveur isolé', false], ['La plus ancienne', false], ['Celle du logiciel le plus utilisé en interne', false],
  ], "Exploitation avérée et exposition l'emportent sur la note de gravité seule."),
  vf('q2', "Un serveur dont tous les correctifs sont installés est protégé, même s'il n'a pas redémarré depuis des mois.", false, "Beaucoup de correctifs, dont ceux du noyau, ne prennent effet qu'au redémarrage."),
  q('q3', "Pourquoi déployer les correctifs par vagues ?", [
    ['Pour détecter sur un groupe pilote un correctif qui casse quelque chose, avant tout le parc', true], ['Pour économiser de la bande passante', false], ['Parce que les éditeurs l\'imposent', false], ['Pour retarder les mises à jour', false],
  ], "Le groupe pilote limite les conséquences d'un correctif défectueux, sans retarder longtemps le reste."),
  qm('q4', "Que faut-il mettre à jour, en plus du système ? (plusieurs réponses)", [
    ['Les navigateurs et les lecteurs PDF', true], ['Les bibliothèques des applications', true], ['Les micrologiciels des serveurs, pare-feu et imprimantes', true], ['Rien d\'autre : le système suffit', false],
  ], "Les failles se trouvent partout où il y a du code."),
  q('q5', "Une rafale d'événements 4625 depuis la même adresse, suivie d'un 4624 pour un compte administrateur, évoque :", [
    ['Un mot de passe deviné après plusieurs essais', true], ['Une mise à jour en cours', false], ['Un redémarrage du serveur', false], ['Un utilisateur qui change son mot de passe', false],
  ], "Échecs répétés puis succès depuis la même source : c'est le signe classique d'une attaque par essais successifs réussie."),
  q('q6', "Quel événement Windows signale l'installation d'un service ?", [
    ['7045', true], ['4624', false], ['4720', false], ['1102', false],
  ], "Installer un service qui tourne avec les droits SYSTEM est un moyen classique de s'installer durablement."),
  q('q7', "Un attaquant efface le journal de sécurité d'un serveur. Qu'est-ce qui permet encore de savoir ce qu'il a fait ?", [
    ['La copie envoyée au fil de l\'eau vers un collecteur central', true], ['Rien', false], ['La corbeille du serveur', false], ['Le journal du poste de l\'administrateur', false],
  ], "C'est la raison d'être de la centralisation : les journaux quittent la machine avant que l'attaquant ne puisse les effacer."),
  q('q8', "Pourquoi synchroniser l'horloge de toutes les machines sur une même source ?", [
    ['Pour pouvoir reconstituer une chronologie entre plusieurs machines', true], ['Pour accélérer les connexions', false], ['Pour que les certificats durent plus longtemps', false], ['Ce n\'est pas utile', false],
  ], "Une enquête croise les journaux de plusieurs machines ; quelques minutes d'écart suffisent à brouiller l'ordre des événements."),
  q('q9', "Dans `auth.log`, la ligne `Accepted publickey for julien from 10.40.0.10` signifie :", [
    ['Julien s\'est connecté avec une clé, depuis une adresse de la zone d\'administration', true], ['Julien s\'est connecté avec un mot de passe', false], ['La connexion de Julien a été refusée', false], ['Julien a créé une clé', false],
  ], "La méthode (`publickey`) et la source (le bastion) sont celles attendues d'un administrateur."),
  vf('q10', "Le journal d'authentification Linux montre toutes les commandes tapées par un utilisateur pendant sa session.", false, "Il montre les connexions et les `sudo`, pas les commandes ordinaires. Pour en savoir plus, il faut auditd ou d'autres sources."),
]);

export default {
  id: 's4-correctifs-et-journaux',
  titre: 'Correctifs et journaux',
  resume: "Gérer les correctifs comme un processus : veille (CERT-FR, catalogue KEV), priorités, déploiement par vagues, redémarrage et vérification. Journaliser ce qui révèle une prise de contrôle, sous Windows (4624, 4625, 4672, 4720, 7045, 1102…) et sous Linux, avec des horloges synchronisées et des journaux centralisés. TP : lire les journaux de deux serveurs attaqués et reconstituer la chronologie.",
  objectifs: [
    'Organiser la veille et la priorisation des correctifs',
    'Décrire un déploiement de correctifs par vagues, avec redémarrage et vérification',
    'Citer les événements à journaliser en priorité et reconnaître les principaux numéros d\'événements Windows',
    "Expliquer pourquoi synchroniser les horloges et centraliser les journaux",
    "Lire un journal d'authentification et reconstituer la chronologie d'une intrusion",
  ],
  activites: [correctifs, journaux, evenements, cycle, tp, revision, qz],
};
