import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches, association } from '../cyber-fondamentaux/h.mjs';

const principe = lecon('durcir-c-est-quoi', "Durcir un système : réduire ce qu'on peut attaquer", 11, [
  encadre('cas', 'Logivia, troisième chantier', `
Vous retrouvez **Logivia**, le transporteur fictif du cursus. Le réseau est maintenant découpé en zones (formation « Réseaux et protocoles, vus par la sécurité »). Nadia Benali, la responsable de la sécurité, passe aux **machines** elles-mêmes : serveurs, postes de travail, terminaux de l'entrepôt.

- **Julien Roche**, administrateur systèmes et réseaux, gère une trentaine de serveurs Linux et Windows, installés au fil des années par des personnes différentes.
- **Hugo Perrin**, alternant dans l'équipe, l'aide à faire l'inventaire et à écrire les configurations.
- **Léa Fontaine**, développeuse du portail de suivi des colis, administre elle-même deux serveurs Linux de test.
- **Karim Haddad**, chef d'équipe à l'entrepôt de Mâcon, a un vieux poste Windows qui pilote une imprimante d'étiquettes.`),
  texte(`
Hugo découvre l'inventaire de Julien : un serveur de fichiers qui fait aussi serveur d'impression et serveur FTP « depuis toujours », un serveur web avec un compte \`admin\` au mot de passe d'origine, des postes où chacun est administrateur, des journaux qui ne sont gardés que trois jours. Rien de tout cela n'est une faille spectaculaire. Mis bout à bout, c'est exactement ce qu'un attaquant cherche.

### Le durcissement

Un système installé « par défaut » est conçu pour **fonctionner partout et tout de suite** : beaucoup de services démarrés, des réglages permissifs, des comptes d'exemple. Le **[[durcissement]]** consiste à le reconfigurer pour qu'il ne fasse **que ce qu'on attend de lui**, avec le moins de droits possible, et qu'il **laisse des traces** de ce qui s'y passe.

On parle de réduire la **[[surface d'attaque]]** : l'ensemble de ce qu'un attaquant peut toucher. Chaque service à l'écoute, chaque compte, chaque logiciel installé, chaque droit accordé en fait partie.

### Cinq principes

1. **Le minimum installé.** Ce qui n'est pas installé n'a pas de faille et n'a pas besoin d'être mis à jour. Un serveur a **un rôle**, pas cinq.
2. **Le [[moindre privilège]].** Chaque compte, chaque service n'a que les droits nécessaires. Pas d'administration au quotidien avec un compte d'administrateur.
3. **À jour.** Le système et les logiciels reçoivent leurs correctifs, et on ne garde pas un système qui n'en reçoit plus.
4. **Tracé.** Les actions importantes (connexions, élévations de privilèges, créations de comptes et de services) sont journalisées, et les journaux sont gardés hors de portée de l'attaquant.
5. **Reproductible.** La configuration est **écrite** et **appliquée automatiquement**, pour qu'un nouveau serveur soit durci comme les autres et qu'un réglage modifié à la main se voie.

**Schéma : ce qui fait la surface d'attaque d'un serveur.**

\`\`\`text

 ┌─ Serveur ───────────────┐
 │ services à l'écoute     │
 │   ◀ par le réseau       │
 │ comptes, mots de passe  │
 │   ◀ vol d'identifiants  │
 │ logiciels installés     │
 │   ◀ failles             │
 │ droits sur les fichiers │
 │   ◀ élévation de droits │
 │ réglages par défaut     │
 │   ◀ erreurs, oublis     │
 └─────────────────────────┘
\`\`\`

Le durcissement n'est **pas** un produit à acheter, ni une opération qu'on fait une fois. C'est une configuration de référence qu'on applique, qu'on vérifie et qu'on fait évoluer.`),
  encadre('a_retenir', 'À retenir', `
- Durcir, c'est configurer un système pour qu'il ne fasse que ce qu'on attend de lui, avec le moins de droits possible, et qu'il laisse des traces.
- La surface d'attaque, c'est tout ce qu'on peut toucher : services, comptes, logiciels, droits, réglages.
- Cinq principes : minimum installé, moindre privilège, à jour, tracé, reproductible.`),
]);

const referentiels = lecon('referentiels', "S'appuyer sur un référentiel plutôt que partir de zéro", 10, [
  texte(`
Julien voulait écrire sa propre liste de réglages. Nadia l'en dissuade : des organismes publient des **référentiels de durcissement**, relus par des centaines de spécialistes, tenus à jour pour chaque version des systèmes. Le travail de l'équipe consiste à **choisir** un [[référentiel de durcissement]], à l'**adapter** au contexte et à **documenter les écarts**.

### Les principaux référentiels

| Référentiel | Éditeur | Ce qu'il couvre |
|---|---|---|
| Recommandations de configuration d'un système GNU/Linux | ANSSI | Linux, par niveaux (minimal, intermédiaire, renforcé, élevé) |
| Recommandations relatives à Active Directory | ANSSI | L'annuaire Windows, l'administration, les comptes à privilèges |
| Guide d'hygiène informatique | ANSSI | Les 42 mesures de base, tous systèmes |
| CIS Benchmarks | Center for Internet Security | Un guide par système et par logiciel, en deux niveaux |
| Bases de sécurité (*security baselines*) | Microsoft | Windows, Windows Server, Edge, Microsoft 365, prêtes à importer en stratégies de groupe |

Les référentiels **classent** leurs mesures par niveau : un premier niveau qui s'applique partout sans gêner l'usage, puis des niveaux plus stricts pour les systèmes sensibles. Logivia vise le niveau de base partout, et un niveau renforcé pour l'annuaire, les serveurs de paie et les sauvegardes.

### Adapter, et tracer les écarts

Un référentiel ne connaît pas vos contraintes. Certaines mesures casseront une application ancienne, d'autres n'ont pas de sens chez vous. Chaque mesure non appliquée devient un **écart documenté** : quelle mesure, pourquoi, quel risque, quelle **[[mesure compensatoire]]**, qui l'a accepté, jusqu'à quand.

| Mesure | Écart | Raison | Compensation | Validé par | Jusqu'au |
|---|---|---|---|---|---|
| Désactiver SMB v1 | Gardé sur le poste de l'imprimante d'étiquettes | Pilote de l'imprimante | Poste isolé dans sa zone, un seul flux autorisé | Nadia Benali | 31/03/2027 |

Un écart sans date de fin finit par devenir la règle, comme les règles de pare-feu « temporaires » de la formation précédente.`),
  encadre('exemple', 'Chez Logivia : le premier serveur durci', `
Hugo applique le niveau de base du référentiel Linux à un nouveau serveur de test. Une mesure casse l'application de Léa, qui déposait et lançait des scripts dans \`/tmp\`, où l'exécution est désormais interdite. Plutôt que d'abandonner la mesure, Léa change le dossier de son application. Une autre mesure reste en écart, documentée, le temps de migrer un ancien outil de supervision.`),
  encadre('a_retenir', 'À retenir', `
- On part d'un référentiel reconnu (ANSSI, CIS, Microsoft), on ne réinvente pas.
- Les mesures sont classées par niveau : un socle pour tous, des niveaux renforcés pour les systèmes sensibles.
- Toute mesure non appliquée est un **écart documenté**, avec une compensation, un responsable et une date de fin.`),
  approfondir('Où trouver ces référentiels', `
L'ANSSI publie gratuitement ses recommandations, en français, sur son site. Le guide de configuration de GNU/Linux décrit chaque mesure avec son niveau et sa justification. Les recommandations relatives à Active Directory sont complétées par un outil de contrôle, ORADAD, et par des points de contrôle publiés pour les auditeurs.

Les **CIS Benchmarks** sont gratuits au format PDF après inscription ; les outils qui vérifient automatiquement leur application sont réservés aux membres. Il existe un benchmark par système (Ubuntu, Red Hat, Windows 11, Windows Server…) et pour de nombreux logiciels (navigateurs, bases de données, Kubernetes).

Microsoft publie ses **bases de sécurité** dans le *Security Compliance Toolkit* : des modèles de stratégies de groupe à importer, avec un outil de comparaison (*Policy Analyzer*).`, ['anssi-linux', 'anssi-ad', 'cis-benchmarks', 'ms-baselines']),
]);

const inventaire = lecon('connaitre-son-parc', 'Connaître son parc avant de le durcir', 8, [
  texte(`
On ne protège pas ce qu'on ne connaît pas. Avant tout réglage, Julien et Hugo dressent l'**inventaire** : pour chaque machine, son **rôle**, son **système et sa version**, son **responsable**, sa **zone réseau**, et la date à laquelle son système cesse d'être maintenu.

### La fin de support

Un éditeur ne maintient une version de son système que pendant une durée annoncée. Après la **[[fin de support]]**, plus aucun correctif de sécurité n'est publié : chaque nouvelle faille découverte reste ouverte, pour toujours. Quelques repères :

- **Windows 10** n'est plus maintenu depuis le 14 octobre 2025, sauf abonnement payant de mises à jour étendues ;
- **Windows Server 2012 R2** depuis le 10 octobre 2023 ;
- **CentOS 7** depuis le 30 juin 2024.

L'inventaire de Logivia en compte quatre : deux serveurs sous un ancien système, le poste de l'imprimante d'étiquettes et un serveur web de test oublié. Pour chacun, il faut choisir : **migrer**, **retirer**, ou, quand c'est impossible tout de suite, **isoler** avec des mesures compensatoires et une date de sortie. Le module 5 revient sur ce dernier cas.

### Ce que l'inventaire révèle

Le premier inventaire a toujours des surprises : des machines que personne ne revendique, des services installés « pour essayer », des comptes d'anciens prestataires. C'est le moment de **supprimer** avant de durcir : chaque machine retirée est une machine de moins à protéger.`),
  encadre('a_retenir', 'À retenir', `
- Inventaire d'abord : rôle, système et version, responsable, zone, date de fin de support.
- Un système en fin de support ne reçoit plus de correctifs : migrer, retirer, ou isoler en attendant.
- Supprimer ce qui ne sert plus avant de durcir ce qui reste.`),
  refs('anssi-hygiene', 'ms-lifecycle'),
]);

const surface = association('surface-et-principe', 'Quel principe est en jeu ?', 3,
  'Associez chaque constat fait chez Logivia au principe de durcissement qui le corrige.', [
    ['Le serveur de fichiers fait aussi serveur FTP et serveur d\'impression', 'Le minimum installé : un rôle par serveur'],
    ['Tous les salariés sont administrateurs de leur poste', 'Le moindre privilège'],
    ['Un serveur tourne sous un système qui ne reçoit plus de correctifs', 'À jour : migrer ou isoler'],
    ['Les journaux ne sont gardés que trois jours, sur le serveur lui-même', 'Tracé : journaux conservés et mis à l\'abri'],
    ['Chaque serveur a été réglé à la main, différemment', 'Reproductible : une configuration écrite et appliquée automatiquement'],
  ], "Chaque constat élargit la surface d'attaque ou empêche de voir ce qui s'y passe. Les cinq principes se complètent : aucun ne suffit seul.");

const tp = {
  id: 'tp-etat-des-lieux-poste',
  type: 'pratique',
  titre: "TP : faire l'état des lieux de son poste",
  dureeEstimeeMinutes: 20,
  objectif: "À la fin de ce TP, vous saurez vérifier sur votre propre poste les **cinq points de base** de tout référentiel de durcissement : la **version du système** et sa maintenance, les **dernières mises à jour**, l'état du **pare-feu**, le **chiffrement du disque** et vos **droits d'administrateur**.",
  environnement: "- Votre poste de travail, avec un terminal : **PowerShell** sous Windows, **Terminal** sous macOS ou Linux. Aucun droit d'administrateur n'est nécessaire, aucun outil à installer.\n- Toutes les commandes de ce TP ne font que **lire** : elles ne modifient rien.\n- Si une commande est refusée par la politique de votre organisation, notez-le : c'est aussi une information.\n- Le fichier `etat-des-lieux.txt`, pour noter vos observations.",
  fichiers: [
    { nom: 'etat-des-lieux.txt', langage: 'texte', description: 'La grille à remplir au fil des étapes.', contenu: `ETAT DES LIEUX DE MON POSTE - TP module 1

1. SYSTEME
   Systeme et version ......................................
   Version encore maintenue par l'editeur ? (oui / non / ?) .

2. MISES A JOUR
   Date de la derniere mise a jour installee ...............
   Plus de 30 jours ? (oui / non) ..........................

3. PARE-FEU
   Actif ? (oui / non / pour quels profils) ................

4. CHIFFREMENT DU DISQUE
   Actif ? (oui / non / ?) .................................

5. DROITS
   Mon compte habituel est-il administrateur du poste ? ....

A DEMANDER AU SUPPORT
   .........................................................
` },
  ],
  etapes: [
    {
      titre: 'Relever la version du système',
      markdown: "**Windows PowerShell**\n\n```bash\nGet-ComputerInfo -Property OsName, OsVersion, OsBuildNumber\n```\n\n**macOS**\n\n```bash\nsw_vers\n```\n\n**Linux**\n\n```bash\ncat /etc/os-release\nuname -r\n```\n\nCherchez ensuite, sur le site de l'éditeur, si cette version est **encore maintenue** (pour Windows, la page « Cycle de vie » de Microsoft).",
      resultat: "Vous obtenez le nom et le numéro de version du système (et, sous Linux, la version du noyau). Une version encore maintenue reçoit des correctifs ; une version en fin de support est à signaler au support.",
    },
    {
      titre: 'Retrouver les dernières mises à jour',
      markdown: "**Windows PowerShell**\n\n```bash\nGet-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 5\n```\n\n**macOS**\n\n```bash\nsoftwareupdate --history\n```\n\n**Linux (Debian, Ubuntu)**\n\n```bash\nzgrep -h \" upgrade \" /var/log/dpkg.log* | sort | tail -5\n```\n\n**Linux (Fedora, Red Hat)**\n\n```bash\ndnf history list | head\n```",
      resultat: "La date la plus récente devrait dater de quelques jours ou semaines. Sous Windows, les correctifs mensuels paraissent le deuxième mardi de chaque mois. Une dernière mise à jour vieille de plusieurs mois mérite une question au support.",
    },
    {
      titre: "Vérifier l'état du pare-feu",
      markdown: "**Windows PowerShell**\n\n```bash\nGet-NetFirewallProfile | Format-Table Name, Enabled\n```\n\n**macOS**\n\n```bash\n/usr/libexec/ApplicationFirewall/socketfilterfw --getglobalstate\n```\n\n**Linux**\n\n```bash\nsystemctl is-active firewalld ufw nftables\n```\n\nSous Windows, il y a trois profils : **Domain** (réseau de l'entreprise), **Private** (réseau domestique) et **Public** (Wi-Fi public).",
      resultat: "Sous Windows, les trois profils devraient être `True`. Sous macOS, le pare-feu applicatif est parfois désactivé par défaut : notez-le. Sous Linux, au moins un des services répond `active` ; s'ils sont tous `inactive`, le filtrage dépend peut-être d'un autre outil : demandez.",
    },
    {
      titre: 'Vérifier le chiffrement du disque',
      markdown: "**Windows** : ouvrez **Paramètres**, puis **Confidentialité et sécurité**, puis **Chiffrement de l'appareil** (ou cherchez « BitLocker » dans le menu Démarrer). La commande `manage-bde -status` donne le détail, mais demande des droits d'administrateur.\n\n**macOS**\n\n```bash\nfdesetup status\n```\n\n**Linux**\n\n```bash\nlsblk -o NAME,TYPE,FSTYPE,MOUNTPOINT\n```\n\nSous Linux, un disque chiffré apparaît avec le type `crypt` (ou un système de fichiers `crypto_LUKS`).",
      resultat: "Sur un portable professionnel, le chiffrement doit être actif : « FileVault is On » sous macOS, BitLocker ou le chiffrement de l'appareil activé sous Windows, une partition `crypt` sous Linux.",
    },
    {
      titre: 'Vérifier ses droits sur le poste',
      markdown: "**Windows PowerShell**\n\n```bash\nwhoami /groups | Select-String \"S-1-5-32-544\"\n```\n\n`S-1-5-32-544` est l'identifiant du groupe local des administrateurs, quelle que soit la langue du système.\n\n**macOS et Linux**\n\n```bash\nid\n```\n\nCherchez le groupe `admin` (macOS), `sudo` ou `wheel` (Linux).",
      resultat: "Si aucune ligne ne s'affiche sous Windows, ou si vous n'appartenez à aucun de ces groupes sous macOS ou Linux, votre compte habituel n'est pas administrateur : c'est la bonne configuration. Sinon, notez-le pour en parler au support.",
    },
  ],
  verification: [
    { id: 'v1', texte: "J'ai relevé la version de mon système et vérifié si elle est encore maintenue" },
    { id: 'v2', texte: "J'ai retrouvé la date de ma dernière mise à jour" },
    { id: 'v3', texte: "J'ai vérifié que le pare-feu de mon poste est actif" },
    { id: 'v4', texte: "J'ai vérifié l'état du chiffrement de mon disque" },
    { id: 'v5', texte: "Je sais si mon compte habituel est administrateur de mon poste" },
  ],
  solution: {
    titre: 'Interpréter ses résultats',
    markdown: "**Le poste idéal** : une version maintenue, une mise à jour de moins d'un mois, un pare-feu actif sur tous les profils, un disque chiffré, et un compte habituel **sans** droits d'administrateur.\n\n**Si un point ne va pas, ne le corrigez pas seul** sur un poste géré par votre organisation : signalez-le au support. Un pare-feu désactivé ou un chiffrement absent peut être un oubli, mais aussi un réglage voulu par une autre protection (pare-feu géré centralement, par exemple). La question vaut mieux que la manipulation.\n\n**Pourquoi être administrateur de son poste est un risque.** Un logiciel malveillant lancé par erreur hérite de vos droits : avec un compte administrateur, il peut désactiver l'antivirus, installer un service, lire les secrets d'autres comptes. Avec un compte ordinaire, il reste confiné.\n\n**Dépannage.**\n\n- *`Get-ComputerInfo` est lent* : c'est normal, il interroge tout le système ; patientez quelques secondes.\n- *`Get-HotFix` n'affiche pas de date* : certaines mises à jour n'en portent pas ; regardez l'historique dans **Paramètres**, **Windows Update**, **Historique des mises à jour**.\n- *`zgrep` ne trouve rien* : votre distribution enregistre ailleurs ; essayez `ls -lt /var/log/apt/`.\n- *Commande refusée* : votre organisation restreint PowerShell ou le terminal ; notez-le et passez à l'étape suivante.",
  },
  nettoyage: "Rien à remettre en état : toutes les commandes de ce TP ne font que lire. Gardez votre état des lieux si vous souhaitez le comparer dans quelques mois.",
  references: ['ms-lifecycle', 'anssi-hygiene'],
};

const revision = fiches('fiches-s1', [
  ['Durcir', "Configurer un système pour qu'il ne fasse que ce qu'on attend de lui, avec le moins de droits possible, et qu'il laisse des traces."],
  ["La surface d'attaque", "Tout ce qu'un attaquant peut toucher : services à l'écoute, comptes, logiciels, droits, réglages."],
  ['Les cinq principes', 'Minimum installé, moindre privilège, à jour, tracé, reproductible.'],
  ['Trois référentiels', "ANSSI (Linux, Active Directory, hygiène), CIS Benchmarks, bases de sécurité Microsoft."],
  ['Un écart au référentiel', 'Mesure non appliquée, documentée : raison, risque, compensation, responsable, date de fin.'],
  ['Fin de support', "Plus aucun correctif n'est publié. Migrer, retirer, ou isoler en attendant."],
  ['Windows 10', 'Plus maintenu depuis le 14 octobre 2025, sauf mises à jour étendues payantes.'],
  ['Avant de durcir', "Inventorier : rôle, système, version, responsable, zone. Supprimer ce qui ne sert plus."],
]);

const qz = quiz('quiz-s1', 'Quiz du module 1', 8, [
  q('q1', "Qu'est-ce que le durcissement d'un système ?", [
    ["Le configurer pour qu'il ne fasse que ce qu'on attend de lui, avec le moins de droits possible, et qu'il laisse des traces", true],
    ['Installer un antivirus plus puissant', false], ['Remplacer le matériel par un modèle plus robuste', false], ['Chiffrer toutes ses données', false],
  ], "Le durcissement est une affaire de configuration. Un antivirus ou le chiffrement en font partie, mais ne suffisent pas."),
  qm('q2', "Qu'est-ce qui fait partie de la surface d'attaque d'un serveur ? (plusieurs réponses)", [
    ["Ses services à l'écoute", true], ['Ses comptes et leurs mots de passe', true], ['Ses logiciels installés', true], ['La couleur de son boîtier', false],
  ], "Tout ce qu'un attaquant peut toucher ou exploiter : services, comptes, logiciels, droits et réglages."),
  vf('q3', "Un logiciel installé mais jamais utilisé ne présente aucun risque.", false, "S'il est installé, ses failles le sont aussi, et il faut le mettre à jour. Ce qui n'est pas installé n'a ni faille ni correctif à suivre."),
  q('q4', "Pourquoi partir d'un référentiel publié (ANSSI, CIS, Microsoft) plutôt que d'écrire sa propre liste ?", [
    ['Il est relu par de nombreux spécialistes et tenu à jour pour chaque version', true], ['Il est obligatoire par la loi pour toutes les entreprises', false], ["Il s'applique sans aucune adaptation", false], ["Il remplace les mises à jour", false],
  ], "Un référentiel capitalise l'expérience de nombreuses équipes. Il faut toutefois l'adapter au contexte et documenter les écarts."),
  q('q5', "Une mesure du référentiel casse une application ancienne. Que faire ?", [
    ['Documenter un écart : raison, risque, mesure compensatoire, responsable et date de fin', true], ['Abandonner le référentiel', false], ["Désactiver la mesure sans rien noter", false], ["Désactiver l'application sans prévenir", false],
  ], "Un écart est acceptable s'il est connu, compensé, validé et limité dans le temps."),
  q('q6', "Que se passe-t-il quand un système atteint sa fin de support ?", [
    ["L'éditeur ne publie plus de correctifs de sécurité", true], ['Il cesse de démarrer', false], ['Il se met à jour vers la version suivante', false], ["Rien de particulier", false],
  ], "Les nouvelles failles restent ouvertes pour toujours. Il faut migrer, retirer, ou isoler en attendant."),
  q('q7', "Par quoi commencer un chantier de durcissement ?", [
    ["L'inventaire : rôle, système, version, responsable, zone de chaque machine", true], ["L'achat d'un outil de durcissement", false], ['Le réglage le plus strict du référentiel sur tous les serveurs', false], ['Le changement de tous les mots de passe', false],
  ], "On ne protège pas ce qu'on ne connaît pas. L'inventaire révèle aussi ce qu'on peut supprimer."),
  vf('q8', "Une configuration écrite et appliquée automatiquement permet de repérer un réglage modifié à la main.", true, "C'est le principe « reproductible » : l'écart entre la configuration écrite et la réalité se détecte."),
  q('q9', "Pourquoi un compte habituel ne devrait-il pas être administrateur de son poste ?", [
    ['Un logiciel malveillant lancé par erreur hérite de ses droits', true], ['Cela ralentit le poste', false], ["Cela empêche les mises à jour", false], ["Ce n'est pas un problème", false],
  ], "Avec un compte ordinaire, un programme malveillant reste confiné ; avec un compte administrateur, il peut désactiver les protections et s'installer durablement."),
  q('q10', "Les référentiels classent leurs mesures par niveaux. Quel usage en fait Logivia ?", [
    ["Le niveau de base partout, un niveau renforcé pour l'annuaire, la paie et les sauvegardes", true], ['Le niveau le plus élevé partout', false], ['Le niveau de base seulement sur les serveurs exposés', false], ['Aucun niveau : chaque administrateur choisit', false],
  ], "On adapte l'effort à la sensibilité : un socle commun, renforcé là où l'impact d'une compromission serait le plus grave."),
]);

export default {
  id: 's1-reduire-la-surface',
  titre: "Réduire la surface d'attaque",
  resume: "Ce que veut dire durcir un système, les cinq principes (minimum installé, moindre privilège, à jour, tracé, reproductible), les référentiels sur lesquels s'appuyer (ANSSI, CIS, Microsoft) et la gestion des écarts. Pourquoi l'inventaire vient d'abord, et ce que signifie une fin de support. TP : faire l'état des lieux de son propre poste.",
  objectifs: [
    "Expliquer ce qu'est le durcissement et ce qui compose la surface d'attaque d'un système",
    'Citer les cinq principes du durcissement',
    'Choisir un référentiel et documenter un écart',
    'Expliquer les conséquences d\'une fin de support',
    'Vérifier sur son poste la version, les mises à jour, le pare-feu, le chiffrement et ses droits',
  ],
  activites: [principe, referentiels, inventaire, surface, tp, revision, qz],
};
